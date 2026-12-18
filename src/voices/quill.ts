import { box, cut, dot, oval, path, stroke, union, Drawings, defineGlyphs } from "../geometry/outline"

export function quill(letters: Drawings, bold: boolean) {
  /** Text serif. Low bowls, long ascenders and bracketed terminals. */
  const v = bold ? 139 : 100
  const h = bold ? 70 : 48
  const glyph = defineGlyphs(letters)
  function s(d: string, width = h) {
    return stroke(d, width)
  }
  function foot(x: number, base = 0) {
    const a = v / 2 + 61
    return path(
      `M${x - a} ${base}H${x + a}V${base + h * 0.77}Q${x + v / 2} ${base + h * 0.83} ${x + v / 2} ${base + 106}H${x - v / 2}Q${x - v / 2} ${base + h * 0.83} ${x - a} ${base + h * 0.77}Z`,
    )
  }
  function top(x: number, y: number) {
    return foot(x).transform(1, 0, 0, -1, 0, y)
  }
  function stem(x: number, t = 525, b = 0) {
    return box(x - v / 2, b, x + v / 2, t)
  }
  function head(x: number, t: number) {
    return path(
      `M${x - v / 2 - 60} ${t - 44}L${x + v / 2} ${t + 5}V${t - 114}H${x - v / 2}L${x - v / 2 - 60} ${t - 76}Z`,
    )
  }
  function ovalbody(l: number, b: number, r: number, t: number) {
    return cut(oval(l, b, r, t), oval(l + v, b + h, r - v, t - h))
  }
  glyph("o", ovalbody(58, -10, 542, 536))
  for (const c of "bdpq") {
    const bottom = "pq".includes(c) ? -210 : 0
    const x = "bp".includes(c) ? 135 : 465
    const height = "bd".includes(c) ? 748 : 535
    const body = ovalbody(71, -9, 529, "bd".includes(c) ? 482 : 532)
    glyph(c, body, stem(x, height, bottom), head(x, height), foot(x, bottom))
  }
  // Hairline on the inside of the loop meets a full downstroke.
  glyph(
    "a",
    path(
      `M91 391C123 560 535 625 535 365V133Q535 21 601 88V45Q489 -45 ${540 - v} 52V366C${540 - v} ${530 - h} 227 ${571 - h} 155 386Z`,
    ),
    dot(146, 386, bold ? 67 : 55),
    path(
      `M475 327C309 266 55 263 55 123C55 -57 320 -34 469 93V${93 + h}C321 26 ${55 + v} 8 ${55 + v} 135Q${55 + v} 218 475 ${327 - h}Z`,
    ),
  )
  glyph(
    "s",
    path(
      `M481 516V365H442C401 ${547 - h} 183 ${552 - h} 158 410C130 ${290 + h * 0.35} 509 ${338 + h * 0.22} 509 148C509 20 379 -50 122 19L83 6V179H122C169 ${-6 + h} 391 ${h - 15} 424 115C446 ${224 - h * 0.4} 71 ${176 - h * 0.23} 76 373C79 510 216 576 445 514Z`,
    ),
  )
  glyph(
    "z",
    box(86, 525 - h, 515, 525),
    box(73, 0, 514, h),
    path(`M515 525V${525 - h}L${73 + v} 32H73V${h}L${515 - v} 494Z`),
    path("M86 525V357H113L191 509ZM514 0V177H481L412 13Z"),
  )
  glyph("c", cut(ovalbody(63, -10, 537, 536), path("M235 260L585 73V434Z")), dot(448, 394, v * 0.6))
  glyph("e", cut(ovalbody(60, -10, 540, 536), path("M220 264H573V52Z")), box(101, 258, 535, 258 + h))
  glyph("i", stem(300, 468), head(300, 468), foot(300), dot(300, 673, bold ? 69 : 58))
  glyph("ı", stem(300, 525), head(300, 525), foot(300))
  glyph("l", stem(300, 751), head(300, 751), foot(300))
  glyph(
    "j",
    stem(325, 468, -33),
    head(325, 468),
    dot(325, 675, 62),
    s("M325 -23Q319 -180 145 -158", v * 0.8),
    dot(158, -166, 51),
  )
  function arch(x: number, span: number) {
    const r = x + span
    return union(
      path(
        `M${x} 276Q${x + 72} 534 ${x + span * 0.61} 534Q${r + v / 2} 534 ${r + v / 2} 295V0H${r - v / 2}V297Q${r - v / 2} ${534 - h} ${x + span * 0.51} ${534 - h}Q${x + 95} ${534 - h} ${x} 202Z`,
      ),
      foot(r),
    )
  }
  const n = union(stem(124), foot(124), head(124, 525), arch(124, 352))
  glyph("n", n)
  glyph("h", stem(124, 745), head(124, 745), foot(124), arch(124, 352).transform(1, 0, 0, 0.9, 0, 0))
  glyph("u", n.transform(-1, 0, 0, -1, 600, 525))
  glyph("m", stem(-5), head(-5, 525), foot(-5), arch(-5, 305), arch(300, 305))
  glyph(
    "f",
    stem(261, 491),
    foot(261),
    s("M261 466Q261 793 464 698", v * 0.82),
    dot(434, 673, 57),
    box(128, 476 - h, 442, 476),
  )
  glyph("r", stem(211), foot(211), head(211, 525), s("M211 281Q313 542 433 483", h), dot(428, 453, 68))
  glyph(
    "t",
    s("M256 470V162Q256 -24 436 69", v),
    path(`M91 ${473 - h}V448L${256 + v / 2} 645V473H465V${473 - h}Z`),
  )
  for (const c of "vxwy") {
    const x = c !== "w" ? 114 : -4
    const y = 600 - x
    // Pen weight differs on the two sides of each diagonal.
    if (c === "v") {
      glyph(c, s(`M${x} 509L306 10`, v), s(`M${y} 525L302 1`, h), top(x, 525), top(y, 525))
    }
    if (c === "x") {
      glyph(
        c,
        s("M129 510L469 14", v),
        s("M473 519L118 11", h),
        top(129, 525),
        top(471, 525),
        foot(128),
        foot(470),
      )
    }
    if (c === "w") {
      glyph(
        c,
        s("M-6 517L147 12M282 517L458 16", v * 0.86),
        s("M152 3L292 515M459 3L612 511", h),
        top(0, 525),
        top(606, 525),
      )
    }
    if (c === "y") {
      glyph(
        c,
        s("M108 524L309 43", v),
        s("M494 521L238 -121Q194 -217 85 -174", h),
        dot(111, -157, 59),
        top(109, 525),
        top(485, 525),
      )
    }
  }
  glyph(
    "k",
    stem(116, 745),
    foot(116),
    head(116, 745),
    s("M118 151L462 457", h),
    s("M264 276L479 26", v),
    top(463, 473),
    foot(467),
  )
  for (const c of "IHTFEL") {
    const x = "IT".includes(c) ? 300 : 115
    const base = [stem(x, 675), foot(x), top(x, 675)]
    if (c === "H") {
      base.push(...[stem(485, 675), foot(485), top(485, 675), box(x, 338 - h / 2, 485, 338 + h / 2)])
    }
    if ("TF".includes(c)) {
      base.push(
        ...[
          box(x, 675 - h, 554, 675),
          path(c === "T" ? "M555 675V582H520L456 675Z" : "M555 675V501H520L456 675Z"),
        ],
      )
    }
    if (c === "T") {
      base.push(...[box(46, 675 - h, x, 675), path("M45 675V582H80L144 675Z")])
    }
    if ("FE".includes(c)) {
      base.push(...[box(x, 324, 465, 324 + h), box(430, 268, 465, 429)])
    }
    if (c === "E") {
      base.push(...[box(x, 675 - h, 554, 675), path("M555 675V501H520L456 675Z")])
    }
    if ("EL".includes(c)) {
      base.push(...[box(x, 0, 555, h), path("M555 0V171H524L456 0Z")])
    }
    glyph(c, ...base)
  }
  // Caps take their stress from the verticals in I and their curves from o.
  const capOval = ovalbody(46, -12, 554, 687)
  glyph("O", capOval)
  glyph("Q", capOval, s("M285 55Q453 -117 589 -61", v * 0.72))
  glyph("C", cut(capOval, path("M270 351L603 38V653Z")), path("M494 626H525V423H488L409 603Z"))
  glyph("G", letters["C"], stem(487, 292, 100), top(487, 294))
  function smallstem(x: number) {
    return box(x - h / 2, 0, x + h / 2, 675)
  }
  function capBowl(b: number, t: number, r: number) {
    const c = (b + t) / 2
    return path(
      `M106 ${t}H300Q${r} ${t} ${r} ${c}Q${r} ${b} 300 ${b}H106V${b + h}H272Q${r - v} ${b + h} ${r - v} ${c}Q${r - v} ${t - h} 272 ${t - h}H106Z`,
    )
  }
  const left = union(stem(120, 675), foot(120), top(120, 675))
  glyph("D", left, capBowl(0, 675, 558))
  glyph("P", left, capBowl(265, 675, 547))
  glyph("R", left, capBowl(287, 675, 535), s("M291 309L503 24", v * 0.92), foot(509))
  glyph("B", left, capBowl(315, 675, 523), capBowl(0, 359, 551))
  glyph("K", left, s("M132 190L488 646"), s("M270 381L504 35", v), foot(496), top(486, 675))
  glyph(
    "N",
    smallstem(105),
    smallstem(504),
    top(504, 675),
    top(105, 675),
    foot(105),
    path(`M${105 - h / 2} 675H${105 + v}L530 131V0H459L${105 - h / 2} 579Z`),
  )
  glyph(
    "M",
    smallstem(13),
    stem(588, 675),
    foot(13),
    foot(588),
    top(13, 675),
    top(588, 675),
    s("M42 651L301 62", v),
    s("M298 49L557 658"),
  )
  glyph("V", s("M85 654L286 24", v), s("M507 650L294 12"), top(80, 675), top(508, 675))
  glyph("A", letters["V"].transform(-1, 0, 0, -1, 600, 675), box(158, 208, 438, 208 + h))
  glyph(
    "W",
    s("M-37 645L113 25M293 655L472 21", v * 0.91),
    s("M118 13L293 655M478 15L644 640"),
    top(-37, 675),
    top(289, 675),
    top(644, 675),
  )
  glyph("X", s("M109 645L503 30", v), s("M491 645L95 17"), top(113, 675), top(486, 675), foot(99), foot(506))
  glyph(
    "Y",
    s("M97 664L305 310", v),
    s("M506 651L300 306"),
    stem(302, 342),
    foot(302),
    top(98, 675),
    top(503, 675),
  )
  glyph("Z", letters["z"].transform(1.13, 0, 0, 675 / 525, -39, 0))
  glyph("S", letters["s"].transform(1.09, 0, 0, 675 / 525, -27, 0))
  glyph(
    "J",
    stem(395, 675, 197),
    top(395, 675),
    s("M395 201Q395 19 223 44Q157 50 137 132", v * 0.73),
    dot(138, 136, 63),
  )
  glyph(
    "U",
    stem(106, 675, 247),
    top(106, 675),
    top(501, 675),
    box(501 - h / 2, 246, 501 + h / 2, 675),
    path(
      `M${106 - v / 2} 248Q${106 - v / 2} -4 300 -4Q${501 + h / 2} -4 ${501 + h / 2} 248H${501 - h / 2}Q${501 - h / 2} ${h} 330 ${h}Q${106 + v / 2} ${h} ${106 + v / 2} 248Z`,
    ),
  )
}
