/** Build Shearwater in the same coordinate system as Mono.
The roman starts from the natural widths in roman.ts. Fit each letter to its
established advance before expansion so all six styles wrap identically.
 */
import { box, cut, move, oval, path, union, Drawings, clip } from "../geometry/outline"
import type { Weight } from "../family"
import { drawMono } from "../terminal/mono"
import { expand } from "../shared/repertoire"
import { seed, roman } from "./roman"
import { advance, marginFor } from "./spacing"
import { figures, sentence } from "./details"
import { cursive } from "./italic"
import { weightFor, embolden } from "./weight"
function baseForms(italic: boolean) {
  const letters: Drawings = {}
  for (const [c, { ink, width }] of Object.entries(roman)) {
    const [sx, sy] = [advance(c) / width, /\p{Ll}/u.test(c) ? 525 / 512 : 675 / 693]
    // Keep s slightly narrower than a proportional stretch.
    const original = c === "s" ? ink.transform(0.949, 0, 0, 1, 15.3, 0) : ink
    letters[c] = original.transform(sx, 0, 0, sy, 300 * (1 - sx), 0)
  }
  letters["ı"] = clip(letters["i"], box(0, -30, 600, 600))
  Object.assign(letters, figures())
  letters["9"] = letters["6"].transform(-1, 0, 0, -1, 600, 676)
  Object.assign(letters, sentence())
  letters[")"] = letters["("].transform(-1, 0, 0, 1, 600, 0)
  letters['"'] = union(move(letters["'"], -89), move(letters["'"], 89))
  letters["¡"] = letters["!"].transform(-1, 0, 0, -1, 600, 525)
  letters["¿"] = letters["?"].transform(-1, 0, 0, -1, 600, 525)
  letters["‐"] = letters["‑"] = letters["-"]
  if (italic) {
    Object.assign(letters, cursive)
    letters["ı"] = clip(letters["i"], box(0, -30, 600, 600))
  }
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
  refineAccents(letters, weight, italic)
  return fitToAdvances(letters, italic)
}

function refineAccents(letters: Drawings, weight: Weight, italic: boolean) {
  // Thread tall carons between the ascender and its neighbour.
  for (const [c, root] of [
    ["ľ", "l"],
    ["ť", "t"],
    ["ď", "d"],
  ] as const) {
    const letter = letters[root]
    const dx = letter.bounds[2] + (root === "d" ? 52 : root === "t" ? 16 : italic ? 38 : -25)
    const mark = path("M0 579L25 765H104L54 579Z")
    letters[c] = union(letter, move(mark, dx + (italic ? 13 : 0), 0))
  }
  // Use a softer diamond for dots and a tapered pen mark for acute and grave.
  const accent = path(
    weight === 400
      ? "M182 5L324 155L430 145L257 0Z"
      : weight === 550
        ? "M177 6L314 156L441 145L261 0Z"
        : "M170 8L303 158L453 145L266 0Z",
  )
  const unit = weight === 700 ? 62 : weight === 550 ? 56 : 52
  const dot = seed.transform(unit / 59, 0, 0, unit / 59, 300 - (124 * unit) / 59, 77 - (680 * unit) / 59)
  const marks: Drawings = {
    "́": accent,
    "̀": accent.transform(-1, 0, 0, 1, 600, 0),
    "̈": union(move(dot, -109, 0), move(dot, 109, 0)),
    "̇": dot,
  }
  for (const [mark, p] of Object.entries(marks)) {
    letters[mark] = move(p, -600, 589)
  }
  for (const c of Object.keys(letters)) {
    const bits = c.normalize("NFD")
    if (bits.length !== 2 || !(bits[1] in marks) || !(bits[0] in roman)) {
      continue
    }
    const [base, m] = bits
    let body = letters[base === "i" ? "ı" : base]
    // Compact the accented ascender to leave room inside the type body.
    if (base === "l") body = body.transform(1, 0, 0, 0.9, 0, 0)
    const high = /\p{Lu}/u.test(base) || base === "l"
    let mark = marks[m]
    if (high) {
      mark = mark.transform(1, 0, 0, 0.81, 0, 0)
    }
    if (base === "i") {
      mark = mark.transform(0.76, 0, 0, 1, 72, 0)
    }
    const y = base === "l" ? 772 : high ? 733 : 590
    letters[c] = union(body, move(mark, italic ? 59 : 0, y))
  }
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
  return letters
}
