"""Symbols remain Unicode. No substitutions for punctuation or code."""

from math import cos, pi, sin

import pathops as sk
from ink import box, clip, cut, dot, mirror, oval, path, stroke, union


def signs(bold=False):
    # Keep shortcuts, UI symbols and terminal geometry upright in Italic.
    # Increase pen weight in Bold within the same 600-unit cell.
    g = {}

    def line(d, w=56):
        return stroke(d, w + (12 if bold else 0), sk.LineCap.ROUND_CAP)

    def put(c, *parts):
        g[c] = union(*(path(p) if isinstance(p, str) else p for p in parts))

    def turn(p, a):
        c, s = cos(a), sin(a)
        return p.transform(
            c, s, -s, c, 300 - 300 * c + 300 * s, 300 - 300 * c - 300 * s
        )

    def ray(x=300, y=300, r=265):
        return path(
            f"M{x - 13} {y}Q{x - 13} {y + r - 14} {x - 53} {y + r - 40}Q{x + 14} {y + r + 22} {x + 46} {y + r - 12}L{x + 15} {y}Z"
        )

    # Faces for keyboard captions share an open, rounded stroke.
    put("⇧", line("M158 48H442V290H563L300 574L37 290H158Z", 50))
    put("⌥", line("M52 506H168L396 89H548M347 506H548", 62))
    put(
        "⌫",
        line("M30 300L180 524H558V76H180Z", 47),
        line("M272 387L444 213M273 213L444 387", 49),
    )
    put("⌦", mirror(g["⌫"]))
    put("⏎", line("M536 520V233H58M234 410L58 233L234 56", 59))
    put(
        "⎋",
        line(
            "M318 542C623 535 620 65 306 58C70 51 -15 328 132 472M310 292L59 553H225M59 553V372",
            51,
        ),
    )
    put("⇥", line("M49 300H393M236 470L402 300L236 130M537 527V73", 57))
    put("⇪", line("M161 167H439V333H558L300 590L42 333H161ZM161 38H439", 48))
    put("↗", line("M81 81L515 515H188M515 515V188", 63))
    put("↳", line("M90 550V254Q90 194 152 194H521M378 342L530 194L378 46"))
    put(
        "↺",
        line(
            "M84 342Q136 543 332 532C637 511 586 41 284 63Q170 60 94 173M69 515V323H259"
        ),
    )
    put("⎿", line("M105 571V81H535", 59))
    put("❯", "M86 622L233 607L518 301L235 -22L82 -23L340 295Z")
    put("▶", "M107 24V580L558 300Z")
    put("⏺", oval(57, 57, 543, 543))
    put(
        "✔",
        "M22 278L104 363L222 211C327 346 441 478 566 572L584 534C454 405 337 206 260 48L191 44Z",
    )
    put(
        "✘",
        "M55 474L144 542L304 373L475 554L539 500L369 304L563 89L471 36L292 234L109 29L47 103L227 303Z",
    )
    put(
        "⚠",
        line("M300 595L555 80H45Z", 44),
        "M264 354L300 398L336 354L318 236H282Z",
        dot(300, 162, 33),
    )
    put(
        "⚑",
        line("M98 20V591"),
        "M100 550C249 663 402 436 557 555L519 407L557 265C410 147 241 380 100 264Z",
    )
    put("✻", *(turn(ray(), 2 * pi * i / 6) for i in range(6)), dot(300, 300, 49))
    put(
        "✦",
        "M300 609C342 394 382 351 579 300C383 258 338 198 300 -9C258 193 217 257 21 300C220 349 258 392 300 609Z",
    )
    aster = g["✻"].transform(0.49, 0, 0, 0.49, 153, 310)
    put(
        "⁂",
        aster,
        aster.transform(1, 0, 0, 1, -151, -293),
        aster.transform(1, 0, 0, 1, 151, -293),
    )
    # A printer's fleuron. The two leaves roll into the same cut
    # that finishes the back of the bird on the cover.
    leaf = path(
        "M300 13C271 197 11 193 16 428C18 577 231 601 248 461C254 402 207 353 148 381C228 404 202 509 130 490C12 451 132 256 255 239C208 283 229 312 245 326Q290 294 300 201Z"
    )
    put(
        "❦",
        leaf,
        mirror(leaf),
        "M300 435Q218 544 300 655Q382 544 300 435Z",
        dot(300, 58, 28),
    )
    put("⌁", line("M33 267Q97 456 193 348L332 223L276 378L432 243Q521 169 568 346", 48))
    border = cut(box(56, 55, 544, 545), box(102, 101, 498, 499))
    put("◧", border, box(81, 94, 300, 514))
    put("◨", mirror(g["◧"]))
    put("▤", border, *(box(80, y, 530, y + 45) for y in [175, 279, 381]))
    put(
        "❐",
        cut(box(37, 15, 462, 441), box(88, 66, 411, 390)),
        line("M176 532H548V156", 47),
    )
    put(
        "✎",
        cut(
            path("M32 26L82 200L453 577L581 450L195 72Z"),
            path("M163 187L406 432L444 394L200 148Z"),
        ),
        line("M392 489L486 395", 43),
    )
    circle = oval(46, 46, 554, 554)
    rim = cut(circle, oval(96, 96, 504, 504))
    put("◐", rim, clip(circle, box(0, 0, 300, 600)))
    put("◷", rim, line("M300 451V300H454", 45))
    if bold:
        for c in "❯✔✘✻✦❦⁂✎◐◷◧◨▤❐":
            # Thicken filled shapes while keeping the eyes of small signs open.
            p = g[c]
            g[c] = union(
                p,
                p.transform(1, 0, 0, 1, -6, 0),
                p.transform(1, 0, 0, 1, 6, 0),
                p.transform(1, 0, 0, 1, 0, 6),
                p.transform(1, 0, 0, 1, 0, -6),
            )
    # Sharp miters on the Shift key and the return hooks can protrude past
    # the nominal pen width. Reserve at least 14 units beside each sign.
    for c, ink in g.items():
        left, _, right, _ = ink.controlPointBounds
        scale = min(1, 572 / (right - left))
        x = max(14 - left * scale, min(300 * (1 - scale), 586 - right * scale))
        if scale < 1 or x:
            g[c] = ink.transform(scale, 0, 0, 1, x, 0)
    # Cell edges must join identically to the existing straight box lines.
    g["╭"] = stroke("M300 -240V46Q300 330 582 330H600", 70)
    g["╮"] = mirror(g["╭"])
    g["╰"] = g["╭"].transform(1, 0, 0, -1, 0, 660)
    g["╯"] = mirror(g["╰"])
    put(
        "░",
        *(
            dot(75 + 150 * i, -97.5 + 285 * j, 47 if bold else 39)
            for i in range(4)
            for j in range(4)
        ),
    )
    # Unicode Braille dot order. Preserve the blank pattern at U+2800.
    positions = [
        (150, 725),
        (150, 462),
        (150, 199),
        (450, 725),
        (450, 462),
        (450, 199),
        (150, -64),
        (450, -64),
    ]
    for code in range(256):
        p = sk.Path()
        for i, (x, y) in enumerate(positions):
            if code & (1 << i):
                p.addPath(dot(x, y, 97 if bold else 85))
        g[chr(0x2800 + code)] = p
    return g
