"""Speaker drawings use the same origin, skeleton and metrics as Text.

The original sets vary construction and stroke endings. See distinct.py for
the stronger versions.
Draw them before building accented letters so a voice travels through accents.
"""

from ink import box, cut, dot, oval, path, stroke, union

VOICES = {
    "ss04": "Tide",
    "ss05": "Keel",
    "ss06": "Quill",
    "ss08": "Tide Distinct",
    "ss09": "Keel Distinct",
    "ss10": "Quill Distinct",
}


def voice_draw(g, voice, bold, italic):
    v, h, w = (122, 106, 112) if bold else (81, 72, 76)

    def put(c, *parts):
        p = union(*parts)
        if italic:
            p = p.transform(1, 0, 0.145, 1, -44, 0)
        g[c] = p

    def stem(x, top=525, bottom=0):
        return box(x - v / 2, bottom, x + v / 2, top)

    def track(d, weight=w):
        return stroke(d, weight)

    def ring(l, b, r, t, k):
        return cut(oval(l, b, r, t, k), oval(l + v, b + h, r - v, t - h, k - 0.015))

    def corner(l, b, r, t, k):
        return path(
            f"M{l + k} {t}H{r - k}Q{r} {t} {r} {t - k}V{b + k}Q{r} {b} {r - k} {b}"
            f"H{l + k}Q{l} {b} {l} {b + k}V{t - k}Q{l} {t} {l + k} {t}Z"
        )

    def square(l, b, r, t, k):
        return cut(
            corner(l, b, r, t, k), corner(l + v, b + h, r - v, t - h, k - h * 0.68)
        )

    if voice in ("Tide", "Keel"):
        round_body = voice == "Tide"
        outside = ring if round_body else square
        radius = 0.551 if round_body else 166
        bowl = outside(61, -9, 539, 534, radius)
        put("o", bowl)
        put("O", outside(46, -10, 554, 685, 0.56 if round_body else 184))
        put(
            "Q",
            outside(46, -10, 554, 685, 0.56 if round_body else 184),
            track("M318 175L538 -81"),
        )
        # One-storey a for Tide. Keel gets a folded top and a flat floor.
        if round_body:
            put("a", bowl, stem(539 - v / 2))
        else:
            x = 520 - v / 2
            put(
                "a",
                track(
                    f"M99 {525 - h / 2}H{x - 106}Q{x} {525 - h / 2} {x} {416 - h / 2}V0",
                    w,
                ),
                track(
                    f"M{x} 286H202Q{65 + w / 2} 286 {65 + w / 2} 167V118Q{65 + w / 2} {-6 + w / 2} 199 {-6 + w / 2}H{x - 94}Q{x} {-6 + w / 2} {x} 149",
                    w,
                ),
            )
        put("b", bowl, stem(61 + v / 2, 750))
        put("d", bowl, stem(539 - v / 2, 750))
        put("p", bowl, stem(61 + v / 2, 525, -220))
        put("q", bowl, stem(539 - v / 2, 525, -220))
        x = 539 - v / 2
        if round_body:
            put(
                "g", bowl, track(f"M{x} 525V-4C{x} -186 247 {-255 + w / 2} 101 -110", v)
            )
            # Tilted crossbar in an open, nearly circular bowl.
            put(
                "e",
                track(
                    f"M484 {90 + w * 0.2}Q418 {-9 + w / 2} 302 {-9 + w / 2}"
                    f"C18 {-9 + w / 2} -2 {534 - w / 2} 291 {534 - w / 2}"
                    f"Q{514 - w / 2} {534 - w / 2} {535 - w / 2} 316L123 226"
                ),
            )
            put(
                "c",
                track(
                    f"M501 {425 - w * 0.21}Q427 {534 - w / 2} 321 {534 - w / 2}C32 {534 - w / 2} 32 {-9 + w / 2} 321 {-9 + w / 2}Q427 {-9 + w / 2} 501 {100 + w * 0.21}"
                ),
            )
        else:
            put(
                "g",
                bowl,
                track(f"M{x} 525V-60Q{x} {-222 + h / 2} 343 {-222 + h / 2}H107", v),
            )
            put(
                "e",
                cut(bowl, union(box(280, 44, 558, 276), box(190, -20, 558, 77))),
                box(186, -9, 490, -9 + h),
                box(110, 272 - h / 2, 539, 272 + h / 2),
            )
            put(
                "c",
                cut(bowl, box(310, 39, 565, 486)),
                box(292, -9, 503, -9 + h),
                box(292, 534 - h, 503, 534),
            )
            put(
                "C",
                cut(outside(54, -10, 546, 685, 184), box(315, 50, 561, 616)),
                box(306, -10, 512, -10 + h),
                box(306, 685 - h, 512, 685),
            )

        # Shoulders and joins give each voice a rhythm across frequent words.
        def shoulder(x, span, weight=v):
            top = 534 - weight / 2
            if round_body:
                return track(
                    f"M{x} 280C{x} {top + 70} {x + span} {top + 70} {x + span} 280V0",
                    weight,
                )
            return track(
                f"M{x} 358Q{x} {top} {x + 136} {top}H{x + span - 129}"
                f"Q{x + span} {top} {x + span} {top - 131}V0",
                weight,
            )

        x = 76 + v / 2
        n = union(stem(x), shoulder(x, 600 - 2 * x))
        put("n", n)
        put("h", n, stem(x, 750))
        put("u", n.transform(-1, 0, 0, -1, 600, 525))
        put("m", stem(-19), shoulder(-19, 319, w), shoulder(300, 319, w))
        if round_body:
            put("r", stem(215), track(f"M215 266Q215 {534 - w / 2} 474 {534 - w / 2}"))
            put(
                "t",
                track(
                    f"M251 659V164Q251 {-10 + v / 2} 353 {-10 + v / 2}Q432 {-10 + v / 2} 462 113",
                    v,
                ),
                box(124, 525 - h, 463, 525),
            )
            put(
                "l",
                track(
                    f"M258 750V125Q258 {-8 + v / 2} 335 {-8 + v / 2}Q399 {-8 + v / 2} 421 83",
                    v,
                ),
            )
            put(
                "i",
                stem(300),
                oval(238, 631, 362, 755) if not bold else oval(229, 623, 371, 765),
            )
            put(
                "y",
                track(
                    f"M106 525V211C106 {-22 + w / 2} 494 {-22 + w / 2} 494 211V525", w
                ),
                track(f"M494 251C494 -99 389 {-224 + w / 2} 112 {-224 + w / 2}", w),
            )
        else:
            put(
                "r",
                stem(208),
                track(f"M208 342Q208 {525 - w / 2} 341 {525 - w / 2}H481"),
            )
            put("i", stem(300), box(300 - v * 0.65, 638, 300 + v * 0.65, 752))
            put(
                "j",
                track(f"M321 525V-117Q321 {-224 + v / 2} 248 {-224 + v / 2}H169", v),
                box(321 - v * 0.65, 638, 321 + v * 0.65, 752),
            )
            put("l", stem(260, 750), box(260, 0, 415, h))
            put("t", stem(251, 680), box(251, 0, 463, h), box(128, 525 - h, 463, 525))
            put(
                "f",
                track(f"M251 0V635Q251 {750 - w / 2} 353 {750 - w / 2}H461", v),
                box(135, 525 - h, 447, 525),
            )
            put(
                "s",
                track(
                    f"M496 {525 - w / 2}H215Q{83 + w / 2} {525 - w / 2} {83 + w / 2} 387"
                    f"Q{83 + w / 2} 289 222 281L386 248Q{517 - w / 2} 235 {517 - w / 2} 143"
                    f"Q{517 - w / 2} {w / 2} 389 {w / 2}H89"
                ),
            )
        return

    # Quill has short flared entries and feet, with more contrast at joins.
    assert voice == "Quill"

    def foot(x):
        s = 108 if bold else 96
        return path(
            f"M{x - s} 0H{x + s}V29Q{x + v / 2} 32 {x + v / 2} 86H{x - v / 2}Q{x - v / 2} 32 {x - s} 29Z"
        )

    def entry(x, top):
        return path(
            f"M{x - v / 2 - 59} {top - 24}L{x + v / 2} {top}V{top - 105}H{x - v / 2}"
            f"Q{x - v / 2} {top - 55} {x - v / 2 - 59} {top - 58}Z"
        )

    def shoulder(x, span):
        y = x + span - v / 2
        mid = x + span * 0.53
        return union(
            path(
                f"M{x} 337Q{x + 62} 534 {mid} 534Q{y + v / 2} 534 {y + v / 2} 309V0"
                f"H{y - v / 2}V315Q{y - v / 2} {534 - h * 0.84} {mid - 15} {534 - h * 0.84}"
                f"Q{x + 75} {534 - h * 0.84} {x} 254Z"
            ),
            foot(y),
        )

    x = 117
    n = union(stem(x), foot(x), entry(x, 525), shoulder(x, 405))
    put("n", n)
    put("h", stem(x, 750), foot(x), entry(x, 750), shoulder(x, 405))
    put(
        "m",
        stem(-13),
        foot(-13),
        entry(-13, 525),
        shoulder(-13, 312 + v / 2),
        shoulder(299, 312 + v / 2),
    )
    put("u", n.transform(-1, 0, 0, -1, 600, 525))
    put("ı", stem(300), foot(300), entry(300, 525))
    put(
        "i",
        stem(300),
        foot(300),
        entry(300, 525),
        path("M300 763L368 694L300 625L232 694Z"),
    )
    put("l", stem(300, 750), foot(300), entry(300, 750))
    put(
        "r",
        stem(205),
        foot(205),
        entry(205, 525),
        track(f"M205 302Q306 {586 - h} 445 {500 - h * 0.53}", h * 0.83),
        dot(431, 463, 63 if bold else 51),
    )
    put(
        "t",
        track(
            f"M257 621V146Q257 {-8 + w / 2} 365 {-8 + w / 2}Q414 {-8 + w / 2} 463 105",
            v,
        ),
        path(
            f"M118 {526 - h * 0.72}V516Q207 546 269 668H{257 + v / 2}V525H459V{526 - h * 0.72}Z"
        ),
    )
    put(
        "f",
        stem(264, 525),
        foot(264),
        box(128, 525 - h * 0.78, 450, 525),
        track(f"M264 505Q264 {752 - w / 2} 418 {752 - w / 2}", w),
        dot(415, 694, 60 if bold else 49),
    )
    put(
        "o",
        cut(
            oval(53, -9, 547, 534, 0.572),
            oval(53 + v + 3, -9 + h * 0.74, 547 - v - 3, 534 - h * 0.74, 0.535),
        ),
    )
    put(
        "O",
        cut(
            oval(44, -9, 556, 684, 0.585),
            oval(44 + v + 4, -9 + h * 0.75, 556 - v - 4, 684 - h * 0.75, 0.536),
        ),
    )
    put(
        "e",
        track(
            f"M506 107Q425 {-8 + h / 2} 305 {-8 + h / 2}C91 {-8 + h / 2} 32 {534 - h / 2} 292 {534 - h / 2}"
            f"Q461 {534 - h / 2} 490 296H123",
            h * 0.84,
        ),
        path("M284 534C-14 534 -28 -9 305 -9C139 4 104 446 284 534Z"),
    )
    # Two closed bowls and a small ear. The lower counter sinks below baseline.
    put(
        "g",
        ring(99, 172, 486, 534, 0.57),
        ring(69, -227, 524, 80, 0.6),
        track("M209 215Q52 82 221 53", h * 0.82),
        track("M399 462Q473 538 543 488", h * 0.82),
    )
    for c, xs in (("I", (300,)), ("H", (112, 488)), ("T", (300,))):
        bars = [stem(x, 675) for x in xs] + [foot(x) for x in xs]
        if c == "T":
            bars.extend(
                [
                    box(42, 675 - h * 0.77, 558, 675),
                    path("M42 675V530H74L127 675Z M558 675V530H526L473 675Z"),
                ]
            )
        else:
            bars.extend(foot(x).transform(1, 0, 0, -1, 0, 675) for x in xs)
        if c == "H":
            bars.append(box(112, 345 - h * 0.4, 488, 345 + h * 0.4))
        put(c, *bars)
