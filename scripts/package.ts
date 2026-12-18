import { archive } from "./package/archive"
import { characterGuide, makeMark } from "./package/assets"

export { archive, characterGuide, makeMark }

if (import.meta.main) {
  const mark = await makeMark()
  await Bun.write("dist/Shearwater.svg", mark)
  await Bun.write("dist/codepoints.js", await characterGuide())
  await Bun.write("dist/Shearwater.zip", await archive(mark))
}
