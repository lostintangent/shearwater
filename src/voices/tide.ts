import { dot, stroke, Drawings, defineGlyphs } from "../geometry/outline"

export function tide(letters: Drawings, bold: boolean) {
  /** A quick round pen. The hand lifts on the right of each downstroke. */
  const w = bold ? 108 : 76
  const top = 535 - w / 2
  const base = w / 2 - 5
  function s(d: string, width = w) {
    return stroke(d, width, "round")
  }
  const glyph = defineGlyphs(letters)
  function lift(x: number, high: number, tail = 90) {
    return s(`M${x} ${high}L${x - 11} 143Q${x - 13} ${-24 + w / 2} ${x + tail} ${74 + w / 3}`)
  }
  const bowl = s(
    `M449 394C352 ${top + 80} 126 ${top + 5} 107 223C86 ${-52 + w / 2} 347 ${-75 + w / 2} 461 321Q502 481 369 ${top - 5}`,
  )
  glyph(
    "o",
    s(`M323 ${top}C102 ${top - 10} 3 ${base - 6} 254 ${base}C494 ${base + 6} 617 ${top} 323 ${top}Z`),
  )
  glyph("a", bowl, lift(465, top - 12, 73))
  glyph("d", bowl, lift(466, 752 - w / 2, 66))
  glyph("g", bowl, s(`M472 ${top}L452 -2C443 -155 224 ${-268 + w / 2} 88 -107`))
  glyph("q", bowl, s(`M469 ${top}L452 ${-217 + w / 2}`))
  const right = s(
    `M136 112C272 ${-72 + w / 2} 494 ${base + 61} 489 330C485 ${top + 71} 256 ${top + 84} 137 222`,
  )
  glyph("b", right, s(`M129 ${756 - w / 2}Q104 330 129 ${base}`))
  glyph("p", right, s(`M138 ${top}L120 ${-223 + w / 2}`))
  glyph(
    "c",
    s(`M479 401C355 ${top + 108} 93 ${top - 42} 98 214C102 ${-36 + w / 2} 354 ${-11 + w / 2} 515 143`),
  )
  glyph(
    "e",
    s(
      `M119 208C604 275 523 ${top + 25} 335 ${top}C114 ${top - 25} -26 ${base - 23} 277 ${base}Q391 ${base + 9} 511 141`,
    ),
  )
  function arch(x: number, span: number, finish = true) {
    const r = x + span
    const up = `M${x} 102C${x + 57} 373 ${r - 112} ${top + 32} ${r - 39} ${top - 10}Q${r + 15} ${top - 37} ${r - 10} 243`
    const end = finish ? `Q${r - 46} ${-32 + w / 2} ${r + 47} 97` : `L${r - 19} ${base + 8}`
    return s(up + end)
  }
  for (const c of "nh") {
    glyph(c, s(`M112 ${c === "n" ? top : 752 - w / 2}L111 ${base + 10}`), arch(111, 345))
  }
  glyph("m", s(`M-22 ${top}L-25 ${base + 8}`), arch(-25, 325, false), arch(281, 291))
  glyph(
    "u",
    s(`M125 ${top}C99 260 46 ${base + 18} 204 ${base}Q369 ${base - 15} 461 ${top - 24}`),
    lift(460, top, 82),
  )
  glyph("r", s(`M192 ${top}L192 ${base}Q227 ${top + 29} 449 ${top - 9}`))
  glyph(
    "s",
    s(`M459 422C385 ${top + 66} 148 ${top - 14} 140 374C129 245 487 258 454 122Q413 ${-7 + w / 2} 106 84`),
  )
  glyph("ı", lift(275, top, 112))
  glyph("i", letters["ı"], dot(289, 696, w * 0.63 + 10))
  glyph("j", s(`M322 ${top}L300 9Q288 -178 139 -178`), dot(325, 686, w * 0.66 + 10))
  glyph(
    "l",
    s(
      `M245 268C370 457 412 ${750 - w / 2} 307 ${750 - w / 2}C216 ${750 - w / 2} 159 ${-59 + w / 2} 298 ${base + 10}Q350 37 403 111`,
      w - 5,
    ),
  )
  glyph("t", s(`M267 ${672 - w / 2}C242 253 163 ${-108 + w / 2} 457 102`), s("M155 429L457 474", w - 6))
  glyph(
    "f",
    s(`M455 ${711 - w / 2}C246 ${809 - w / 2} 232 368 243 ${-128 + w / 2}`),
    s("M131 396L431 442", w - 5),
  )
  glyph("k", s(`M130 ${750 - w / 2}L125 ${base}`), s(`M478 ${top - 4}L147 197`), s("M281 304Q402 40 515 69"))
  glyph("v", s(`M91 ${top}Q131 205 258 ${base}Q403 167 505 ${top}`))
  glyph("w", s(`M-21 ${top}Q-28 99 96 ${base}Q216 109 292 411Q338 77 438 ${base}Q587 146 624 ${top}`, w - 4))
  glyph("x", s(`M120 ${top - 9}L483 ${base}`), s(`M467 ${top}L107 ${base + 4}`, w - 6))
  glyph(
    "y",
    s(`M109 ${top}C79 122 178 ${-80 + w / 2} 451 347`),
    s(`M484 ${top}C465 143 424 ${-259 + w / 2} 99 -169`),
  )
  glyph("z", s(`M114 ${top - 18}Q296 ${top + 10} 476 ${top}L111 ${base}L503 ${base + 26}`))
  glyph("I", s(`M291 ${658 - w / 2}L273 ${base}`), s("M189 615L413 643"), s("M180 42L389 59"))
  glyph("T", s("M74 624Q321 651 539 628"), s(`M324 624L284 ${base}`))
  glyph("H", s(`M116 638L104 ${base}`), s(`M487 648L474 ${base + 9}`), s("M110 302L481 354"))
  glyph("L", s(`M126 638L129 ${base}Q319 67 513 46`))
  glyph("W", s("M-39 637Q-4 253 106 46L299 490Q342 203 455 46Q581 234 638 641"))
}
