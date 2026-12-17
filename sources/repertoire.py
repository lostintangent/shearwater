"""Accent placement, punctuation, review signs and terminal geometry."""

import unicodedata as ud
from ink import box, clip, cut, dot, flip, mirror, oval, path, stroke, union


def expand(g, bold, italic):
    w = 102 if bold else 70

    def s(d, width=w):
        return stroke(d, width)

    def put(c, *parts):
        g[c] = union(*parts)

    def move(p, x, y):
        return p.transform(1, 0, 0, 1, x, y)

    def fit(c, x0, x1, y0, y1):
        a, b, r, t = g[c].bounds
        sx, sy = (x1 - x0) / (r - a), (y1 - y0) / (t - b)
        return g[c].transform(sx, 0, 0, sy, x0 - sx * a, y0 - sy * b)

    put(" ", g[" "])
    put("␣", s("M118 165V46H482V165", 55))
    put("·", move(g["."], 0, 234))
    put("•", dot(300, 300, 143))
    put("…", *(dot(x, 58, 61 if bold else 52) for x in (102, 300, 498)))
    put("‘", flip(mirror(g[","]), 570))
    put("’", move(g[","], 0, 635))
    for c, one in [("“", "‘"), ("”", "’")]:
        put(c, *(move(g[one], x, 0) for x in (-98, 98)))
    put("‚", g[","])
    put("„", move(g["”"], 0, -635))
    put("‹", s("M391 486L191 273L391 60", w))
    put("›", mirror(g["‹"]))
    put("«", move(g["‹"], -110, 0), move(g["‹"], 131, 0))
    put("»", mirror(g["«"]))
    put("–", box(46, 286 - w / 2, 554, 286 + w / 2))
    put("—", box(0, 286 - w / 2, 600, 286 + w / 2))
    put("‐", g["-"])
    put("‑", g["-"])
    put("¡", flip(g["!"], 525))
    put("¿", mirror(flip(g["?"], 525)))
    put("÷", g["−"], dot(300, 83, 56), dot(300, 519, 56))
    put("×", s("M111 490L489 112M111 112L489 490"))
    put("±", move(g["+"], 0, 76), box(61, 0, 539, w))
    put("≠", g["="], s("M143 0L458 603", w - 12))
    put("≤", fit("<", 60, 539, 159, 628), box(60, -5, 539, w - 5))
    put("≥", mirror(g["≤"]))
    put("≈", move(g["~"], 0, 116), move(g["~"], 0, -116))
    put("∞", s("M300 300C188 511 59 495 59 300S188 89 300 300S541 511 541 300S412 89 300 300Z", w - 12))
    put("°", cut(oval(142, 372, 458, 686), oval(142 + w - 9, 372 + w - 9, 458 - w + 9, 686 - w + 9)))
    put("º", fit("o", 119, 481, 302, 685), box(121, 180, 479, 237))
    put("ª", fit("a", 119, 481, 302, 685), box(121, 180, 479, 237))
    for c, n in [("¹", "1"), ("²", "2"), ("³", "3")]:
        put(c, fit(n, 130, 470, 239, 692))
    put("¬", box(50, 327, 536, 327 + w), box(536 - w, 160, 536, 327))
    put("¦", cut(g["|"], box(0, 224, 600, 358)))
    put(
        "¶",
        box(442, 0, 442 + w, 675),
        box(274, 0, 274 + w, 675),
        box(219, 321, 319, 675),
        box(304, 675 - w, 572, 675),
        oval(47, 321, 399, 675),
    )
    put("†", box(300 - w / 2, -88, 300 + w / 2, 693), box(52, 473 - w, 548, 473))
    put("‡", g["†"], box(52, 207 - w, 548, 207))
    put("§", fit("s", 105, 500, 147, 697), fit("s", 105, 500, -144, 406))
    put("©", cut(oval(11, 50, 589, 629), oval(61, 100, 539, 579)), fit("C", 164, 436, 178, 506))
    put("®", cut(oval(11, 50, 589, 629), oval(61, 100, 539, 579)), fit("R", 196, 427, 180, 506))
    put("™", fit("T", 16, 259, 374, 679), fit("M", 311, 589, 374, 679))
    put("€", fit("C", 104, 558, -11, 686), box(22, 211, 423, 211 + w - 12), box(22, 380, 423, 380 + w - 12))
    put("¢", g["c"], s("M319 642V-114", w - 15))
    put("£", s(f"M514 576C404 728 200 670 200 513V235Q200 96 63 {w / 2}H547"), box(57, 285, 427, 285 + w))
    put("¥", g["Y"], box(90, 150, 510, 150 + w - 14), box(90, 290, 510, 290 + w - 14))
    put(
        "¤",
        cut(oval(96, 94, 504, 502), oval(96 + w, 94 + w, 504 - w, 502 - w)),
        s("M62 552L180 434M538 552L420 434M62 44L180 162M538 44L420 162"),
    )
    put("µ", g["u"], box(84, -220, 84 + w, 225))
    for c, one, two in [("¼", "1", "4"), ("½", "1", "2"), ("¾", "3", "4")]:
        put(c, fit(one, 31, 264, 341, 677), fit(two, 335, 569, 0, 337), s("M77 -32L523 710", w - 12))
    for c, l, r in [("æ", "a", "e"), ("Æ", "A", "E"), ("œ", "o", "e"), ("Œ", "O", "E")]:
        top = 675 if c.isupper() else 530
        put(c, fit(l, 22, 331, -5, top), fit(r, 276, 578, -5, top))
    for c, base in [("Ø", "O"), ("ø", "o"), ("Ł", "L"), ("ł", "l"), ("Đ", "D"), ("Ð", "D")]:
        put(
            c,
            g[base],
            s(
                "M57 -9L543 704"
                if c == "Ø"
                else "M65 -23L535 550"
                if c == "ø"
                else "M22 332H330"
                if c in "ĐÐ"
                else "M32 282L452 478",
                w - 12,
            ),
        )
    put(
        "ß",
        s(
            "M111 0V524Q111 720 289 720Q452 720 452 571Q452 451 318 391C446 347 522 289 522 186Q522 5 292 44",
            w,
        ),
    )
    put("Þ", fit("P", 80, 547, -10, 532), box(80, 91, 80 + w, 699))
    put("þ", g["p"], box(79, 433, 79 + w, 750))
    put("ð", g["o"], s("M179 733Q487 609 500 245M155 589L398 760", w - 13))
    put("ƒ", fit("f", 32, 570, -173, 741))
    put("ĳ", fit("i", 35, 270, 0, 750), fit("j", 279, 549, -225, 750))
    put("Ĳ", fit("I", 35, 249, 0, 675), fit("J", 269, 560, -10, 675))
    put("đ", g["d"], box(249, 577, 594, 577 + w - 13))
    put("ŧ", g["t"], box(65, 236, 442, 236 + w - 14))
    put("Ŧ", g["T"], box(86, 316, 514, 316 + w - 14))
    put("ħ", g["h"], box(12, 579, 318, 579 + w - 13))
    put("Ħ", g["H"], box(20, 495, 580, 495 + w - 14))
    put("Ŋ", g["N"], fit("j", 288, 540, -220, 120))
    put("ŋ", g["n"], fit("j", 286, 533, -219, 121))
    put("ſ", fit("f", 59, 514, 0, 741))
    put("ĸ", clip(g["k"], box(0, 0, 600, 525)))
    put("Ŀ", g["L"], dot(419, 328, 61))
    put("ŀ", g["l"], dot(482, 364, 60))
    put("ŉ", fit("n", 144, 566, 0, 537), fit("’", 32, 142, 449, 752))

    # Anchors sit above x / cap and below the baseline. For decomposed input
    # the shaper can use the precomposed form or the same anchors via GPOS.
    a = 78 if bold else 62
    accents = {
        "\u0301": path(f"M199 0L321 155H{416 + bold * 21}L{284 + bold * 18} 0Z"),
        "\u0302": path("M100 0L243 151H357L500 0H394L300 88L206 0Z"),
        "\u0303": s("M125 37C200 199 384 -52 475 106", a),
        "\u0308": union(dot(188, 72, a - 6), dot(412, 72, a - 6)),
        "\u0307": dot(300, 72, a - 1),
        "\u0304": box(125, 27, 475, 27 + a),
        "\u030a": cut(oval(203, -2, 397, 186), oval(251, 46, 349, 138)),
        "\u0306": s("M143 137Q300 -67 457 137", a),
        "\u0327": s("M308 26L255 -61Q394 -44 382 -130Q371 -213 184 -174", a - 11),
        "\u0328": s("M406 23Q203 -182 445 -158", a - 5),
    }
    accents["\u0300"] = mirror(accents["\u0301"])
    accents["\u030c"] = flip(accents["\u0302"], 151)
    accents["\u030b"] = union(*(move(accents["\u0301"], dx, 0) for dx in (-109, 104)))
    for sym, m in [
        ("´", "\u0301"),
        ("¨", "\u0308"),
        ("¯", "\u0304"),
        ("¸", "\u0327"),
        ("ˆ", "\u0302"),
        ("˜", "\u0303"),
        ("˚", "\u030a"),
        ("ˇ", "\u030c"),
    ]:
        put(sym, move(accents[m], 0, 0 if m == "\u0327" else 592))
    for code in range(0xC0, 0x180):
        c = chr(code)
        parts = ud.normalize("NFD", c)
        if len(parts) != 2 or parts[1] not in accents or parts[0] not in g:
            continue
        base, m = parts
        ink = g["ı" if base == "i" else base]
        below = m in "\u0327\u0328"
        y = 0 if below else (733 if base.isupper() else 589)
        mark = accents[m]
        if base.isupper() and not below:
            mark = mark.transform(1, 0, 0, 0.84, 0, 0)
        if base in "dlt" and m == "\u030c":
            mark = path("M493 526L519 756H590L558 526Z")
            y = 0
        if base in "lj" and m == "\u0301":
            y = 745
            mark = mark.transform(0.91, 0, 0, 0.85, 0, 0)
        dx = 52 if italic and not below and y else 0
        put(c, ink, move(mark, dx, y))
    for m, p in accents.items():
        put(m, move(p, -600, 0 if m in "\u0327\u0328" else 589))
    # Diagram glyphs: Thrush samples the vertical stroke and draws geometry.
    # These simple paths also serve plain text outside the emulator.
    for c, dirs in {
        "─": "lr",
        "│": "ud",
        "┌": "rd",
        "┐": "ld",
        "└": "ru",
        "┘": "lu",
        "├": "urd",
        "┤": "uld",
        "┬": "lrd",
        "┴": "lru",
        "┼": "lrud",
        "━": "lr",
        "┃": "ud",
        "┏": "rd",
        "┓": "ld",
        "┗": "ru",
        "┛": "lu",
        "┣": "urd",
        "┫": "uld",
        "┳": "lrd",
        "┻": "lru",
        "╋": "lrud",
    }.items():
        n = 61 if "HEAVY" in ud.name(c) else 35
        parts = []
        if "l" in dirs or "r" in dirs:
            parts.append(
                box(0 if "l" in dirs else 300 - n, 330 - n, 600 if "r" in dirs else 300 + n, 330 + n)
            )
        if "u" in dirs or "d" in dirs:
            parts.append(
                box(300 - n, -240 if "d" in dirs else 330 - n, 300 + n, 900 if "u" in dirs else 330 + n)
            )
        put(c, *parts)
    for i, c in enumerate("▁▂▃▄▅▆▇█", 1):
        put(c, box(0, -240, 600, -240 + 1140 * i / 8))
    for i, c in enumerate("▏▎▍▌▋▊▉", 1):
        put(c, box(0, -240, 75 * i, 900))
    put("▀", box(0, 330, 600, 900))
    put("▐", box(300, -240, 600, 900))
    put("→", s("M32 300H508M303 521L522 300L303 79"))
    put("←", mirror(g["→"]))
    put("↑", s("M300 -47V640M69 402L300 635L531 402"))
    put("↓", flip(g["↑"], 600))
    put("✓", s("M61 283L222 94L533 589"))
    put("✗", fit("×", 81, 519, 75, 523))
    put("●", oval(69, 70, 531, 532))
    put("○", cut(g["●"], oval(69 + w, 70 + w, 531 - w, 532 - w)))
    put("◉", g["○"], dot(300, 301, 84))
    put("▸", path("M155 510V82L515 296Z"))
    put("▾", path("M75 443H525L300 103Z"))
    put("▴", flip(g["▾"], 545))
    put("◂", mirror(g["▸"]))
    put("◆", path("M38 301L300 563L562 301L300 39Z"))
    put("■", box(86, 87, 514, 515))
    put("□", cut(g["■"], box(86 + w, 87 + w, 514 - w, 515 - w)))
    put("⊤", fit("T", 46, 554, 29, 594))
    put("⌃", s("M92 376L300 605L508 376"))
    put(
        "⌘",
        s(
            "M178 425H422C554 425 554 610 422 610Q330 610 330 511V95Q330 0 426 0C555 0 555 182 426 182H172C45 182 45 0 172 0Q266 0 266 95V511Q266 610 172 610C45 610 45 425 178 425Z",
            49,
        ),
    )
    put(
        "⑂",
        s("M300 22V299L137 421V603M300 299L463 421V603", 62),
        dot(137, 610, 67),
        dot(463, 610, 67),
        dot(300, 30, 67),
    )
    put("↵", s("M539 595V243H86M244 427L76 242L244 61"))
    return g
