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
console.log(`Built ${build.outputs.length + entries.length} files in ${outdir}`)
