"""Small drawing vocabulary. All coordinates are design units, baseline up."""

import pathops as sk
from fontTools.svgLib.path import parse_path
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen


def path(d):
    p = sk.Path()
    parse_path(d, p.getPen())
    return p


def stroke(d, width, cap=sk.LineCap.BUTT_CAP):
    p = path(d)
    p.stroke(width, cap, sk.LineJoin.MITER_JOIN, 4)
    p.convertConicsToQuads(0.25)
    return sk.simplify(p)


def union(*pieces):
    result = pieces[0]
    for piece in pieces[1:]:
        result = sk.op(result, piece, sk.PathOp.UNION)
    return result


def cut(outer, inner):
    return sk.op(outer, inner, sk.PathOp.DIFFERENCE)


def clip(a, b):
    return sk.op(a, b, sk.PathOp.INTERSECTION)


def box(x, b, r, t):
    return path(f"M{x} {b}H{r}V{t}H{x}Z")


def oval(l, b, r, t, k=0.552285):
    x, y = (l + r) / 2, (t + b) / 2
    a, h = (r - l) * k / 2, (t - b) * k / 2
    return path(
        f"M{x} {t}C{x + a} {t} {r} {y + h} {r} {y}S{x + a} {b} {x} {b}S{l} {y - h} {l} {y}S{x - a} {t} {x} {t}Z"
    )


def dot(x, y, r):
    return oval(x - r, y - r, x + r, y + r, 0.625)


def mirror(p):
    return p.transform(-1, 0, 0, 1, 600, 0)


def flip(p, h=525):
    return p.transform(1, 0, 0, -1, 0, h)


def slant(p, tilt=0.159):
    # Accommodate overhangs within the tile. Only condense if necessary.
    ink = p.transform(1, 0, tilt, 1, -tilt * 323, 0)
    left, _, right, _ = ink.controlPointBounds
    sx = min(1, 558 / max(1, right - left))
    dx = max(21 - left * sx, min(300 * (1 - sx), 579 - right * sx))
    return ink.transform(sx, 0, 0, 1, dx, 0)


def glyph(p):
    pen = TTGlyphPen(None)
    if len(p):
        p = sk.simplify(p, clockwise=True)
        p.draw(Cu2QuPen(pen, 0.68, reverse_direction=False))
    return pen.glyph()
