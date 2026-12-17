"""Stronger speaker outlines for small text. Same advances as the original
sets, with differences across a whole line, including the common lowercase."""

from string import ascii_uppercase

import pathops as sk
from ink import box, cut, dot, oval, path, stroke, union


def distinct(g, voice, bold, italic):
    # Build on upright forms. Apply the slope after drawing because a sloped
    # ascender needs different clearance from a dot or a short shoulder.
    slope = (0.118 if voice == "Tide" else 0) + (0.15 if italic else 0)
    if voice == "Tide":
        tide(g, bold)
    elif voice == "Keel":
        keel(g, bold)
    else:
        quill(g, bold)
    for c in "abcdefghijklmnopqrstuvwxyzı" + ascii_uppercase:
        p = g[c]
        if c.islower() and voice == "Quill":
            # A smaller body relative to ascenders and caps gives a bookish
            # silhouette. Keep the long strokes that rise above the small body.
            sy = 0.90 if c not in "bdfhijklt" else 1
            p = p.transform(1, 0, 0, sy, 0, 0)
        if voice == "Keel":
            # Leave light on both sides of each letter, even in a tight run.
            p = p.transform(0.91, 0, 0, 1, 27, 0)
        if slope:
            p = p.transform(1, 0, slope, 1, -slope * 295, 0)
        g[c] = p


def tide(g, bold):
    """A quick round pen. The hand lifts on the right of each downstroke."""
    w = 108 if bold else 76
    top = 535 - w / 2
    base = w / 2 - 5

    def s(d, width=w):
        return stroke(d, width, sk.LineCap.ROUND_CAP)

    def put(c, *parts):
        g[c] = union(*parts)

    def lift(x, high, tail=90):
        return s(
            f"M{x} {high}L{x - 11} 143Q{x - 13} {-24 + w / 2} {x + tail} {74 + w / 3}"
        )

    bowl = s(
        f"M449 394C352 {top + 80} 126 {top + 5} 107 223C86 {-52 + w / 2} 347 {-75 + w / 2} 461 321Q502 481 369 {top - 5}"
    )
    put(
        "o",
        s(
            f"M323 {top}C102 {top - 10} 3 {base - 6} 254 {base}C494 {base + 6} 617 {top} 323 {top}Z"
        ),
    )
    put("a", bowl, lift(465, top - 12, 73))
    put("d", bowl, lift(466, 752 - w / 2, 66))
    put("g", bowl, s(f"M472 {top}L452 -2C443 -155 224 {-268 + w / 2} 88 -107"))
    put("q", bowl, s(f"M469 {top}L452 {-217 + w / 2}"))
    right = s(
        f"M136 112C272 {-72 + w / 2} 494 {base + 61} 489 330C485 {top + 71} 256 {top + 84} 137 222"
    )
    put("b", right, s(f"M129 {756 - w / 2}Q104 330 129 {base}"))
    put("p", right, s(f"M138 {top}L120 {-223 + w / 2}"))
    put(
        "c",
        s(
            f"M479 401C355 {top + 108} 93 {top - 42} 98 214C102 {-36 + w / 2} 354 {-11 + w / 2} 515 143"
        ),
    )
    put(
        "e",
        s(
            f"M119 208C604 275 523 {top + 25} 335 {top}C114 {top - 25} -26 {base - 23} 277 {base}Q391 {base + 9} 511 141"
        ),
    )

    def arch(x, span, finish=True):
        r = x + span
        up = f"M{x} 102C{x + 57} 373 {r - 112} {top + 32} {r - 39} {top - 10}Q{r + 15} {top - 37} {r - 10} 243"
        end = (
            f"Q{r - 46} {-32 + w / 2} {r + 47} 97"
            if finish
            else f"L{r - 19} {base + 8}"
        )
        return s(up + end)

    for c in "nh":
        put(
            c,
            s(f"M112 {top if c == 'n' else 752 - w / 2}L111 {base + 10}"),
            arch(111, 345),
        )
    put("m", s(f"M-22 {top}L-25 {base + 8}"), arch(-25, 325, False), arch(281, 291))
    put(
        "u",
        s(
            f"M125 {top}C99 260 46 {base + 18} 204 {base}Q369 {base - 15} 461 {top - 24}"
        ),
        lift(460, top, 82),
    )
    put("r", s(f"M192 {top}L192 {base}Q227 {top + 29} 449 {top - 9}"))
    put(
        "s",
        s(
            f"M459 422C385 {top + 66} 148 {top - 14} 140 374C129 245 487 258 454 122Q413 {-7 + w / 2} 106 84"
        ),
    )
    put("ı", lift(275, top, 112))
    put("i", g["ı"], dot(289, 696, w * 0.63 + 10))
    put("j", s(f"M322 {top}L300 9Q288 -178 139 -178"), dot(325, 686, w * 0.66 + 10))
    put(
        "l",
        s(
            f"M245 268C370 457 412 {750 - w / 2} 307 {750 - w / 2}C216 {750 - w / 2} 159 {-59 + w / 2} 298 {base + 10}Q350 37 403 111",
            w - 5,
        ),
    )
    put(
        "t",
        s(f"M267 {672 - w / 2}C242 253 163 {-108 + w / 2} 457 102"),
        s("M155 429L457 474", w - 6),
    )
    put(
        "f",
        s(f"M455 {711 - w / 2}C246 {809 - w / 2} 232 368 243 {-128 + w / 2}"),
        s("M131 396L431 442", w - 5),
    )
    put(
        "k",
        s(f"M130 {750 - w / 2}L125 {base}"),
        s(f"M478 {top - 4}L147 197"),
        s("M281 304Q402 40 515 69"),
    )
    put("v", s(f"M91 {top}Q131 205 258 {base}Q403 167 505 {top}"))
    put(
        "w",
        s(
            f"M-21 {top}Q-28 99 96 {base}Q216 109 292 411Q338 77 438 {base}Q587 146 624 {top}",
            w - 4,
        ),
    )
    put("x", s(f"M120 {top - 9}L483 {base}"), s(f"M467 {top}L107 {base + 4}", w - 6))
    put(
        "y",
        s(f"M109 {top}C79 122 178 {-80 + w / 2} 451 347"),
        s(f"M484 {top}C465 143 424 {-259 + w / 2} 99 -169"),
    )
    put("z", s(f"M114 {top - 18}Q296 {top + 10} 476 {top}L111 {base}L503 {base + 26}"))
    put(
        "I",
        s(f"M291 {658 - w / 2}L273 {base}"),
        s("M189 615L413 643"),
        s("M180 42L389 59"),
    )
    put("T", s("M74 624Q321 651 539 628"), s(f"M324 624L284 {base}"))
    put(
        "H",
        s(f"M116 638L104 {base}"),
        s(f"M487 648L474 {base + 9}"),
        s("M110 302L481 354"),
    )
    put("L", s(f"M126 638L129 {base}Q319 67 513 46"))
    put("W", s("M-39 637Q-4 253 106 46L299 490Q342 203 455 46Q581 234 638 641"))


