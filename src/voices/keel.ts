import { box, cut, path, stroke, Drawings, defineGlyphs } from "../geometry/outline"

export function keel(letters: Drawings, bold: boolean) {
  /** Upright instrument lettering. Broad straight sides and cropped corners. */
  const [v, h] = bold ? [131, 105] : [96, 76]
  function s(d: string, width = h) {
    return stroke(d, width)
  }
  const glyph = defineGlyphs(letters)
  function stem(x: number, t = 525, b = 0) {
    return box(x - v / 2, b, x + v / 2, t)
  }
  function rim(l: number, b: number, r: number, t: number, k: number) {
    return path(
      `M${l + k} ${t}H${r - k}L${r} ${t - k}V${b + k}L${r - k} ${b}H${l + k}L${l} ${b + k}V${t - k}Z`,
    )
  }
  function ring(l: number, b: number, r: number, t: number) {
    return cut(rim(l, b, r, t, 83), rim(l + v, b + h, r - v, t - h, 31))
  }
  const body = ring(54, 0, 546, 535)
  glyph("o", body)
  for (const c of "bdpq") {
    glyph(
      c,
      body,
      stem(
        "bp".includes(c) ? 54 + v / 2 : 546 - v / 2,
        "bd".includes(c) ? 750 : 535,
        "pq".includes(c) ? -211 : 0,
      ),
    )
  }
  glyph("g", body, stem(546 - v / 2, 535, -143), path(`M546 -131L462 -215H78V${-215 + h}H${546 - v}V0H546Z`))
  function openShape(top: number) {
    return cut(ring(54, 0, 546, top), box(356, h, 570, top - h))
  }
  glyph("c", openShape(535))
  glyph("e", cut(body, box(203, h, 552, 270)), box(119, 267 - h / 2, 546, 267 + h / 2))
  glyph(
    "a",
    ring(58, 0, 535, 315),
    stem(535 - v / 2, 455),
    path(`M82 535H455L535 455V295H${535 - v}V${535 - h}H82Z`),
  )
  function arch(l: number, r: number) {
    return path(
      `M${l - v / 2} 0V535H${r + v / 2 - 78}L${r + v / 2} 457V0H${r - v / 2}V${535 - h}H${l + v / 2}V0Z`,
    )
  }
  const n = arch(111, 489)
  glyph("n", n)
  glyph("h", n, stem(111, 750))
  glyph("u", n.transform(-1, 0, 0, -1, 600, 535))
  glyph("m", arch(-29, 300), arch(300, 629))
  glyph("r", stem(201, 535), box(201, 535 - h, 474, 535))
  glyph(
    "s",
    s(
      `M509 ${535 - h / 2}H${131 + h / 2}L${67 + h / 2} ${471 - h / 2}V341L${132 + h / 2} 276L${470 - h / 2} 247L${533 - h / 2} 184V${h / 2 + 58}L${475 - h / 2} ${h / 2}H81`,
      h,
    ),
  )
  glyph("i", stem(308, 535), box(183, 535 - h, 309, 535), box(176, 0, 425, h), box(249, 640, 367, 750))
  glyph("l", stem(289, 750), box(162, 750 - h, 289, 750), box(289, 0, 439, h))
  glyph("t", stem(255, 685), box(255, 0, 470, h), box(114, 535 - h, 470, 535))
  glyph("f", stem(247, 750), box(247, 750 - h, 475, 750), box(118, 535 - h, 444, 535))
  glyph(
    "j",
    stem(326, 535, -211),
    box(141, -211, 326, -211 + h),
    box(191, 535 - h, 326, 535),
    box(267, 640, 385, 750),
  )
  glyph("y", cut(letters["u"], box(63, 0, 129, 60)), stem(489, 535, -211), box(65, -211, 489, -211 + h))
  glyph("O", ring(41, 0, 559, 675))
  glyph("Q", letters["O"], s("M302 198L547 -55", v * 0.8))
  glyph("C", openShape(675))
  glyph("G", openShape(675), box(546 - v, 0, 546, 334), box(305, 334 - h, 546, 334))
  glyph("D", ring(58, 0, 542, 675), stem(58 + v / 2, 675))
  glyph("I", stem(300, 675), box(141, 675 - h, 459, 675), box(141, 0, 459, h))
  glyph(
    "U",
    cut(ring(56, 0, 544, 675), box(56, 541, 544, 705)),
    stem(56 + v / 2, 675, 500),
    stem(544 - v / 2, 675, 500),
  )
}
