// Compose marks on the final body of the letter. If a hat needs to
// narrow for an i, the stem underneath it should still be an i.
import type { Ot } from "ot-builder"
import type { Glyphs } from "../opentype/glyphs"
import type { Substitutions } from "../opentype/layout"
import type { Weight } from "../family"
import { box, clip, move, path, union, type Drawings, type Outline } from "../geometry/outline"
import { seed } from "./roman"
import { advance } from "./spacing"
import { embolden } from "./weight"

function fitted(p: Outline, width: number, center: number, y: number, sy = 1) {
  const [left, , right] = p.controlPointBounds
  const limit = width < 400 ? width - 28 : width - 36
  const sx = Math.min(1, limit / (right - left))
  const x = Math.max(10 - left * sx, Math.min(center - 300 * sx, width - 10 - right * sx))
  return p.transform(sx, 0, 0, sy, x, y)
}

function topMarks(shared: Drawings, weight: Weight) {
  const acute = path(
    weight === 400
      ? "M182 5L324 155L430 145L257 0Z"
      : weight === 550
        ? "M177 6L314 156L441 145L261 0Z"
        : "M170 8L303 158L453 145L266 0Z",
  )
  const unit = weight === 700 ? 62 : weight === 550 ? 56 : 52
  const dot = seed.transform(unit / 59, 0, 0, unit / 59, 300 - (124 * unit) / 59, 77 - (680 * unit) / 59)
  const marks: Drawings = {
    "́": acute,
    "̀": acute.transform(-1, 0, 0, 1, 600, 0),
    "̈": union(move(dot, -109, 0), move(dot, 109, 0)),
    "̇": dot,
  }
  for (const m of "̂̃̄̊̆̌̋") marks[m] = move(shared[m], 600, -589)
  return marks
}

function carons(letters: Drawings, weight: Weight, italic: boolean) {
  const side = path(weight === 700 ? "M0 579L21 765H137L54 579Z" : "M0 579L25 765H104L48 579Z")
  for (const c of "ťľďĽ") {
    const base = c.normalize("NFD")[0]
    const body = letters[base]
    if (c === "Ľ") {
      letters[c] = union(body, move(side, italic ? 328 : 285, -96))
      continue
    }
    const width = advance(c)
    const right = c === "ď" ? width - 26 : width - 38
    const mark = move(side, right - side.bounds[2])
    // A caron beside the ascender needs more room than one above a bowl.
    const [l] = body.bounds
    const top = clip(body, box(-10, 562, width + 10, 900))
    const sx = Math.min(1, (mark.bounds[0] - 38 - l) / (top.bounds[2] - l))
    letters[c] = union(body.transform(sx, 0, 0, 1, l * (1 - sx), 0), mark)
  }
}

// Shorten only the portion above the x-height. Scaling the whole letter
// would lower the shoulder of h and lift the descender of an italic f.
function shortAscender(body: Outline, italic: boolean) {
  const y = 560
  const s = (715 - y) / (797 - y)
  const lean = italic ? 0.154 * (1 - s) : 0
  const foot = clip(body, box(-12, -245, 980, y + 1))
  const stem = clip(body, box(-12, y, 980, 910))
  return union(foot, stem.transform(1, 0, -lean, s, lean * y, y * (1 - s)))
}

