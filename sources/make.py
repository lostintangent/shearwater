import unicodedata as ud
from pathlib import Path

from features import alternates, speaker_sets
from fontTools import agl
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from ink import box, cut, glyph
from letters import draw
from reading import reading_forms
from repertoire import expand
from signs import signs
from text import advance, text_draw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist"
FAMILY = "Shearwater Mono"


def name(c):
    return agl.UV2AGL.get(ord(c), f"uni{ord(c):04X}")


def build(bold, italic, micro=False, text=False):
    family = "Shearwater Text" if text else "Shearwater Micro" if micro else FAMILY
    em, cell = (900, 525) if micro else (975, 600)
    style = ("Bold" if bold else "") + (" Italic" if italic else "")
    style = style.strip() or "Regular"
    ps = family.replace(" ", "") + "-" + style.replace(" ", "")
    g = text_draw(bold, italic) if text else expand(draw(bold, italic), bold, italic)
    g.update(signs(bold))
    # The original voices are sparse substitutions against their original
    # reference. Changing the default must not turn every letter into an alternate.
    if text:
        voice_reference = g
        g = {**voice_reference, **reading_forms(bold, italic)}
    chars = {ord(c): name(c) for c in g}
    paths = {".notdef": cut(box(85, 0, 515, 675), box(145, 60, 455, 615))}
    paths.update({name(c): p for c, p in g.items()})
    variants = {}
    extra = ""
    if text:
        variants, extra = speaker_sets(paths, voice_reference, bold, italic, name)
    features = (
        alternates(paths, g, bold, italic, name, advance if text else None, variants)
        + extra
    )
    combining = {name(c) for c in g if ud.combining(c)}
    if micro:
        # At 12 pt keep the full seven-pixel x-height while tightening the grid.
        # Give the narrow stems extra ink, without thickening the crossbars.
        from ink import union

        for key, p in paths.items():
            scaled = p.transform(0.875, 0, 0, 1, 0, 0)
            if (
                len(p)
                and not key.startswith(("uni25", "uni23", "uni24"))
                and p.bounds[0] > 7
                and p.bounds[2] < 593
            ):
                scaled = union(
                    *(scaled.transform(1, 0, 0, 1, dx, 0) for dx in (-3, 0, 3))
                )
            paths[key] = scaled
        features = (
            features.replace("anchor -300 ", "anchor -262 ")
            .replace("anchor 300 ", "anchor 263 ")
            .replace("anchor 351 ", "anchor 307 ")
        )
    f = FontBuilder(em, isTTF=True)
    f.font.recalcTimestamp = False
    f.setupGlyphOrder(list(paths))
    f.setupCharacterMap(chars)
    f.setupGlyf({c: glyph(p) for c, p in paths.items()})
    widths = {name(c): advance(c) for c in g} if text else {}
    for base, alternatives in variants.items():
        for alternate in alternatives:
            widths[alternate] = widths[base]
    f.setupHorizontalMetrics(
        {
            c: (
                0 if c in combining else widths.get(c, cell),
                getattr(f.font["glyf"][c], "xMin", 0),
            )
            for c in paths
        }
    )
    f.setupHorizontalHeader(
        ascent=897,
        descent=-240,
        lineGap=0,
        caretSlopeRise=1000,
        caretSlopeRun=159 if italic else 0,
    )
    revision = 0.6 if text else 0.5
    f.setupNameTable(
        {
            "familyName": family,
            "styleName": style,
            "uniqueFontIdentifier": f"{revision:.3f};SHRW;{ps}",
            "fullName": family + " " + style,
            "psName": ps,
            "version": f"Version {revision:.3f}",
            "designer": "Shearwater",
            "description": "A type family for reading technical reports, conversations and terminal output.",
        }
    )
    flags = 32 * bold + italic
    f.setupOS2(
        version=4,
        sTypoAscender=897,
        sTypoDescender=-240,
        sTypoLineGap=0,
        usWinAscent=900,
        usWinDescent=240,
        sxHeight=525,
        sCapHeight=675,
        usWeightClass=700 if bold else 400,
        fsSelection=(flags or 64) | 128,
        achVendID="SHRW",
        yStrikeoutPosition=300,
        yStrikeoutSize=74 if bold else 55,
        fsType=0,
    )
    f.font["OS/2"].panose.bProportion = 3 if text else 9
    f.font["OS/2"].panose.bFamilyType = 2
    f.setupPost(
        italicAngle=-9 if italic else 0,
        underlinePosition=-185,
        underlineThickness=70 if bold else 58,
        isFixedPitch=int(not text),
    )
    f.setupHead(
        unitsPerEm=em,
        created=3880310400,
        modified=3880310400,
        macStyle=bold + 2 * italic,
        fontRevision=revision,
    )
    if features:
        addOpenTypeFeaturesFromString(f.font, features)
    if micro:
        # 12/1536 has an exact binary representation. Core Text gave the
        # mathematically equivalent 12*525/900 a tiny positive rounding error
        # that made Thrush allocate 8 pixels instead of 7.
        from fontTools.ttLib.scaleUpem import scale_upem

        scale_upem(f.font, 1536)
    f.save(OUT / (ps + ".ttf"))
    f.font.flavor = "woff2"
    f.save(OUT / (ps + ".woff2"))
    print(ps, len(paths))


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for b in [False, True]:
        for i in [False, True]:
            build(b, i)
            build(b, i, True)
            build(b, i, text=True)
