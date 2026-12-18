import { Ot } from "ot-builder"
import { box, stroke, union, type Drawings } from "../geometry/outline"
import type { Glyphs } from "../opentype/glyphs"
import type { Substitutions } from "../opentype/layout"
import { drawMono } from "./mono"

export function terminalFeatures(glyphs: Glyphs, features: Substitutions, base: Drawings) {
  const { bold, italic } = glyphs.face
  const bracket = stroke("M118 165V46H482V165", 55)
  const space = glyphs.add("space.proof", bracket)
  const nbsp = glyphs.add("nbsp.proof", union(bracket, box(256, 23, 344, 364)))
  features.feature(
    "ss01",
    "Show spaces",
    new Ot.Gsub.Single({
      mapping: new Map([
        [glyphs.base(" "), space],
        [glyphs.base("\u00a0"), nbsp],
      ]),
    }),
  )
  features.feature(
    "ss03",
    "Mark selected nonbreaking spaces",
    new Ot.Gsub.Single({
      mapping: new Map([
        [glyphs.base("␣"), nbsp],
        [glyphs.base("\u00a0"), nbsp],
      ]),
    }),
  )

  // A substituted digit carries the phase into the next cell. The fallback
  // starts a new group at phase zero whenever a non-hex character intervenes.
  const other = drawMono(!bold, italic)
  const digits = Array.from("0123456789abcdefABCDEF")
  const phases = Array.from(
    { length: 8 },
    (_, i) =>
      new Map(digits.map((c) => [glyphs.base(c), glyphs.alternate(c, "p" + i, (i < 4 ? base : other)[c])])),
  )
  features.contextual("ss02", "Hex groups of four", [
    ...phases.map((phase, i) => ({ after: new Set(phase.values()), replace: phases[(i + 1) % 8] })),
    { replace: phases[0] },
  ])
}
