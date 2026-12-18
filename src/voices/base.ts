import type { SpeakerSet } from "./sets"
import { advance } from "../text/spacing"
import type { Weight } from "../family"
import { embolden } from "../text/weight"
import { distinct } from "../voices/distinct"
import { box, clip, dot, stroke, union, Outline } from "../geometry/outline"
import { drawMono } from "../terminal/mono"
import { expand } from "../shared/repertoire"
import { drawOriginal } from "../voices/original"
export function drawVoiceBase(weight: Weight, requestedItalic: boolean, set?: SpeakerSet) {
  const bold = weight === 700
  const voice = set?.voice
  const stronger = set?.distinct
  let italic = stronger ? false : requestedItalic
  let letters = drawMono(bold, italic)
  const v = bold ? 122 : 81
  const h = bold ? 106 : 72
  const w = bold ? 112 : 76
  const radius = bold ? 70 : 57
  function glyph(c: string, ...parts: Outline[]) {
    let p = union(...parts)
    if (italic) {
      p = p.transform(1, 0, 0.145, 1, -44, 0)
    }
    letters[c] = p
  }
  function stem(x: number, top: number) {
    return box(x - v / 2, 0, x + v / 2, top)
  }
  // Remove the compensating slabs and long crossbars of the terminal cut.
  glyph("ı", stem(300, 525))
  glyph("i", stem(300, 525), dot(300, 695, radius))
  glyph("j", stroke(`M317 525V-67Q337 ${-225 + v / 2} 184 ${-225 + v / 2}`, v), dot(317, 695, radius))
  glyph("l", stroke(`M265 750V147Q265 ${-6 + v / 2} 397 ${v / 2 + 1}`, v))
  glyph("I", stem(300, 675), box(178, 0, 422, h), box(178, 675 - h, 422, 675))
  glyph("f", stroke(`M256 0V543Q256 ${760 - v / 2} 452 ${760 - v / 2}H458`, v), box(133, 525 - h, 451, 525))
  glyph("r", stem(215, 525), stroke(`M215 315Q272 ${536 - w / 2} 454 ${536 - w / 2}H477`, w))
  glyph(
    "t",
    stroke(`M259 671V184Q259 ${-8 + v / 2} 391 ${-8 + v / 2}Q422 ${-8 + v / 2} 450 ${45 + v / 2}`, v),
    box(126, 525 - h, 460, 525),
  )
  // Give m and w their natural spans. Keep the cross strokes light enough
  // to separate the two bays in heavy text.
  function arch(x: number) {
    return stroke(
      `M${x} 355Q${x + 74} ${536 - w / 2} ${x + 176} ${536 - w / 2}Q${x + 319} ${536 - w / 2} ${x + 319} 303V0`,
      w,
    )
  }
  glyph("m", stem(-19, 525), arch(-19), arch(300))
  for (const [c, top, span] of [
    ["w", 525, 339],
    ["W", 675, 375],
  ] as const) {
    glyph(
      c,
      clip(
        stroke(
          `M${300 - span} ${top + 17}L119 9H135L292 ${top - 121}H308L465 9H481L${300 + span} ${top + 17}`,
          w - 4,
        ),
        box(-160, 0, 760, top),
      ),
    )
  }
  glyph(
    "M",
    stem(12, 675),
    stem(588, 675),
    clip(stroke("M12 678L292 166H308L588 678", w - 5), box(12, 0, 588, 675)),
  )
  if (voice) {
    drawOriginal(letters, voice, bold, italic)
    if (stronger) {
      italic = requestedItalic
      distinct(letters, voice, bold, italic)
    }
  }
  if (weight === 550) {
    for (const [c, p] of Object.entries(letters)) {
      if (/\p{L}/u.test(c)) {
        const amount = "ijıltfr".includes(c) ? 14 : "mwaegs".includes(c) ? 16 : 19
        letters[c] = embolden(p, amount)
      }
    }
  }
  // Construct accents from these outlines before applying sidebearings.
  letters = expand(letters, bold, italic)
  for (const [c, p] of Object.entries(letters)) {
    const width = advance(c)
    if (!p.hasInk || !width) {
      continue
    }
    const base = c.normalize("NFD")[0]
    // A measured expansion for round caps and compound forms.
    let scale = "æœÆŒ".includes(c)
      ? 1.43
      : "@%".includes(c)
        ? 1.29
        : "OHQDNUG".includes(base) || c === "Ø"
          ? 1.15
          : "ACV".includes(base)
            ? 1.09
            : 1
    if ("–—…".includes(c)) {
      scale = (width - 60) / (p.bounds[2] - p.bounds[0])
    }
    let center = 300
    if (".,:;‚‘’“”„()[]{}‹›".includes(c)) {
      center = (p.bounds[0] + p.bounds[2]) / 2
    }
    // Only allow a small overhang in italics. In particular, prevent the
    // upper terminal of f touching the dot of a following i.
    let allowance = "fj".includes(c) || !italic ? 0 : 9
    if (stronger && /\p{L}/u.test(c)) {
      // Keep the new feet and exit strokes from joining across letters.
      allowance = voice === "Quill" ? -25 : -20
    }
    const [left, , right] = p.controlPointBounds
    scale = Math.min(scale, (width + 2 * allowance) / (right - left))
    let x = width / 2 - center * scale
    x = Math.max(-allowance - left * scale, Math.min(x, width + allowance - right * scale))
    letters[c] = p.transform(scale, 0, 0, 1, x, 0)
  }
  return letters
}
