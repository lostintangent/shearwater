"""Checks for the installable files and the web files, run from the project root."""

import io
import unicodedata as ud
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.ttLib import TTFont


def check_crossbars(tt):
    """Measure the actual white gaps in 'fifth' at the height of the bars."""
    glyphs = tt.getGlyphSet()

    def inset(name, y, right):
        letter = glyphs[name]
        for distance in range(letter.width):
            x = letter.width - 1 - distance if right else distance
            pen = PointInsidePen(glyphs, (x, y))
            letter.draw(pen)
            if pen.getResult():
                return distance
        raise AssertionError((name, y, "missing stroke"))

    for y in (470, 482, 493):
        for left, right in zip("fift", "ifth"):
            gap = inset(left, y, True) + inset(right, y, False)
            # Leave at least 1.25 px of outline clearance at 14 px.
            assert gap * 14 >= 1.25 * tt["head"].unitsPerEm, (left, right, gap)


files = sorted(p for p in Path("dist").iterdir() if p.suffix in (".ttf", ".woff2"))
assert len(files) == 24
text_reference = None
reference = None
for file in files:
    tt = TTFont(file, checkChecksums=2)
    cmap = tt.getBestCmap()
    if not reference:
        reference = cmap
    assert cmap == reference and len(cmap) == 713
    assert set(range(32, 127)) | (set(range(160, 384)) - {173}) <= set(cmap)
    prose = "Text" in file.stem
    assert len(tt.getGlyphOrder()) == (1796 if prose else 892)
    assert set(range(0x2800, 0x2900)) <= set(cmap)
    for bits in range(256):
        glyph = tt["glyf"][cmap[0x2800 + bits]]
        assert glyph.numberOfContours == sum((bits >> i) & 1 for i in range(8))
    assert tt["post"].isFixedPitch == int(not prose)
    assert tt["OS/2"].panose.bProportion == (3 if prose else 9)
    if prose:
        check_crossbars(tt)
        widths = {n: tt["hmtx"][n][0] for n in tt.getGlyphOrder()}
        if not text_reference:
            text_reference = widths
        assert text_reference == widths
        assert widths["i"] < widths["n"] < widths["m"]
        assert all(widths[cmap[ord(str(i))]] == 600 for i in range(10))
    assert tt["name"].getDebugName(6) == file.stem
    assert tt["OS/2"].usWeightClass == (700 if "Bold" in file.stem else 400)
    assert tt["head"].macStyle == int("Bold" in file.stem) + 2 * int(
        "Italic" in file.stem
    )
    micro = "Micro" in file.stem
    em = tt["head"].unitsPerEm
    size, expected = (12, 7) if micro else (13, 8)
    cell = tt["hmtx"]["zero"][0]
    assert cell * size == expected * em
    assert tt["OS/2"].sxHeight * size == 7 * em
    marks = {n for cp, n in cmap.items() if ud.combining(chr(cp))}
    for n in tt.getGlyphOrder():
        adv, bearing = tt["hmtx"][n]
        assert adv == 0 if n in marks else adv > 0 if prose else adv == cell
        g = tt["glyf"][n]
        if not g.numberOfContours:
            assert n in ("space", "uni00A0", "uni2800"), n
            continue
        assert -tt["OS/2"].usWinDescent <= g.yMin < g.yMax <= tt["OS/2"].usWinAscent, (
            file,
            n,
            g.yMin,
            g.yMax,
        )
        if n.endswith((".ss08", ".ss09", ".ss10")):
            # Keep the new entry and exit strokes clear of adjacent letters.
            assert g.xMin >= 20 and g.xMax <= adv - 20, (file, n)
        extra = 9 if prose and n not in marks else 0
        assert (-cell if n in marks else -extra) <= g.xMin < g.xMax <= adv + extra, (
            file,
            n,
            g.xMin,
            g.xMax,
        )
        assert g.xMin == bearing, (file, n)
    sfnt = io.BytesIO()
    tt.flavor = None
    tt.save(sfnt)
    font = hb.Font(hb.Face(sfnt.getvalue()))

    def shape(s, *, font=font, tt=tt, cmap=cmap, file=file, **features):
        b = hb.Buffer()
        b.add_str(s)
        b.guess_segment_properties()
        hb.shape(font, b, features)
        expected = sum(
            tt["hmtx"][cmap[ord(c)]][0]
            for c in ud.normalize("NFC", s)
            if not ud.combining(c)
        )
        assert sum(p.x_advance for p in b.glyph_positions) == expected, (file, s)
        return [tt.getGlyphName(i.codepoint) for i in b.glyph_infos]

    for text in (
        "!= === ++ <= => -> /// 0011 | O0 I1li",
        "- [x] **café** · [O1l](a_b.md) `id` · end",
        "− - ⌃ ⊤ ⑂ ▌││",
        "╭─╮ │╰─╯ ░✻ ⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏",
        "⌘⇧P ⌥⌃⌫ ⌦ ⎋ ⏎ ⇥ ⇪ ↗ ↳ ↺ ⎿ ❯ ▶ ⏺ ✔ ✘ ⚠ ⚑ ✻ ✦ ⁂ ❦ ⌁ ◧ ◨ ▤ ❐ ✎ ◐ ◷",
        "❯ git diff --stat -> != && || // <= == === 0O 1Il │",
        "0" * 100,
        "I ran the full suite. Of the 124 checks, only 121 ran. Waiting for sign-off.",
    ):
        assert shape(text) == [cmap[ord(c)] for c in text]
    for cp in cmap:
        if ud.normalize("NFD", chr(cp)) != chr(cp):
            assert shape(ud.normalize("NFD", chr(cp))) == shape(chr(cp)), (file, cp)
    if prose:
        # Every alternate keeps its own source width, including accents.
        for name in tt.getGlyphOrder():
            if ".ss" in name:
                assert widths[name] == widths[name.split(".ss")[0]]
        for tag in ("ss04", "ss05", "ss06", "ss08", "ss09", "ss10"):
            all_letters = "".join(chr(cp) for cp in sorted(cmap) if chr(cp).isalpha())
            for text in (
                "new original role",
                "étage. árbol! café",
                "a\u0301 b o-O",
                all_letters,
            ):
                text = ud.normalize("NFC", text)
                base = shape(text)
                assert len(base) == len(text)
                full = [n + "." + tag if n + "." + tag in widths else n for n in base]
                assert shape(text, **{tag: True}) == full
                quiet = [
                    n if i == 0 or not text[i - 1].isalpha() else base[i]
                    for i, n in enumerate(full)
                ]
                assert shape(text, **{tag: True, "ss07": True}) == quiet
            symbols = "0123456789 !=[] → ⌘ ⇧ ⌥ ❯ ✻ ✓ ✘ ⚠ ⎿ ⣿"
            assert shape(symbols, **{tag: True}) == shape(symbols)
            assert shape("e\u0301", **{tag: True}) == shape("é", **{tag: True})
        assert (
            len(
                {
                    tuple(shape("original", **{tag: True}))
                    for tag in ("ss04", "ss05", "ss06", "ss08", "ss09", "ss10")
                }
            )
            == 6
        )
        print(file.name, "ok")
        continue
    assert shape("a b\u00a0c", ss01=True) == [
        "a",
        "space.proof",
        "b",
        "nbsp.proof",
        "c",
    ]
    assert shape("␣", ss03=True) == ["nbsp.proof"]
    for token in ["7200ffff90a4FCDED0" * 3, "AAAA", "0", "abcdefeeeeFFFF0000"]:
        names = [cmap[ord(c)] + ".p" + str(i % 8) for i, c in enumerate(token)]
        assert shape(token + "-" + token, ss02=True) == names + ["hyphen"] + names
    print(file.name, "ok")
