import { zipSync, strToU8 } from "fflate"
import { faces } from "../../src/family"

export async function archive(mark: string) {
  const files: Record<string, Uint8Array> = {}
  const css = await Bun.file("proof/style.css").text()
  const rules =
    css.match(/@font-face\s*\{[^}]*\}/g)?.filter((rule) => rule.includes("fonts/Shearwater")) ?? []
  if (rules.length !== faces.length) throw Error("Missing font-face rules")
  for (const { id } of faces) {
    if (!rules.some((rule) => rule.includes(id + ".woff2"))) throw Error("Missing CSS for " + id)
    files["Desktop/" + id + ".ttf"] = await Bun.file("dist/" + id + ".ttf").bytes()
    files["Web/" + id + ".woff2"] = await Bun.file("dist/" + id + ".woff2").bytes()
  }
  files["Web/Shearwater.css"] = strToU8(rules.join("\n").replaceAll("fonts/", ""))
  files["Web/voices.js"] = await Bun.file("proof/voices.js").bytes()
  // The same guide works offline with the local mark and both color schemes.
  const readme = await Bun.file("README.md").text()
  files["Read me.md"] = strToU8(
    readme.replace("https://lostintangent.github.io/shearwater/Shearwater.svg", "Shearwater.svg"),
  )
  for (const [, image] of readme.matchAll(/\bsrc(?:set)?="(docs\/[\w-]+\.png)"/g)) {
    files[image] = await Bun.file(image).bytes()
  }
  files["Shearwater.svg"] = strToU8(mark)
  // ZIP stores calendar time without a zone. Keep builds identical across hosts.
  const entries = Object.entries(files).map(([path, data]) => ["Shearwater/" + path, data])
  return zipSync(Object.fromEntries(entries), { mtime: new Date(2026, 11, 17), os: 3, attrs: 0o100644 << 16 })
}
