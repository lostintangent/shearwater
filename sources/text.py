"""Text is a proportional companion to Mono. Advances are shared by all
four styles so emphasis does not disturb the surrounding line."""

import unicodedata as ud

from distinct import distinct
from ink import box, clip, dot, stroke, union
from letters import draw
from repertoire import expand
from voices import voice_draw

# Units per em, vertical zones and the origin of the accents match Mono.
# Figures deliberately keep Mono's 600 units, even inside a paragraph.
WIDTHS = dict(
    zip(
        "abcdefghijklmnopqrstuvwxyz",
        (
            556,
            586,
            544,
            586,
            568,
            374,
            580,
            586,
            266,
            290,
            560,
            300,
            870,
            586,
            582,
            586,
            586,
            404,
            530,
            398,
            586,
            558,
            802,
            562,
            560,
            546,
        ),
    )
)
WIDTHS.update(
    zip(
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        (
            636,
            606,
            606,
            636,
            554,
            536,
            634,
            648,
            364,
            524,
            598,
            528,
            804,
            656,
            648,
            584,
            648,
            608,
            580,
            570,
            636,
            622,
            864,
            596,
            596,
            568,
        ),
    )
)
for chars, width in (
    (" \u00a0", 296),
    (".,·‚:;", 268),
    ("!¡|¦", 296),
    ("'‘’", 260),
    ('"“”„', 438),
    ("()[]‹›", 402),
    ("{}", 474),
    ("?¿", 498),
    ("-‐‑", 414),
    ("—", 950),
    ("–", 548),
    ("•", 440),
    ("ı", 266),
    ("ł", 460),
    ("Ĳĳ", 586),
    ("Ł", 540),
    ("ø", 582),
    ("Ø", 648),
    ("æœ", 860),
    ("ÆŒ", 910),
    ("@", 826),
    ("%", 762),
    ("…", 762),
    ("†‡", 524),
    ("đ", 610),
    ("ŧ", 430),
    ("Ħ", 648),
    ("ĸ", 542),
    ("ťľ", 448),
    ("ß", 580),
    ("ŀ", 444),
):
    WIDTHS.update(dict.fromkeys(chars, width))


def advance(c):
    if ud.combining(c):
        return 0
    return WIDTHS.get(c, WIDTHS.get(ud.normalize("NFD", c)[0], 600))


def text_draw(bold, italic, voice=None):
    stronger = voice and voice.endswith(" Distinct")
    requested_italic = italic
    if stronger:
        voice = voice.split()[0]
        italic = False
    g = draw(bold, italic)
    v = 122 if bold else 81
    h = 106 if bold else 72
    w = 112 if bold else 76
    radius = 70 if bold else 57

    def put(c, *parts):
        p = union(*parts)
        if italic:
            p = p.transform(1, 0, 0.145, 1, -44, 0)
        g[c] = p

    def stem(x, top):
        return box(x - v / 2, 0, x + v / 2, top)

    # Remove the compensating slabs and long crossbars of the terminal cut.
    put("ı", stem(300, 525))
    put("i", stem(300, 525), dot(300, 695, radius))
    put(
        "j",
        stroke(f"M317 525V-67Q337 {-225 + v / 2} 184 {-225 + v / 2}", v),
        dot(317, 695, radius),
    )
    put("l", stroke(f"M265 750V147Q265 {-6 + v / 2} 397 {v / 2 + 1}", v))
    put("I", stem(300, 675), box(178, 0, 422, h), box(178, 675 - h, 422, 675))
    put(
        "f",
        stroke(f"M256 0V543Q256 {760 - v / 2} 452 {760 - v / 2}H458", v),
        box(133, 525 - h, 451, 525),
    )
    put(
        "r",
        stem(215, 525),
        stroke(f"M215 315Q272 {536 - w / 2} 454 {536 - w / 2}H477", w),
    )
    put(
        "t",
        stroke(
            f"M259 671V184Q259 {-8 + v / 2} 391 {-8 + v / 2}Q422 {-8 + v / 2} 450 {45 + v / 2}",
            v,
        ),
        box(126, 525 - h, 460, 525),
    )

    # Give m and w their natural spans. Keep the cross strokes light enough
    # to separate the two bays in heavy text.
    def arch(x):
        return stroke(
            f"M{x} 355Q{x + 74} {536 - w / 2} {x + 176} {536 - w / 2}"
            f"Q{x + 319} {536 - w / 2} {x + 319} 303V0",
            w,
        )

    put("m", stem(-19, 525), arch(-19), arch(300))
    for c, top, span in (("w", 525, 339), ("W", 675, 375)):
        put(
            c,
            clip(
                stroke(
                    f"M{300 - span} {top + 17}L119 9H135L292 {top - 121}"
                    f"H308L465 9H481L{300 + span} {top + 17}",
                    w - 4,
                ),
                box(-160, 0, 760, top),
            ),
        )
    put(
        "M",
        stem(12, 675),
        stem(588, 675),
        clip(stroke("M12 678L292 166H308L588 678", w - 5), box(12, 0, 588, 675)),
    )

    if voice:
        voice_draw(g, voice, bold, italic)
        if stronger:
            italic = requested_italic
            distinct(g, voice, bold, italic)

    # Construct accents from these outlines before applying sidebearings.
    g = expand(g, bold, italic)
    for c, p in g.items():
        width = advance(c)
        if not len(p) or not width:
            continue
        base = ud.normalize("NFD", c)[0]
        # A measured expansion for round caps and compound forms.
        scale = (
            1.43
            if c in "æœÆŒ"
            else 1.29
            if c in "@%"
            else 1.15
            if base in "OHQDNUG" or c == "Ø"
            else 1.09
            if base in "ACV"
            else 1
        )
        if c in "–—…":
            scale = (width - 60) / (p.bounds[2] - p.bounds[0])
        center = 300
        if c in ".,:;‚‘’“”„()[]{}‹›":
            center = (p.bounds[0] + p.bounds[2]) / 2
        # Only allow a small overhang in italics. In particular, prevent the
        # upper terminal of f touching the dot of a following i.
        allowance = 0 if c in "fj" or not italic else 9
        if stronger and c.isalpha():
            # Keep the new feet and exit strokes from joining across letters.
            allowance = -25 if voice == "Quill" else -20
        left, _, right, _ = p.controlPointBounds
        scale = min(scale, (width + 2 * allowance) / (right - left))
        x = width / 2 - center * scale
        x = max(-allowance - left * scale, min(x, width + allowance - right * scale))
        g[c] = p.transform(scale, 0, 0, 1, x, 0)
    return g
