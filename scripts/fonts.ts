import { compress } from "wawoff2"
import { faces } from "../src/family"
import { compile } from "../src/opentype/compile"

for (const face of faces) {
  const desktop = compile(face)
  const web = await compress(desktop)
  const path = "dist/" + face.id
  await Bun.write(path + ".ttf", desktop)
  await Bun.write(path + ".woff2", web)
  console.log(face.id, desktop.length, web.length)
}
