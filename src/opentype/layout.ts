import { Ot, Sigma } from "ot-builder"
import type { Glyphs } from "./glyphs"

function scripts<L>(features: Ot.GsubGpos.FeatureT<L>[]) {
  const defaultLanguage = { requiredFeature: null, features }
  return new Map(["DFLT", "latn"].map((tag) => [tag, { defaultLanguage, languages: new Map() }]))
}

export class Substitutions {
  readonly table = new Ot.Gsub.Table()
  readonly labels = new Map<number, string>()
  constructor() {
    this.table.scripts = scripts(this.table.features)
  }
  feature(tag: string, label: string, lookup: Ot.Gsub.Lookup) {
    const uiNameID = 256 + this.labels.size
    this.labels.set(uiNameID, label)
    const params = Sigma.DependentPair.create(Ot.Gsub.FeatureParams.TID_StylisticSet, { uiNameID })
    this.table.lookups.push(lookup)
    this.table.features.push({ tag, params, lookups: [lookup] })
  }
  // First match wins. The previous letter may already be an alternate.
  contextual(
    tag: string,
    label: string,
    cases: { after?: Set<Ot.Glyph>; replace: Map<Ot.Glyph, Ot.Glyph> }[],
    ignoreGlyphs?: Set<Ot.Glyph>,
  ) {
    const rules = cases.map(({ after, replace }) => {
      const apply = new Ot.Gsub.Single({ mapping: replace })
      this.table.lookups.push(apply)
      const input = new Set(replace.keys())
      const match = after ? [after, input] : [input]
      return {
        match,
        inputBegins: match.length - 1,
        inputEnds: match.length,
        applications: [{ at: 0, apply }],
      }
    })
    this.feature(tag, label, new Ot.Gsub.Chaining({ rules, ignoreGlyphs }))
  }
}

export function accents(glyphs: Glyphs) {
  const { italic, units, cut } = glyphs.face
  const gdef = new Ot.Gdef.Table()
  const classes = (gdef.glyphClassDef = new Map<Ot.Glyph, number>())
  const attach = new Ot.Gpos.MarkToBase({ marks: new Map(), bases: new Map() })
  const anchor = (x: number, y: number) => ({ x: units(x), y: units(y) })
  for (const [c, forms] of glyphs.forms) {
    if (glyphs.marks.has(forms[0])) {
      const below = "\u0327\u0328".includes(c)
      const origin = cut === "Micro" ? -262 : -300
      const markAnchors = below ? [null, anchor(origin, 0)] : [anchor(origin, 589), null]
      attach.marks.set(forms[0], { markAnchors })
      classes.set(forms[0], Ot.Gdef.GlyphClass.Mark)
    } else if (/^[a-zA-Z]$/.test(c)) {
      const high = /[A-Zbdfhijkl]/.test(c)
      const center = cut === "Micro" ? 263 : Math.floor(Number(forms[0].horizontal.end) / 2)
      const top = italic ? (cut === "Micro" ? 307 : center + 51) : center
      for (const g of forms) {
        classes.set(g, Ot.Gdef.GlyphClass.Base)
        attach.bases.set(g, { baseAnchors: [anchor(top, high ? 732 : 589), anchor(center, 0)] })
      }
    }
  }
  const features = [{ tag: "mark", lookups: [attach] }]
  return { gdef, gpos: new Ot.Gpos.Table(scripts<Ot.Gpos.Lookup>(features), features, [attach]) }
}
