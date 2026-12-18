import {
  box,
  cut,
  dot,
  flip,
  mirror,
  move,
  oval,
  path,
  stroke,
  union,
  type Drawings,
  defineGlyphs,
} from "../geometry/outline"

export function addAccents(letters: Drawings, bold: boolean, italic: boolean) {
  const glyph = defineGlyphs(letters)
  // Anchors sit above x / cap and below the baseline. For decomposed input
  // the shaper can use the precomposed form or the same anchors via GPOS.
  const a = bold ? 78 : 62
  const accents: Drawings = {
    "́": path(`M199 0L321 155H${416 + Number(bold) * 21}L${284 + Number(bold) * 18} 0Z`),
    "̂": path("M100 0L243 151H357L500 0H394L300 88L206 0Z"),
    "̃": stroke("M125 37C200 199 384 -52 475 106", a),
    "̈": union(dot(188, 72, a - 6), dot(412, 72, a - 6)),
    "̇": dot(300, 72, a - 1),
    "̄": box(125, 27, 475, 27 + a),
    "̊": cut(oval(203, -2, 397, 186), oval(251, 46, 349, 138)),
    "̆": stroke("M143 137Q300 -67 457 137", a),
    "̧": stroke("M308 26L255 -61Q394 -44 382 -130Q371 -213 184 -174", a - 11),
    "̨": stroke("M406 23Q203 -182 445 -158", a - 5),
  }
  accents["̀"] = mirror(accents["́"])
  accents["̌"] = flip(accents["̂"], 151)
  accents["̋"] = union(...[-109, 104].map((dx) => move(accents["́"], dx, 0)))
  for (const [sym, m] of [
    ["´", "́"],
    ["¨", "̈"],
    ["¯", "̄"],
    ["¸", "̧"],
    ["ˆ", "̂"],
    ["˜", "̃"],
    ["˚", "̊"],
    ["ˇ", "̌"],
  ] as const) {
    glyph(sym, move(accents[m], 0, m === "̧" ? 0 : 592))
  }
  for (let code = 0xc0; code < 0x180; code++) {
    const c = String.fromCodePoint(code)
    const parts = c.normalize("NFD")
    if (parts.length !== 2 || !(parts[1] in accents) || !(parts[0] in letters)) {
      continue
    }
    const [base, m] = parts
    const ink = letters[base === "i" ? "ı" : base]
    const below = "̧̨".includes(m)
    let y = below ? 0 : /\p{Lu}/u.test(base) ? 733 : 589
    let mark = accents[m]
    if (/\p{Lu}/u.test(base) && !below) {
      mark = mark.transform(1, 0, 0, 0.84, 0, 0)
    }
    if ("dlt".includes(base) && m === "̌") {
      mark = path("M493 526L519 756H590L558 526Z")
      y = 0
    }
    if ("lj".includes(base) && m === "́") {
      y = 745
      mark = mark.transform(0.91, 0, 0, 0.85, 0, 0)
    }
    const dx = italic && !below && y ? 52 : 0
    glyph(c, ink, move(mark, dx, y))
  }
  for (const [m, p] of Object.entries(accents)) {
    glyph(m, move(p, -600, "̧̨".includes(m) ? 0 : 589))
  }
}
