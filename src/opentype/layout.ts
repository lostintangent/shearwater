import { Ot, Sigma } from "ot-builder"
import { kerning } from "../text/kerning"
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
    let params = null
    if (tag.startsWith("ss")) {
      const uiNameID = 256 + this.labels.size
      this.labels.set(uiNameID, label)
      params = Sigma.DependentPair.create(Ot.Gsub.FeatureParams.TID_StylisticSet, { uiNameID })
    }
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

function wordStarts(glyphs: Glyphs) {
  const pairs = new Ot.Gpos.Pair()
  const zero = Ot.Gpos.ZeroAdjustment
  for (const [cap, groups] of Object.entries(kerning)) {
    const left = glyphs.forms.get(cap)!
    for (const [letters, dWidth] of Object.entries(groups)) {
      const right = Array.from(letters).flatMap((c) => glyphs.forms.get(c)!)
      pairs.adjustments.set(left, right, [{ ...zero, dWidth }, zero])
    }
  }
  return pairs
}

export function positioning(glyphs: Glyphs) {
  const { italic } = glyphs.face
  const gdef = new Ot.Gdef.Table()
  const classes = (gdef.glyphClassDef = new Map<Ot.Glyph, number>())
  const attach = new Ot.Gpos.MarkToBase({ marks: new Map(), bases: new Map() })
  const anchor = (x: number, y: number) => ({ x, y })
  for (const [c, forms] of glyphs.forms) {
    if (glyphs.marks.has(forms[0])) {
      const below = "\u0327\u0328".includes(c)
      const origin = -300
      const markAnchors = below ? [null, anchor(origin, 0)] : [anchor(origin, 589), null]
      attach.marks.set(forms[0], { markAnchors })
      classes.set(forms[0], Ot.Gdef.GlyphClass.Mark)
    } else if (/^[a-zA-Z]$/.test(c)) {
      const high = /[A-Zbdfhijkl]/.test(c)
      const center = Math.floor(Number(forms[0].horizontal.end) / 2)
      const top = italic ? center + 51 : center
      for (const g of forms) {
        classes.set(g, Ot.Gdef.GlyphClass.Base)
        attach.bases.set(g, { baseAnchors: [anchor(top, high ? 732 : 589), anchor(center, 0)] })
      }
    }
  }
  const features: Ot.Gpos.Feature[] = [{ tag: "mark", lookups: [attach] }]
  if (!glyphs.face.fixed) features.push({ tag: "kern", lookups: [wordStarts(glyphs)] })
  const lookups = features.flatMap((feature) => feature.lookups)
  return { gdef, gpos: new Ot.Gpos.Table(scripts(features), features, lookups) }
}
