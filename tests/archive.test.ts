import { test } from "bun:test"
import assert from "node:assert/strict"
import { unzipSync, strFromU8 } from "fflate"
import { faces } from "../src/family"

test("the download contains the tested desktop and web fonts", async () => {
  const files = unzipSync(await Bun.file("dist/Shearwater.zip").bytes())
  assert.equal(Object.keys(files).length, 27)
  for (const { id } of faces)
    for (const [folder, suffix] of [
      ["Desktop", "ttf"],
      ["Web", "woff2"],
    ]) {
      const file = id + "." + suffix
      const data = files["Shearwater/" + folder + "/" + file]
      assert(data && Buffer.from(data).equals(await Bun.file("dist/" + file).bytes()), file)
    }
  for (const file of ["Read me.md", "Shearwater.svg"]) assert(files["Shearwater/" + file]?.length)
  const css = strFromU8(files["Shearwater/Web/Shearwater.css"])
  const specimen = await Bun.file("site/fonts.css").text()
  assert.equal(css, specimen.replaceAll('url("fonts/', 'url("'))
  assert(!Object.keys(files).some((name) => name.endsWith(".js")))
  const paths = Array.from(css.matchAll(/url\("([^"]+)"\)/g), (m) => m[1])
  assert.equal(new Set(paths).size, 10)
  for (const path of paths) assert(files["Shearwater/Web/" + path], path)
  for (const family of ["Shearwater", "Shearwater Mono"]) {
    const rules = css
      .split("}")
      .filter((rule) => rule.includes("@font-face") && rule.includes(`font-family: "${family}"`))
    assert.equal(rules.length, family === "Shearwater" ? 6 : 4, family)
    const prefix = family.replaceAll(" ", "")
    const names = ["Regular", "Italic", "Bold", "BoldItalic"]
    if (family === "Shearwater") names.push("Emphasis", "EmphasisItalic")
    for (const style of names) {
      const rule = rules.find((r) => r.includes(`url("${prefix}-${style}.woff2")`))
      assert(
        rule?.includes(
          "font-weight: " + (style.includes("Bold") ? 700 : style.includes("Emphasis") ? 550 : 400),
        ),
      )
      assert(rule?.includes("font-style: " + (style.includes("Italic") ? "italic" : "normal")))
    }
  }
})

test("the packaged README uses local artwork in both color schemes", async () => {
  const files = unzipSync(await Bun.file("dist/Shearwater.zip").bytes())
  const readme = strFromU8(files["Shearwater/Read me.md"])
  const source = await Bun.file("README.md").text()
  assert.equal(
    readme,
    source.replace("https://lostintangent.github.io/shearwater/Shearwater.svg", "Shearwater.svg"),
  )
  const images = Array.from(readme.matchAll(/\bsrc(?:set)?="([^"]+)"/g), (m) => m[1])
  assert.equal(images.length, 5)
  for (const image of images) assert(files["Shearwater/" + image]?.length, image)
})
