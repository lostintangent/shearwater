import { rm } from "node:fs/promises"
import { resolve } from "node:path"

process.chdir(resolve(import.meta.dir, ".."))
const outdir = "build/pages/shearwater"
await rm(outdir, { recursive: true, force: true })

// Keep entrypoints relative so the site works under /shearwater/ and at /.
// The terminal loads on demand. Thrush resolves its own WASM next to its JS.
const build = await Bun.build({
  entrypoints: ["proof/app.js", "proof/style.css"],
  outdir,
  target: "browser",
  minify: true,
  splitting: true,
  external: ["./thrush.js", "fonts/*", "recursive.woff2"],
})
if (!build.success) throw new AggregateError(build.logs, "Specimen build failed")

const assets = {
  "index.html": "proof/index.html",
  "Shearwater.svg": "proof/Shearwater.svg",
  "notes.html": "proof/notes.html",
  "recursive.woff2": "node_modules/@fontsource-variable/recursive/files/recursive-latin-full-normal.woff2",
  "recursive-license.txt": "node_modules/@fontsource-variable/recursive/LICENSE",
  "thrush.js": "node_modules/thrush/index.js",
  "thrush.wasm": "node_modules/thrush/thrush.wasm",
  "thrush-license.txt": "node_modules/thrush/LICENSE",
  "fonts/Shearwater.zip": "dist/Shearwater.zip",
}
const entries = Object.entries(assets)
for (const family of ["Text", "Mono", "Micro"]) {
  for (const style of ["Regular", "Italic", "Bold", "BoldItalic"]) {
    const file = `Shearwater${family}-${style}.woff2`
    entries.push(["fonts/" + file, "dist/" + file])
  }
}
for (const [dest, src] of entries) {
  if (!(await Bun.write(outdir + "/" + dest, Bun.file(src)))) throw Error("Empty asset " + src)
}
// A reader returning from an older specimen may still have the previous
// font cached. Version both the preload and the CSS request identically.
async function versionLinks(file: string, paths: string[]) {
  const target = outdir + "/" + file
  let text = await Bun.file(target).text()
  for (const path of paths) {
    if (!text.includes(path)) continue
    const bytes = await Bun.file(outdir + "/" + path).bytes()
    const hash = new Bun.CryptoHasher("sha256").update(bytes).digest("hex").slice(0, 12)
    text = text.replaceAll(path, path + "?v=" + hash)
  }
  await Bun.write(target, text)
}
const fonts = entries.map(([path]) => path).filter((path) => path.startsWith("fonts/"))
await versionLinks("style.css", fonts)
await versionLinks("app.js", ["notes.html"])
await versionLinks("index.html", [...fonts, "style.css", "app.js"])
console.log(`Built ${build.outputs.length + entries.length} files in ${outdir}`)