export function accents(letters: Drawings, shared: Drawings, weight: Weight, italic: boolean) {
  const top = topMarks(shared, weight)
  for (const [mark, p] of Object.entries(top)) letters[mark] = move(p, -600, 589)
  const withoutDot = (c: string) => clip(letters[c], box(-10, -240, advance(c) + 10, 580))
  letters["ı"] = withoutDot("i")
  // A comma beneath k, l, n and r turns above a g to clear the loop.
  function lift(ink: Outline) {
    return weight === 400 ? ink : embolden(ink, weight === 550 ? 9 : 18)
  }
  const comma = lift(
    path(
      "M240 -187Q297 -149 301 -111Q245 -117 245 -71Q245 -28 298 -28C338 -28 359 -51 359 -89Q359 -162 265 -216Z",
    ),
  )
  const hook = lift(
    path(
      "M-16 28C-83 -14 -136 -66 -136 -119C-136 -179 -103 -203 -54 -203Q7 -203 53 -160L37 -129Q10 -150 -23 -150C-79 -150 -76 -69 19 16Z",
    ),
  )
  const cedilla = lift(
    path(
      "M-10 25H46L9 -43C59 -44 93 -69 93 -117C93 -175 35 -210 -34 -210Q-86 -210 -115 -188L-98 -148Q-68 -166 -35 -166C12 -166 30 -147 30 -124C30 -94 2 -80 -44 -86L-57 -71Z",
    ),
  )
  const hookAt: Record<string, number> = {
    A: 0.85,
    a: 0.8,
    E: 0.86,
    e: 0.65,
    I: 0.66,
    i: 0.64,
    U: 0.63,
    u: 0.8,
  }
  for (const c of Object.keys(letters)) {
    const parts = c.normalize("NFD")
    if (parts.length !== 2 || "ťľďĽ".includes(c)) continue
    const [base, mark] = parts
    const width = advance(c)
    const center = width / 2
    let body = letters[base]
    if (!body) continue
    if (c === "ģ") {
      const turned = comma.transform(-1, 0, 0, -1, 600, 0)
      letters[c] = union(body, fitted(turned, width, center + (italic ? 46 : -9), 578))
    } else if ("ĶķĻļŅņŖŗ".includes(c)) {
      letters[c] = union(body, fitted(comma, width, center - (italic ? 45 : 0), -15))
    } else if (mark === "̧") {
      const x = center - (italic ? 47 : 0) + ("CGct".includes(base) ? 24 : 0)
      letters[c] = union(body, move(cedilla, x, 0))
    } else if (mark === "̨") {
      // Below a lowercase i the ogonek leaves its dot in place.
      const x = width * hookAt[base] - (italic ? Math.min(40, width * 0.075) : 0)
      letters[c] = union(body, move(hook, x, 0))
    } else if (c === "ĥ") {
      const hat = top[mark].transform(0.68, 0, 0, 1, 96, 0)
      letters[c] = union(body, fitted(hat, width, center + (italic ? 145 : 88), 590))
    } else if (mark in top) {
      if (base === "i" || base === "j") body = withoutDot(base)
      const ascender = base === "l"
      const high = /[A-Z]/.test(base)
      if (ascender) body = shortAscender(body, italic)
      const y = ascender ? 771 : high ? 750 : italic || base === "g" ? 607 : 590
      const sy = ascender ? 0.79 : high ? 0.76 : 1
      letters[c] = union(body, fitted(top[mark], width, center + (italic ? 56 : 0), y, sy))
    }
  }
  carons(letters, weight, italic)
}

// Use the same shortened ascenders and flatter accents when the input
// has no precomposed character. Neither the line nor the text has to change.
export function combiningForms(glyphs: Glyphs, features: Substitutions, letters: Drawings) {
  const shortened = new Map<Ot.Glyph, Ot.Glyph>()
  for (const c of "bdfhijkl") {
    const body = letters[c]
    const compact = "ij".includes(c)
      ? clip(body, box(-10, -240, advance(c) + 10, 580))
      : shortAscender(body, glyphs.face.italic)
    shortened.set(glyphs.base(c), glyphs.alternate(c, "accented", compact))
  }
  const upper = new Map<Ot.Glyph, Ot.Glyph>()
  const narrow = new Map<Ot.Glyph, Ot.Glyph>()
  for (const c of "́̀̈̇̂̃̄̊̆̌̋") {
    const compact = letters[c].transform(1, 0, 0, 0.76, 0, 589 * 0.24)
    upper.set(glyphs.base(c), glyphs.alternate(c, "upper", compact))
    const small = fitted(move(letters[c], 600, -589), 266, 133, 589, 0.76)
    narrow.set(glyphs.base(c), glyphs.alternate(c, "narrow", move(small, -433)))
  }
  const forms = (s: string) => new Set(Array.from(s).flatMap((c) => glyphs.forms.get(c)!))
  features.contextual("ccmp", "Accents", [
    { before: new Set(upper.keys()), replace: shortened },
    { after: forms("Ifijlrt"), replace: narrow },
    { after: forms("ABCDEFGHJKLMNOPQRSTUVWXYZbdhk"), replace: upper },
  ])
}
