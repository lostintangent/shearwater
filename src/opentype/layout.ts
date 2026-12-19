import { Ot, Sigma } from "ot-builder"
import { kerning, stops } from "../text/kerning"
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
    cases: { after?: Set<Ot.Glyph>; before?: Set<Ot.Glyph>; replace: Map<Ot.Glyph, Ot.Glyph> }[],
  ) {
    const rules = cases.map(({ after, before, replace }) => {
      const apply = new Ot.Gsub.Single({ mapping: replace })
      this.table.lookups.push(apply)
      const input = new Set(replace.keys())
      const match = [...(after ? [after] : []), input, ...(before ? [before] : [])]
      const start = after ? 1 : 0
      return {
        match,
        inputBegins: start,
        inputEnds: start + 1,
        applications: [{ at: 0, apply }],
      }
    })
    this.feature(tag, label, new Ot.Gsub.Chaining({ rules }))
  }
}

// Keep each initial's exceptions with its own classes. With a single
// compressed matrix, sparse pairs such as AO and Ty can disappear when
// the writer splits out individual adjustments.
function letterPairs(glyphs: Glyphs) {
  const zero = Ot.Gpos.ZeroAdjustment
  return Object.entries(kerning).map(([cap, groups]) => {
    const pairs = new Ot.Gpos.Pair()
    const left = glyphs.forms.get(cap)!
    for (const [letters, dWidth] of Object.entries(groups)) {
      const right = Array.from(letters).flatMap((c) => glyphs.forms.get(c)!)
      pairs.adjustments.set(left, right, [{ ...zero, dWidth }, zero])
    }
    return pairs
  })
}

// Apply offsets in a separate lookup. A pair that positions both glyphs
// must not skip the second pair in a sequence such as WAV.
function placeStops(glyphs: Glyphs) {
  const pairs = new Ot.Gpos.Pair()
  const zero = Ot.Gpos.ZeroAdjustment
  const marks = [".", ","].flatMap((c) => glyphs.forms.get(c)!)
  for (const [c, dX] of Object.entries(stops)) {
    pairs.adjustments.set(glyphs.forms.get(c)!, marks, [zero, { ...zero, dX }])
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
      for (const g of forms) {
        attach.marks.set(g, { markAnchors })
        classes.set(g, Ot.Gdef.GlyphClass.Mark)
      }
    } else if (/^[a-zA-Z]$/.test(c)) {
      let y = /[A-Zbdfhijkl]/.test(c) ? 732 : 589
      if (!glyphs.face.fixed) {
        // The italic entries and the ear of g rise above the x-height.
        y = /[A-Zbdfhkl]/.test(c) ? 756 : c === "t" ? 727 : italic || c === "g" ? 607 : 589
      }
      const center = Math.floor(Number(forms[0].horizontal.end) / 2)
      const tilt = glyphs.face.fixed ? 51 : Math.min(51, Math.max(0, center - 133))
      const top = italic ? center + tilt : center
      for (const g of forms) {
        classes.set(g, Ot.Gdef.GlyphClass.Base)
        attach.bases.set(g, { baseAnchors: [anchor(top, y), anchor(center, 0)] })
      }
    }
  }
  const features: Ot.Gpos.Feature[] = [{ tag: "mark", lookups: [attach] }]
  if (!glyphs.face.fixed)
    features.push({ tag: "kern", lookups: [...letterPairs(glyphs), placeStops(glyphs)] })
  const lookups = features.flatMap((feature) => feature.lookups)
  return { gdef, gpos: new Ot.Gpos.Table(scripts(features), features, lookups) }
}