def keel(g, bold):
    """Upright instrument lettering. Broad straight sides and cropped corners."""
    v, h = (131, 105) if bold else (96, 76)

    def s(d, width=h):
        return stroke(d, width)

    def put(c, *parts):
        g[c] = union(*parts)

    def stem(x, t=525, b=0):
        return box(x - v / 2, b, x + v / 2, t)

    def rim(l, b, r, t, k):
        return path(
            f"M{l + k} {t}H{r - k}L{r} {t - k}V{b + k}L{r - k} {b}H{l + k}L{l} {b + k}V{t - k}Z"
        )

    def ring(l, b, r, t):
        return cut(rim(l, b, r, t, 83), rim(l + v, b + h, r - v, t - h, 31))

    body = ring(54, 0, 546, 535)
    put("o", body)
    for c in "bdpq":
        put(
            c,
            body,
            stem(
                54 + v / 2 if c in "bp" else 546 - v / 2,
                750 if c in "bd" else 535,
                -211 if c in "pq" else 0,
            ),
        )
    put(
        "g",
        body,
        stem(546 - v / 2, 535, -143),
        path(f"M546 -131L462 -215H78V{-215 + h}H{546 - v}V0H546Z"),
    )

    def open_shape(top):
        return cut(ring(54, 0, 546, top), box(356, h, 570, top - h))

    put("c", open_shape(535))
    put("e", cut(body, box(203, h, 552, 270)), box(119, 267 - h / 2, 546, 267 + h / 2))
    put(
        "a",
        ring(58, 0, 535, 315),
        stem(535 - v / 2, 455),
        path(f"M82 535H455L535 455V295H{535 - v}V{535 - h}H82Z"),
    )

    def arch(l, r):
        return path(
            f"M{l - v / 2} 0V535H{r + v / 2 - 78}L{r + v / 2} 457V0H{r - v / 2}V{535 - h}H{l + v / 2}V0Z"
        )

    n = arch(111, 489)
    put("n", n)
    put("h", n, stem(111, 750))
    put("u", n.transform(-1, 0, 0, -1, 600, 535))
    put("m", arch(-29, 300), arch(300, 629))
    put("r", stem(201, 535), box(201, 535 - h, 474, 535))
    put(
        "s",
        s(
            f"M509 {535 - h / 2}H{131 + h / 2}L{67 + h / 2} {471 - h / 2}V341L{132 + h / 2} 276L{470 - h / 2} 247L{533 - h / 2} 184V{h / 2 + 58}L{475 - h / 2} {h / 2}H81",
            h,
        ),
    )
    put(
        "i",
        stem(308, 535),
        box(183, 535 - h, 309, 535),
        box(176, 0, 425, h),
        box(249, 640, 367, 750),
    )
    put("l", stem(289, 750), box(162, 750 - h, 289, 750), box(289, 0, 439, h))
    put("t", stem(255, 685), box(255, 0, 470, h), box(114, 535 - h, 470, 535))
    put("f", stem(247, 750), box(247, 750 - h, 475, 750), box(118, 535 - h, 444, 535))
    put(
        "j",
        stem(326, 535, -211),
        box(141, -211, 326, -211 + h),
        box(191, 535 - h, 326, 535),
        box(267, 640, 385, 750),
    )
    put(
        "y",
        cut(g["u"], box(63, 0, 129, 60)),
        stem(489, 535, -211),
        box(65, -211, 489, -211 + h),
    )
    put("O", ring(41, 0, 559, 675))
    put("Q", g["O"], s("M302 198L547 -55", v * 0.8))
    put("C", open_shape(675))
    put("G", open_shape(675), box(546 - v, 0, 546, 334), box(305, 334 - h, 546, 334))
    put("D", ring(58, 0, 542, 675), stem(58 + v / 2, 675))
    put("I", stem(300, 675), box(141, 675 - h, 459, 675), box(141, 0, 459, h))
    put(
        "U",
        cut(ring(56, 0, 544, 675), box(56, 541, 544, 705)),
        stem(56 + v / 2, 675, 500),
        stem(544 - v / 2, 675, 500),
    )


