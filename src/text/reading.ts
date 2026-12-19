/** Build Shearwater in the same coordinate system as Mono.
Fit each drawing inside the same advance at all three weights. The upright
and cursive alphabets share a baseline and lowercase height.
 */
import { box, move, union, Drawings, clip, type Outline } from "../geometry/outline"
import type { Weight } from "../family"
import { drawMono } from "../terminal/mono"
import { expand } from "../shared/repertoire"
import { accents } from "./accents"
import { lowercase } from "./roman"
import { capitals } from "./capitals"
import { advance, marginFor } from "./spacing"
import { sentence } from "./details"
import { figures, currencies } from "./figures"
import { cursive } from "./italic"
import { embolden } from "./weight"

function baseForms(weight: Weight, italic: boolean) {
  const letters = capitals(weight, italic)
  for (const [c, { ink, width }] of Object.entries(lowercase(weight))) {
    const sx = advance(c) / width
    // Keep s slightly narrower than a proportional stretch.
    const original = c === "s" ? ink.transform(0.949, 0, 0, 1, 15.3, 0) : ink
    letters[c] = original.transform(sx, 0, 0, 525 / 512, 300 * (1 - sx), 0)
  }
  Object.assign(letters, figures(weight, italic), currencies(weight, letters))
  letters["9"] = letters["6"].transform(-1, 0, 0, -1, 600, 676)
  Object.assign(letters, sentence(weight, italic))
  letters[")"] = letters["("].transform(-1, 0, 0, 1, 600, 0)
  letters['"'] = union(move(letters["'"], -89), move(letters["'"], 89))
  letters["¡"] = letters["!"].transform(-1, 0, 0, -1, 600, 525)
  letters["¿"] = letters["?"].transform(-1, 0, 0, -1, 600, 525)
  letters["‐"] = letters["‑"] = letters["-"]
  if (italic) Object.assign(letters, cursive(weight))
  letters["ı"] = clip(letters["i"], box(0, -30, 600, 600))
  return letters
}

export function readingForms(weight: Weight, italic: boolean) {
  const bold = weight === 700
  const letters = baseForms(weight, italic)
  if (italic) {
    for (const [c, p] of Object.entries(letters)) {
      if (!"‐‑-–—".includes(c)) {
        letters[c] = p.transform(1, 0, 0.154, 1, -0.154 * 310, 0)
      }
    }
  }
  const mono = drawMono(bold, italic)
  // Match § and ⊤ to the intermediate weight before fitting their parts.
  if (weight === 550) {
    mono.s = embolden(mono.s, 16)
    mono.T = embolden(mono.T, 19)
  }
  const ext = expand(mono, bold, italic, letters)
  // Keep the primary punctuation above. Use the new letters for extended Latin.
  for (const [c, p] of Object.entries(ext)) {
    if (!(c in letters) && ((/\p{L}/u.test(c) && c.charCodeAt(0) > 127) || "©®™¼½¾¹²³".includes(c))) {
      letters[c] = p
    }
  }
  fitToAdvances(letters, weight, italic)
  accents(letters, ext, weight, italic)
  // Keep the shared symbols in Mono's coordinate system until the final fit.
  for (const [c, ink] of Object.entries(ext)) {
    ext[c] = letters[c] ?? fitSymbol(c, ink, italic)
  }
  return ext
}

function fitSymbol(c: string, ink: Outline, italic: boolean) {
  const width = advance(c)
  if (!ink.hasInk || !width) return ink
  const [left, , right] = ink.controlPointBounds
  const overhang = italic ? 9 : 0
  const scale = Math.min(c === "@" ? 1.29 : 1, (width + 2 * overhang) / (right - left))
  const center = "[]{}".includes(c) ? (ink.bounds[0] + ink.bounds[2]) / 2 : 300
  const x = Math.max(
    -overhang - left * scale,
    Math.min(width / 2 - center * scale, width + overhang - right * scale),
  )
  return ink.transform(scale, 0, 0, 1, x, 0)
}

function fitToAdvances(letters: Drawings, weight: Weight, italic: boolean) {
  // Make room for the heavier mark on the left, including after a serif.
  const stopCenter = weight === 700 ? 286 : weight === 550 ? 293 : 300
  for (const [k, shape] of Object.entries(letters)) {
    let p = shape
    const a = advance(k)
    if (!a || !p.hasInk) {
      continue
    }
    // Low italic punctuation follows the feet of the letters. A colon
    // has the same baseline dot as a period even though its top leans out.
    const low = italic && ".,:;…".includes(k)
    const margin = low ? 0 : marginFor(k, italic)
    if ("æœ".includes(k)) {
      p = p.transform(1.425, 0, 0, 1, -127.5, 0)
    }
    // An italic O has handles beyond its sides. Fitting to those handles
    // narrows the bowl even though all its ink is already inside the cell.
    const [l, , r] = low || /[\p{Lu}0-9]/u.test(k) ? p.bounds : p.controlPointBounds
    const sx = Math.min(1, (a - 2 * margin) / (r - l))
    const center = low ? stopCenter : "‘’“”„‚.,:;»«…".includes(k) ? (l + r) / 2 : 300
    const dx = Math.max(margin - l * sx, Math.min(a - margin - r * sx, a / 2 - center * sx))
    letters[k] = p.transform(sx, 0, 0, 1, dx, 0)
  }
}
