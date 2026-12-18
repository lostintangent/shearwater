/** Build Shearwater in the same coordinate system as Mono.
The roman starts from the natural widths in roman.ts. Fit each letter to its
established advance before expansion so all six styles wrap identically.
 */
import { box, cut, move, oval, path, union, Drawings, clip } from "../geometry/outline"
import type { Weight } from "../family"
import { drawMono } from "../terminal/mono"
import { expand } from "../shared/repertoire"
import { accents } from "./accents"
import { roman } from "./roman"
import { advance, marginFor } from "./spacing"
import { figures, sentence } from "./details"
import { cursive } from "./italic"
import { weightFor, embolden } from "./weight"

function baseForms(italic: boolean) {
  const letters: Drawings = {}
  for (const [c, { ink, width }] of Object.entries(roman)) {
    const [sx, sy] = [advance(c) / width, /\p{Ll}/u.test(c) ? 525 / 512 : 695 / 693]
    // Keep s slightly narrower than a proportional stretch.
    const original = c === "s" ? ink.transform(0.949, 0, 0, 1, 15.3, 0) : ink
    letters[c] = original.transform(sx, 0, 0, sy, 300 * (1 - sx), 0)
  }
  Object.assign(letters, figures())
  letters["9"] = letters["6"].transform(-1, 0, 0, -1, 600, 676)
  Object.assign(letters, sentence())
  letters[")"] = letters["("].transform(-1, 0, 0, 1, 600, 0)
  letters['"'] = union(move(letters["'"], -89), move(letters["'"], 89))
  letters["¡"] = letters["!"].transform(-1, 0, 0, -1, 600, 525)
  letters["¿"] = letters["?"].transform(-1, 0, 0, -1, 600, 525)
  letters["‐"] = letters["‑"] = letters["-"]
  if (italic) Object.assign(letters, cursive)
  letters["ı"] = clip(letters["i"], box(0, -30, 600, 600))
  return letters
}

export function readingForms(weight: Weight, italic: boolean) {
  const bold = weight === 700
  const letters = baseForms(italic)
  if (weight !== 400) {
    for (const [c, p] of Object.entries(letters)) {
      letters[c] = embolden(p, weightFor(c, weight))
    }
  }
  // The feather needs light on both sides, including at small sizes.
  if (weight === 550) {
    letters["0"] = union(
      cut(oval(51, -12, 549, 687), oval(168, 60, 432, 615)),
      path("M230 260Q215 413 374 427Q387 282 230 260Z"),
    )
  } else if (bold) {
    letters["0"] = union(
      cut(oval(42, -12, 558, 687), oval(175, 72, 425, 603)),
      path("M229 251Q204 419 374 429Q390 276 229 251Z"),
    )
  }
  if (italic) {
    for (const [c, p] of Object.entries(letters)) {
      if (!"‐‑-–—".includes(c)) {
        letters[c] = p.transform(1, 0, 0.154, 1, -0.154 * 310, 0)
      }
    }
  }
  const original = drawMono(bold, italic)
  Object.assign(original, letters)
  const ext = expand(original, bold, italic)
  // Keep the primary punctuation above. Use the new letters for extended Latin.
  for (const [c, p] of Object.entries(ext)) {
    if (!(c in letters) && ((/\p{L}/u.test(c) && c.charCodeAt(0) > 127) || "©®™€¢¼½¾¹²³".includes(c))) {
      letters[c] = p
    }
  }
  fitToAdvances(letters, italic)
  accents(letters, ext, weight, italic)
  return letters
}

function fitToAdvances(letters: Drawings, italic: boolean) {
  for (const [k, shape] of Object.entries(letters)) {
    let p = shape
    const a = advance(k)
    if (!a || !p.hasInk) {
      continue
    }
    const margin = marginFor(k, italic)
    if ("æœÆŒ".includes(k)) {
      p = p.transform(1.425, 0, 0, 1, -127.5, 0)
    }
    const [l, , r] = p.controlPointBounds
    const sx = Math.min(1, (a - 2 * margin) / (r - l))
    const center = "‘’“”„‚.,:;»«…".includes(k) ? (l + r) / 2 : 300
    const dx = Math.max(margin - l * sx, Math.min(a - margin - r * sx, a / 2 - center * sx))
    letters[k] = p.transform(sx, 0, 0, 1, dx, 0)
  }
}
