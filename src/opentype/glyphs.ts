import { Ot } from "ot-builder"
import { type Face } from "../family"
import { type Outline } from "../geometry/outline"
import { quadratics } from "../geometry/quadratics"
import { micro } from "../terminal/micro"
import { advance } from "../text/spacing"
import { glyphName } from "./names"

// Keep a connection to the source character even for an unencoded
// alternate. All its forms share one advance and the same mark anchors.
export class Glyphs {
  readonly all: Ot.Glyph[] = []
  readonly cmap = new Ot.Cmap.Table()
  readonly marks = new Set<Ot.Glyph>()
  readonly forms = new Map<string, Ot.Glyph[]>()
  constructor(readonly face: Face) {}
  add(name: string, ink: Outline, character?: string) {
    const { units, cut, fixed, cell } = this.face
    const glyph = new Ot.Glyph()
    glyph.name = name
    const mark = !!character && /\p{M}/u.test(character)
    const width = mark ? 0 : character && !fixed ? advance(character) : cell
    glyph.horizontal = { start: 0, end: units(width) }
    const outline = cut === "Micro" ? micro(name, ink) : ink
    if (outline.hasInk) {
      const contours = quadratics(outline.contours())
      glyph.geometry = new Ot.Glyph.ContourSet(
        contours.map((points) =>
          points.map(({ x, y, control }) =>
            Ot.Glyph.Point.create(
              units(x),
              units(y),
              control ? Ot.Glyph.PointType.Quad : Ot.Glyph.PointType.Corner,
            ),
          ),
        ),
      )
    }
    this.all.push(glyph)
    if (mark) this.marks.add(glyph)
    if (character) {
      const forms = this.forms.get(character) ?? []
      forms.push(glyph)
      this.forms.set(character, forms)
    }
    return glyph
  }
  encode(c: string, ink: Outline) {
    this.cmap.unicode.set(c.codePointAt(0)!, this.add(glyphName(c), ink, c))
  }
  base(c: string) {
    const glyph = this.cmap.unicode.get(c.codePointAt(0)!)
    if (!glyph) throw Error("Missing character " + c)
    return glyph
  }
  alternate(c: string, tag: string, ink: Outline) {
    return this.add(glyphName(c) + "." + tag, ink, c)
  }
}
