"""Shearwater Mono. The cap, x, ascender and descender land at 9, 7, 10 and
3 pixels from the baseline at 13. Curves overshoot these zones."""

from ink import box, clip, cut, dot, flip, mirror, oval, path, stroke, union, slant


def draw(bold=False, italic=False):
    g = {}
    v = 122 if bold else 81
    h = 106 if bold else 72
    w = 114 if bold else 77
    d = 106 if bold else 72

    def s(line, width=w):
        return stroke(line, width)

    def bar(l, r, y):
        return box(l, y - h / 2, r, y + h / 2)

    def stem(x, b=0, t=675):
        return box(x - v / 2, b, x + v / 2, t)

    def put(c, *parts):
        g[c] = union(*parts)

    def oblique(line, width=w, top=675, base=0):
        return clip(s(line, width), box(15, base, 585, top))

    def ring(l, b, r, t, k=0.645):
        return cut(oval(l, b, r, t, k), oval(l + v, b + h, r - v, t - h, k - 0.03))

    # Lowercase. The lower-right exit is cut at the angle of the wing.
    put("o", ring(59, -11, 541, 536, 0.62))
    put(
        "c",
        s(
            f"M509 {435 - w * 0.13}C467 499 390 {536 - w / 2} 321 {536 - w / 2}C184 {536 - w / 2} {72 + w / 2} 421 {72 + w / 2} 258C{72 + w / 2} 112 200 {-11 + w / 2} 325 {-11 + w / 2}Q449 {-11 + w / 2} 519 {107 + w * 0.15}"
        ),
    )
    put(
        "e",
        s(
            f"M499 {97 + w * 0.12}Q430 {-11 + w / 2} 304 {-11 + w / 2}C170 {-11 + w / 2} {61 + w / 2} 111 {61 + w / 2} 264C{61 + w / 2} 414 173 {536 - w / 2} 303 {536 - w / 2}C441 {536 - w / 2} {536 - w / 2} 406 {536 - w / 2} {244 + h * 0.45}H115",
            w,
        ),
    )
    # A bowl with the inside corners drawn independently of the stem.
    x = 78 + v / 2
    bowl = s(
        f"M{x} 363C177 454 249 {536 - w / 2} 334 {536 - w / 2}C450 {536 - w / 2} {543 - w / 2} 415 {543 - w / 2} 271C{543 - w / 2} 112 443 {-11 + w / 2} 322 {-11 + w / 2}Q193 {-11 + w / 2} {x} 151"
    )
    put("b", stem(x, 0, 750), bowl)
    put("d", mirror(g["b"]))
    put("p", stem(x, -222, 525), bowl)
    put("q", mirror(g["p"]), bar(500, 573, -222 + h / 2))
    put(
        "g",
        mirror(bowl),
        s(
            f"M{600 - x} 525V-5C{600 - x} -145 416 {-233 + w / 2} 269 {-233 + w / 2}Q161 {-233 + w / 2} 88 {-130 + w * 0.15}",
            v - 3,
        ),
    )
    # Double-storey a. The lower bowl runs almost horizontally into the join.
    r = 514 - v / 2
    put(
        "a",
        s(f"M110 {426 - w * 0.15}Q191 {536 - w / 2} 307 {536 - w / 2}C411 {536 - w / 2} {r} 454 {r} 350V0"),
        s(
            f"M{r} 293C230 293 {62 + w / 2} 272 {62 + w / 2} 145Q{62 + w / 2} {-11 + w / 2} 229 {-11 + w / 2}C335 {-11 + w / 2} 422 84 {r} 152"
        ),
    )
    shoulder = s(
        f"M{x} 351Q211 {536 - w / 2} 351 {536 - w / 2}C462 {536 - w / 2} {527 - v / 2} 427 {527 - v / 2} 308V0",
        v - 2,
    )
    put("n", stem(x, 0, 525), shoulder)
    put("h", stem(x, 0, 750), shoulder)
    put("u", mirror(flip(g["n"])))
    mw = 94 if bold else 69

    def arch(z):
        return s(
            f"M{z} 374Q{z + 42} {536 - mw / 2} {z + 126} {536 - mw / 2}Q{z + 212} {536 - mw / 2} {z + 212} 375V0",
            mw,
        )

    put("m", box(88 - mw / 2, 0, 88 + mw / 2, 525), arch(88), arch(300))
    put(
        "r",
        stem(198, 0, 525),
        box(68, 525 - h, 198, 525),
        s(f"M198 294Q252 {536 - w / 2} 441 {536 - w / 2}Q491 {536 - w / 2} 536 {480 - w / 2}"),
    )
    put(
        "f",
        s(f"M244 0V524C244 674 304 {760 - w / 2} 439 {760 - w / 2}Q501 {760 - w / 2} 551 {727 - w / 2}", v),
        box(57, 525 - h, 501, 525),
    )
    put(
        "t",
        s(f"M224 680V177Q224 {-9 + w / 2} 370 {-9 + w / 2}Q457 {-9 + w / 2} 521 {80 + w * 0.12}", v),
        box(55, 525 - h, 503, 525),
    )
    dotr = 74 if bold else 61
    put("ı", stem(311, 0, 525), box(123, 525 - h, 313, 525), box(102, 0, 519, h))
    put("i", g["ı"], dot(308, 695, dotr))
    put(
        "j",
        dot(375, 695, dotr),
        box(120, 525 - h, 375, 525),
        s(f"M375 525V-11Q375 {-233 + v / 2} 191 {-233 + v / 2}Q107 {-233 + v / 2} 59 {-158 + v * 0.15}", v),
    )
    put(
        "l",
        box(82, 750 - h, 276, 750),
        s(f"M276 750V181Q276 {-10 + v / 2} 420 {-10 + v / 2}Q489 {-10 + v / 2} 544 {64 + v * 0.2}", v),
    )
    put("k", stem(124, 0, 750), oblique("M115 177L523 556", d, 525), oblique("M293 332L529 -33", w, 525))
    put(
        "s",
        s(
            f"M486 {428 - w * 0.17}Q417 {536 - w / 2} 292 {536 - w / 2}C183 {536 - w / 2} {85 + w / 2} 458 {85 + w / 2} 390C{85 + w / 2} 222 {519 - w / 2} 317 {519 - w / 2} 141C{519 - w / 2} 76 408 {-11 + w / 2} 297 {-11 + w / 2}Q151 {-11 + w / 2} 83 {99 + w * 0.15}",
            w - 4,
        ),
    )
    spread = 19 if bold else 0
    put("v", oblique(f"M{66 + spread} 557L285 5H315L{534 - spread} 557", w, 525))
    put("w", oblique(f"M{56 + spread} 544L171 19H184L294 400H306L416 19H429L{544 - spread} 544", mw, 525))
    put("x", oblique("M83 556L520 -26", w, 525), oblique("M513 551L80 -27", d, 525))
    put("y", oblique("M77 555L302 12", w, 525), oblique(f"M530 556L298 -42Q226 -184 70 -168", w, 525, -233))
    put(
        "z",
        path(f"M84 525H516V{525 - h}L{177 + spread * 2} {h}H527V0H73V{h}L{410 - spread * 2} {525 - h}H84Z"),
    )

    # Capitals. Flat terminals and short slabs give I and J a different profile from l.
    put("A", oblique(f"M{51 + spread} -28L282 672H318L{549 - spread} -28", w + 3), bar(157, 444, 211))
    put("H", stem(112), stem(488), bar(112, 488, 349))
    put("I", stem(300), box(87, 0, 513, h), box(87, 675 - h, 513, 675))
    put("E", stem(134), box(134, 675 - h, 527, 675), bar(134, 467, 353), box(134, 0, 536, h))
    put("F", stem(141), box(141, 675 - h, 544, 675), bar(141, 477, 345))
    put("L", stem(141), box(141, 0, 552, h))
    put("T", stem(300), box(39, 675 - h, 561, 675))
    put(
        "J",
        box(106, 675 - h, 488 - v / 2, 675),
        s(
            f"M{488 - v / 2} 675V232C{488 - v / 2} 86 373 {-11 + v / 2} 257 {-11 + v / 2}Q135 {-11 + v / 2} 80 {132 + v * 0.24}",
            v,
        ),
    )
    put("O", ring(44, -11, 556, 686, 0.705))
    put("Q", g["O"], s("M314 185L543 -93", d))
    put(
        "U",
        s(
            f"M{68 + v / 2} 675V233Q{68 + v / 2} {-11 + v / 2} 300 {-11 + v / 2}Q{532 - v / 2} {-11 + v / 2} {532 - v / 2} 233V675",
            v,
        ),
    )
    put(
        "C",
        s(
            f"M511 {564 - w * 0.2}Q447 {686 - w / 2} 328 {686 - w / 2}C186 {686 - w / 2} {61 + w / 2} 546 {61 + w / 2} 333S196 {-11 + w / 2} 330 {-11 + w / 2}Q458 {-11 + w / 2} 523 {118 + w * 0.16}",
            v,
        ),
    )
    put(
        "G",
        s(
            f"M501 {560 - w * 0.13}Q432 {686 - v / 2} 320 {686 - v / 2}C173 {686 - v / 2} {48 + v / 2} 538 {48 + v / 2} 331C{48 + v / 2} 126 179 {-11 + v / 2} 327 {-11 + v / 2}Q446 {-11 + v / 2} {537 - v / 2} {77 + w * 0.25}V306H302",
            v - 3,
        ),
    )
    put(
        "D",
        stem(118),
        s(
            f"M118 {675 - w / 2}H257C431 {675 - w / 2} {547 - v / 2} 527 {547 - v / 2} 339Q{547 - v / 2} {w / 2} 247 {w / 2}H118",
            w,
        ),
    )
    put(
        "B",
        stem(122),
        s(
            f"M122 {675 - w / 2}H309Q{513 - w / 2} {675 - w / 2} {513 - w / 2} 503Q{513 - w / 2} 354 291 354H122"
        ),
        s(f"M273 354Q{551 - w / 2} 354 {551 - w / 2} 190Q{551 - w / 2} {w / 2} 314 {w / 2}H122"),
    )
    put(
        "P",
        stem(125),
        s(
            f"M125 {675 - w / 2}H311Q{552 - w / 2} {675 - w / 2} {552 - w / 2} 468Q{552 - w / 2} 259 304 259H125"
        ),
    )
    put("R", g["P"], oblique("M306 276L525 -29", v))
    put("K", stem(117), oblique("M121 214L537 707", w), oblique("M279 405L534 -34", v))
    put(
        "N",
        stem(112),
        stem(488),
        clip(s(f"M{88 + spread} 710L{512 - spread} -35", w - 3), box(112 - v / 2, 0, 488 + v / 2, 675)),
    )
    put(
        "M",
        box(55, 0, 55 + mw, 675),
        box(545 - mw, 0, 545, 675),
        clip(s(f"M{71 + spread} 698L294 247H306L{529 - spread} 698", mw - 3), box(55, 0, 545, 675)),
    )
    put("V", oblique(f"M{51 + spread} 703L285 4H315L{549 - spread} 703", w + 2))
    put("W", oblique(f"M{51 + spread} 705L156 15H179L290 444H310L421 15H444L{549 - spread} 705", mw))
    put("X", oblique("M66 709L531 -33", v), oblique("M531 709L68 -33", d))
    put("Y", stem(300, 0, 270), oblique("M56 701L295 272H305L544 701", w))
    put(
        "Z",
        path(f"M78 675H521V{675 - h}L{170 + spread * 2} {h}H534V0H66V{h}L{418 - spread * 2} {675 - h}H78Z"),
    )
    put(
        "S",
        s(
            f"M491 {560 - w * 0.21}Q420 {686 - w / 2} 293 {686 - w / 2}C175 {686 - w / 2} {74 + w / 2} 581 {74 + w / 2} 500C{74 + w / 2} 295 {530 - w / 2} 385 {530 - w / 2} 174C{530 - w / 2} 86 422 {-11 + w / 2} 290 {-11 + w / 2}Q148 {-11 + w / 2} 63 {124 + w * 0.1}"
        ),
    )

    # Figures. A pinched lozenge on zero keeps the two counters apart.
    put(
        "0",
        ring(54, -11, 546, 686, 0.73),
        path("M224 240Q221 410 376 439Q379 269 224 240Z")
        if bold
        else path("M232 248Q229 393 368 430Q371 285 232 248Z"),
    )
    put(
        "1",
        box(96, 0, 534, h),
        stem(332, 0, 675),
        path(f"M89 {527 - w * 0.11}L{332 - v / 2} 675H332V{593 - spread}L{129 + spread} {455 - spread}Z"),
    )
    put(
        "2",
        clip(
            s(
                f"M86 {529 - w * 0.17}Q154 {686 - w / 2} 297 {686 - w / 2}C416 {686 - w / 2} {523 - w / 2} 590 {523 - w / 2} 492C{523 - w / 2} 366 362 274 100 {h * 0.68}V{h * 0.5}H543",
                w,
            ),
            box(34, 0, 566, 700),
        ),
    )
    put(
        "3",
        s(
            f"M92 {568 - w * 0.18}Q176 {686 - w / 2} 292 {686 - w / 2}Q{511 - w / 2} {686 - w / 2} {511 - w / 2} 503Q{511 - w / 2} 353 260 353H206"
        ),
        s(
            f"M262 353C409 353 {537 - w / 2} 300 {537 - w / 2} 188C{537 - w / 2} 82 413 {-11 + w / 2} 288 {-11 + w / 2}Q152 {-11 + w / 2} 69 {109 + w * 0.09}"
        ),
    )
    put("4", stem(412, 0, 474), oblique("M344 705L92 243V200H570", w))
    put(
        "5",
        s(
            f"M509 {675 - w / 2}H{117 + w / 2}L{97 + w / 2} 364Q216 398 303 398C431 398 {536 - w / 2} 322 {536 - w / 2} 196C{536 - w / 2} 91 411 {-11 + w / 2} 286 {-11 + w / 2}Q149 {-11 + w / 2} 76 {105 + w * 0.14}"
        ),
    )
    put(
        "6",
        ring(70, -11, 541, 409, 0.585),
        s(f"M{70 + v / 2} 191C{70 + v / 2} 537 256 {686 - w / 2} 474 {686 - w / 2}", v - 4),
    )
    put("7", s(f"M54 {675 - w / 2}H{534 - w / 2}V{659 - w / 2}Q{251 + w * 0.25} 326 215 0", v - 4))
    put("8", ring(62, -11, 538, 375, 0.585), ring(83, 306, 517, 686, 0.575))
    put("9", mirror(flip(g["6"], 675)))
    put(" ", path(""))
    put(".", dot(300, 64, dotr + 3))
    put(",", s("M334 88Q331 -49 214 -141", d), dot(326, 61, dotr + 5))
    put(":", g["."], g["."].transform(1, 0, 0, 1, 0, 382))
    put(";", g[","], g["."].transform(1, 0, 0, 1, 0, 382))
    put("!", g["."], path(f"M{300 - v * 0.57} 675H{300 + v * 0.57}L{300 + v * 0.36} 216H{300 - v * 0.36}Z"))
    put(
        "?",
        g["."],
        s(
            f"M104 {541 - w * 0.14}Q165 {686 - w / 2} 305 {686 - w / 2}C415 {686 - w / 2} {504 - w / 2} 582 {504 - w / 2} 495C{504 - w / 2} 350 300 351 300 239V212"
        ),
    )
    put("'", box(300 - v / 2, 447, 300 + v / 2, 702))
    put('"', *(g["'"].transform(1, 0, 0, 1, dx, 0) for dx in (-108, 108)))
    put(chr(96), s("M191 749L376 561", w))
    put("|", box(300 - d / 2, -154, 300 + d / 2, 765))
    put("_", box(12, -160, 588, -160 + h))
    put("-", bar(134, 466, 286))
    put("−", bar(61, 539, 301))
    put("+", g["−"], box(300 - h / 2, 62, 300 + h / 2, 540))
    put("=", bar(62, 538, 189), bar(62, 538, 414))
    put("<", s("M522 536L132 315V289L522 68", d))
    put(">", mirror(g["<"]))
    put("^", s("M80 354L300 654L520 354", d))
    put("/", s("M84 -111L519 759", d))
    put(chr(92), mirror(g["/"]))
    put("(", s(f"M445 769C{147 + w / 2} 577 {147 + w / 2} 45 445 -145", w))
    put(")", mirror(g["("]))
    put("[", s(f"M466 {754 - w / 2}H223V{-150 + w / 2}H466", w))
    put("]", mirror(g["["]))
    put(
        "{",
        s(
            f"M506 {754 - w / 2}H461Q311 {754 - w / 2} 311 559V453Q311 302 110 302Q311 302 311 150V28Q311 {-150 + w / 2} 470 {-150 + w / 2}H506",
            d,
        ),
    )
    put("}", mirror(g["{"]))
    put("~", s("M72 235C207 498 392 105 528 365", w))
    put("*", *(s(dsc, d - 4) for dsc in ("M300 215V683", "M94 327L506 571", "M94 571L506 327")))
    put("#", *(s(dsc, d - 8) for dsc in ("M201 678L114 -5", "M476 678L389 -5", "M62 465H560", "M29 212H528")))
    put(
        "%",
        s("M74 -5L528 681", d - 10),
        *(
            cut(
                oval(x - 128, y - 152, x + 128, y + 152, 0.62),
                oval(x - 128 + d - 10, y - 152 + d - 10, x + 128 - d + 10, y + 152 - d + 10, 0.6),
            )
            for x, y in ((164, 536), (436, 139))
        ),
    )
    put("$", g["S"].transform(0.94, 0, 0, 0.91, 18, 30), box(300 - mw * 0.4, -68, 300 + mw * 0.4, 744))
    put(
        "&",
        s(
            f"M548 0C292 254 {132 + w / 2} 422 {132 + w / 2} 521Q{132 + w / 2} {686 - w / 2} 293 {686 - w / 2}Q{463 - w / 2} {686 - w / 2} {463 - w / 2} 527C{463 - w / 2} 379 {53 + w / 2} 325 {53 + w / 2} 157Q{53 + w / 2} {-11 + w / 2} 250 {-11 + w / 2}Q475 {-11 + w / 2} 526 317",
            w - 6,
        ),
    )
    put(
        "@",
        s(
            "M395 449V203Q395 109 464 133C575 171 579 657 320 657C131 657 55 508 55 260C55 23 146 -72 312 -72Q412 -72 472 -17",
            mw - 7,
        ),
        s("M395 368Q368 435 304 435Q202 435 202 275Q202 133 286 133Q358 133 395 230", mw - 9),
    )
    if italic:
        # Cursive forms, including a true one-storey a, a descending f and a tailed i.
        put("a", mirror(bowl), stem(600 - x, 0, 525))
        put("f", g["f"], s("M244 30Q244 -190 66 -163", v))
        put(
            "i",
            dot(293, 695, dotr),
            box(129, 525 - h, 297, 525),
            s(f"M293 525V111Q293 {-5 + w / 2} 400 {-5 + w / 2}Q457 {-5 + w / 2} 506 108", v),
        )
        put("ı", clip(g["i"], box(0, -20, 600, 550)))
        put("l", s(f"M272 750V153Q272 {v / 2} 389 {v / 2}Q464 {v / 2} 514 110", v))
        put(
            "r",
            stem(159, 0, 525),
            s(f"M159 245Q251 {536 - w / 2} 446 {536 - w / 2}Q485 {536 - w / 2} 517 473"),
        )
        g = {c: slant(p) if c not in " |_-−=+" else p for c, p in g.items()}
    return g
