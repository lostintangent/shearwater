import { archive } from "../src/distribution/archive"
import { characterGuide, makeMark } from "../src/distribution/assets"

const mark = await makeMark()
await Bun.write("dist/Shearwater.svg", mark)
await Bun.write("dist/codepoints.js", await characterGuide())
await Bun.write("dist/Shearwater.zip", await archive(mark))
