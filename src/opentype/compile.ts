import { FontIo, Ot } from "ot-builder"
import type { Face } from "../family"
import { box, cut } from "../geometry/outline"
import { expand } from "../shared/repertoire"
import { signs } from "../shared/symbols"
import { drawMono } from "../terminal/mono"
import { terminalFeatures } from "../terminal/features"
import { combiningForms } from "../text/accents"
import { figureFeatures } from "../text/figures"
import { readingForms } from "../text/reading"
import { drawVoiceBase } from "../voices/base"
import { speakerFeatures } from "../voices/features"
import { Glyphs } from "./glyphs"
import { positioning, Substitutions } from "./layout"
import { metadata } from "./metadata"

export function compile(face: Face) {
  const { bold, italic, fixed } = face
  const base = fixed ? expand(drawMono(bold, italic), bold, italic) : drawVoiceBase(face.weight, italic)
  const alphabet = { ...base, ...signs(bold), ...(!fixed ? readingForms(face.weight, italic) : {}) }
  const glyphs = new Glyphs(face)
  glyphs.add(".notdef", cut(box(85, 0, 515, 675), box(145, 60, 455, 615)))
  for (const [character, ink] of Object.entries(alphabet)) glyphs.encode(character, ink)
  const substitutions = new Substitutions()
  if (fixed) terminalFeatures(glyphs, substitutions, base)
  else {
    combiningForms(glyphs, substitutions, alphabet)
    speakerFeatures(glyphs, substitutions, base)
    figureFeatures(glyphs, substitutions, alphabet)
  }
  const font: Ot.Font.Ttf = {
    ...metadata(face, substitutions.labels),
    glyphs: Ot.ListGlyphStoreFactory.createStoreFromList(glyphs.all),
    cmap: glyphs.cmap,
    gsub: substitutions.table,
    ...positioning(glyphs),
  }
  return FontIo.writeSfntOtf(FontIo.writeFont(font))
}
