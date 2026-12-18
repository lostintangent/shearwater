import { Ot } from "ot-builder"
import type { Drawings } from "../geometry/outline"
import type { Glyphs } from "../opentype/glyphs"
import type { Substitutions } from "../opentype/layout"
import { drawVoiceBase } from "./base"
import { speakerSets } from "./sets"

export function speakerFeatures(glyphs: Glyphs, features: Substitutions, reference: Drawings) {
  const { weight, italic } = glyphs.face
  const letters = Object.keys(reference).filter((c) => /\p{L}/u.test(c))
  const restore = new Map<Ot.Glyph, Ot.Glyph>()
  for (const set of speakerSets) {
    const shapes = drawVoiceBase(weight, italic, set)
    const mapping = new Map<Ot.Glyph, Ot.Glyph>()
    for (const c of letters) {
      // The original, sparse sets are relative to their shared skeleton,
      // independent of changes to the default reading face.
      if (!set.distinct && reference[c].equals(shapes[c])) continue
      const base = glyphs.base(c),
        alt = glyphs.alternate(c, set.tag, shapes[c])
      mapping.set(base, alt)
      restore.set(alt, base)
    }
    features.feature(set.tag, set.voice + (set.distinct ? " Distinct" : ""), new Ot.Gsub.Single({ mapping }))
  }
  const after = new Set(letters.flatMap((c) => glyphs.forms.get(c)!))
  features.contextual("ss07", "Voice on initials only", [{ after, replace: restore }], glyphs.marks)
}
