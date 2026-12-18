import { test } from "bun:test"
import assert from "node:assert/strict"
import { unzipSync, strFromU8 } from "fflate"
import { faces } from "../src/family"

test("the download contains the tested desktop and web fonts", async () => {
  const files = unzipSync(await Bun.file("dist/Shearwater.zip").bytes())
  assert.equal(Object.keys(files).length, 28)
  for (const { id } of faces)
    for (const [folder, suffix] of [
      ["Desktop", "ttf"],
      ["Web", "woff2"],
    ]) {
      const file = id + "." + suffix
      const data = files["Shearwater/" + folder + "/" + file]
      assert(data && Buffer.from(data).equals(await Bun.file("dist/" + file).bytes()), file)
    }
  for (const file of ["Read me.md", "Web/voices.js", "Shearwater.svg"])
    assert(files["Shearwater/" + file]?.length)
  const css = strFromU8(files["Shearwater/Web/Shearwater.css"])
  const paths = Array.from(css.matchAll(/url\("([^"]+)"\)/g), (m) => m[1])
  assert.equal(new Set(paths).size, 12)
  for (const path of paths) assert(files["Shearwater/Web/" + path], path)
})