def quill(g, bold):
    """Text serif. Low bowls, long ascenders and bracketed terminals."""
    v = 139 if bold else 100
    h = 70 if bold else 48

    def put(c, *parts):
        g[c] = union(*parts)

    def s(d, width=h):
        return stroke(d, width)

    def foot(x, base=0):
        a = v / 2 + 61
        return path(
            f"M{x - a} {base}H{x + a}V{base + h * 0.77}Q{x + v / 2} {base + h * 0.83} {x + v / 2} {base + 106}H{x - v / 2}Q{x - v / 2} {base + h * 0.83} {x - a} {base + h * 0.77}Z"
        )

    def top(x, y):
        return foot(x).transform(1, 0, 0, -1, 0, y)

    def stem(x, t=525, b=0):
        return box(x - v / 2, b, x + v / 2, t)

    def head(x, t):
        return path(
            f"M{x - v / 2 - 60} {t - 44}L{x + v / 2} {t + 5}V{t - 114}H{x - v / 2}L{x - v / 2 - 60} {t - 76}Z"
        )

    def ovalbody(l, b, r, t):
        return cut(oval(l, b, r, t), oval(l + v, b + h, r - v, t - h))

    put("o", ovalbody(58, -10, 542, 536))
    for c in "bdpq":
        bottom = -210 if c in "pq" else 0
        x = 135 if c in "bp" else 465
        height = 748 if c in "bd" else 535
        body = ovalbody(71, -9, 529, 482 if c in "bd" else 532)
        put(c, body, stem(x, height, bottom), head(x, height), foot(x, bottom))
    # Hairline on the inside of the loop meets a full downstroke.
    put(
        "a",
        path(
            f"M91 391C123 560 535 625 535 365V133Q535 21 601 88V45Q489 -45 {540 - v} 52V366C{540 - v} {530 - h} 227 {571 - h} 155 386Z"
        ),
        dot(146, 386, 67 if bold else 55),
        path(
            f"M475 327C309 266 55 263 55 123C55 -57 320 -34 469 93V{93 + h}C321 26 {55 + v} 8 {55 + v} 135Q{55 + v} 218 475 {327 - h}Z"
        ),
    )
    put(
        "s",
        path(
            f"M481 516V365H442C401 {547 - h} 183 {552 - h} 158 410C130 {290 + h * 0.35} 509 {338 + h * 0.22} 509 148C509 20 379 -50 122 19L83 6V179H122C169 {-6 + h} 391 {h - 15} 424 115C446 {224 - h * 0.4} 71 {176 - h * 0.23} 76 373C79 510 216 576 445 514Z"
        ),
    )
    put(
        "z",
        box(86, 525 - h, 515, 525),
        box(73, 0, 514, h),
        path(f"M515 525V{525 - h}L{73 + v} 32H73V{h}L{515 - v} 494Z"),
        path("M86 525V357H113L191 509ZM514 0V177H481L412 13Z"),
    )
    put(
        "c",
        cut(ovalbody(63, -10, 537, 536), path("M235 260L585 73V434Z")),
        dot(448, 394, v * 0.6),
    )
    put(
        "e",
        cut(ovalbody(60, -10, 540, 536), path("M220 264H573V52Z")),
        box(101, 258, 535, 258 + h),
    )
    put(
        "i",
        stem(300, 468),
        head(300, 468),
        foot(300),
        dot(300, 673, 69 if bold else 58),
    )
    put("ı", stem(300, 525), head(300, 525), foot(300))
    put("l", stem(300, 751), head(300, 751), foot(300))
    put(
        "j",
        stem(325, 468, -33),
        head(325, 468),
        dot(325, 675, 62),
        s("M325 -23Q319 -180 145 -158", v * 0.8),
        dot(158, -166, 51),
    )

    def arch(x, span):
        r = x + span
        return union(
            path(
                f"M{x} 276Q{x + 72} 534 {x + span * 0.61} 534Q{r + v / 2} 534 {r + v / 2} 295V0H{r - v / 2}V297Q{r - v / 2} {534 - h} {x + span * 0.51} {534 - h}Q{x + 95} {534 - h} {x} 202Z"
            ),
            foot(r),
        )

    n = union(stem(124), foot(124), head(124, 525), arch(124, 352))
    put("n", n)
    put(
        "h",
        stem(124, 745),
        head(124, 745),
        foot(124),
        arch(124, 352).transform(1, 0, 0, 0.90, 0, 0),
    )
    put("u", n.transform(-1, 0, 0, -1, 600, 525))
    put("m", stem(-5), head(-5, 525), foot(-5), arch(-5, 305), arch(300, 305))
    put(
        "f",
        stem(261, 491),
        foot(261),
        s("M261 466Q261 793 464 698", v * 0.82),
        dot(434, 673, 57),
        box(128, 476 - h, 442, 476),
    )
    put(
        "r",
        stem(211),
        foot(211),
        head(211, 525),
        s("M211 281Q313 542 433 483", h),
        dot(428, 453, 68),
    )
    put(
        "t",
        s("M256 470V162Q256 -24 436 69", v),
        path(f"M91 {473 - h}V448L{256 + v / 2} 645V473H465V{473 - h}Z"),
    )
    for c in "vxwy":
        x = 114 if c != "w" else -4
        y = 600 - x
        # Pen weight differs on the two sides of each diagonal.
        if c == "v":
            put(
                c,
                s(f"M{x} 509L306 10", v),
                s(f"M{y} 525L302 1", h),
                top(x, 525),
                top(y, 525),
            )
        if c == "x":
            put(
                c,
                s("M129 510L469 14", v),
                s("M473 519L118 11", h),
                top(129, 525),
                top(471, 525),
                foot(128),
                foot(470),
            )
        if c == "w":
            put(
                c,
                s("M-6 517L147 12M282 517L458 16", v * 0.86),
                s("M152 3L292 515M459 3L612 511", h),
                top(0, 525),
                top(606, 525),
            )
        if c == "y":
            put(
                c,
                s("M108 524L309 43", v),
                s("M494 521L238 -121Q194 -217 85 -174", h),
                dot(111, -157, 59),
                top(109, 525),
                top(485, 525),
            )
    put(
        "k",
        stem(116, 745),
        foot(116),
        head(116, 745),
        s("M118 151L462 457", h),
        s("M264 276L479 26", v),
        top(463, 473),
        foot(467),
    )
    for c in "IHTFEL":
        x = 300 if c in "IT" else 115
        base = [stem(x, 675), foot(x), top(x, 675)]
        if c == "H":
            base.extend(
                [
                    stem(485, 675),
                    foot(485),
                    top(485, 675),
                    box(x, 338 - h / 2, 485, 338 + h / 2),
                ]
            )
        if c in "TF":
            base.extend([box(x, 675 - h, 554, 675), path("M555 675V501H520L456 675Z")])
        if c == "T":
            base.extend([box(46, 675 - h, x, 675), path("M45 675V501H80L144 675Z")])
        if c in "FE":
            base.extend([box(x, 324, 465, 324 + h), box(430, 268, 465, 429)])
        if c == "E":
            base.extend([box(x, 675 - h, 554, 675), path("M555 675V501H520L456 675Z")])
        if c in "EL":
            base.extend([box(x, 0, 555, h), path("M555 0V171H524L456 0Z")])
        put(c, *base)

    # Caps take their stress from the verticals in I and their curves from o.
    cap_oval = ovalbody(46, -12, 554, 687)
    put("O", cap_oval)
    put("Q", cap_oval, s("M285 55Q453 -117 589 -61", v * 0.72))
    put(
        "C",
        cut(cap_oval, path("M270 351L603 38V653Z")),
        path("M494 626H525V423H488L409 603Z"),
    )
    put("G", g["C"], stem(487, 292, 100), top(487, 294))

    def smallstem(x):
        return box(x - h / 2, 0, x + h / 2, 675)

    def cap_bowl(b, t, r):
        c = (b + t) / 2
        return path(
            f"M106 {t}H300Q{r} {t} {r} {c}Q{r} {b} 300 {b}H106V{b + h}H272Q{r - v} {b + h} {r - v} {c}Q{r - v} {t - h} 272 {t - h}H106Z"
        )

    left = union(stem(120, 675), foot(120), top(120, 675))
    put("D", left, cap_bowl(0, 675, 558))
    put("P", left, cap_bowl(265, 675, 547))
    put("R", left, cap_bowl(287, 675, 535), s("M291 309L503 24", v * 0.92), foot(509))
    put("B", left, cap_bowl(315, 675, 523), cap_bowl(0, 359, 551))
    put(
        "K",
        left,
        s("M132 190L488 646"),
        s("M270 381L504 35", v),
        foot(496),
        top(486, 675),
    )
    put(
        "N",
        smallstem(105),
        smallstem(504),
        top(504, 675),
        top(105, 675),
        foot(105),
        path(f"M{105 - h / 2} 675H{105 + v}L530 131V0H459L{105 - h / 2} 579Z"),
    )
    put(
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
    put("V", s("M85 654L286 24", v), s("M507 650L294 12"), top(80, 675), top(508, 675))
    put("A", g["V"].transform(-1, 0, 0, -1, 600, 675), box(158, 208, 438, 208 + h))
    put(
        "W",
        s("M-37 645L113 25M293 655L472 21", v * 0.91),
        s("M118 13L293 655M478 15L644 640"),
        top(-37, 675),
        top(289, 675),
        top(644, 675),
    )
    put(
        "X",
        s("M109 645L503 30", v),
        s("M491 645L95 17"),
        top(113, 675),
        top(486, 675),
        foot(99),
        foot(506),
    )
    put(
        "Y",
        s("M97 664L305 310", v),
        s("M506 651L300 306"),
        stem(302, 342),
        foot(302),
        top(98, 675),
        top(503, 675),
    )
    put("Z", g["z"].transform(1.13, 0, 0, 675 / 525, -39, 0))
    put("S", g["s"].transform(1.09, 0, 0, 675 / 525, -27, 0))
    put(
        "J",
        stem(395, 675, 197),
        top(395, 675),
        s("M395 201Q395 19 223 44Q157 50 137 132", v * 0.73),
        dot(138, 136, 63),
    )
    put(
        "U",
        stem(106, 675, 247),
        top(106, 675),
        top(501, 675),
        box(501 - h / 2, 246, 501 + h / 2, 675),
        path(
            f"M{106 - v / 2} 248Q{106 - v / 2} -4 300 -4Q{501 + h / 2} -4 {501 + h / 2} 248H{501 - h / 2}Q{501 - h / 2} {h} 330 {h}Q{106 + v / 2} {h} {106 + v / 2} 248Z"
        ),
    )
