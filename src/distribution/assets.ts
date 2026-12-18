import { FontIo, Ot } from "ot-builder"
import { unicodeName } from "unicode-name"
import * as hb from "harfbuzzjs"

export async function makeMark() {
  const bytes = await Bun.file("dist/ShearwaterMono-Bold.ttf").bytes()
  const font = new hb.Font(new hb.Face(new hb.Blob(bytes)))
  const letter = font.glyphToPath(font.nominalGlyph("s".charCodeAt(0))!)
  if (!letter) throw Error("No s outline for the wing")
  const template = await Bun.file(import.meta.dir + "/mark.svg").text()
  return template.replace("{{letter-s}}", letter)
}

export async function characterGuide() {
  const bytes = await Bun.file("dist/ShearwaterText-Regular.ttf").bytes()
  const font = FontIo.readFont(FontIo.readSfntOtf(Buffer.from(bytes)), Ot.ListGlyphStoreFactory)
  const points = Array.from(font.cmap!.unicode.entries(), ([cp]) => cp).sort((a, b) => a - b)
  // The site draws the 256 Braille patterns in a separate chart.
  const rows = points
    .filter((cp) => cp < 0x2800 || cp > 0x28ff)
    .map((cp) => {
      const char = String.fromCodePoint(cp)
      const name = unicodeName(char)
      if (!name) throw Error("Missing Unicode name for " + cp)
      return [char, name]
    })
  return "export const unicode = " + JSON.stringify(rows) + "\n"
}
