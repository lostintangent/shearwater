"""Build Shearwater Text in the same coordinate system as Mono.

The roman starts from the natural widths in roman.py. Fit each letter to its
established advance before expansion so the four styles wrap identically.
"""

import string
import unicodedata as ud

import pathops as sk
from ink import box, cut, oval, path, union
from letters import draw
from repertoire import expand
from roman import down, move, seed, shapes, widths
from text import advance
from text_details import cursive, figures, sentence


def embolden(p, amount):
    # Build a heavier stem than cross stroke. Keep vertical zones optically aligned.
    _, ya, _, yb = p.bounds
    scale = 1.42
    frame = p.transform(1, 0, 0, scale, 0, 0)
    outline = frame.transform(1, 0, 0, 1, 0, 0)
    outline.stroke(amount, sk.LineCap.ROUND_CAP, sk.LineJoin.ROUND_JOIN, 3)
    outline.convertConicsToQuads(0.22)
    bold = union(frame, outline).transform(1, 0, 0, 1 / scale, 0, 0)
    _, bot, _, top = bold.bounds
    cy = (ya + yb) / 2
    sy = min(1, (yb - ya + 4) / (top - bot)) if yb - ya > 290 else 1
    return bold.transform(1, 0, 0, sy, 0, cy * (1 - sy))


def raw(italic):
    g = {}
    for c in string.ascii_letters:
        sx, sy = advance(c) / widths[c], 525 / 512 if c.islower() else 675 / 693
        g[c] = shapes[c].transform(sx, 0, 0, sy, 300 * (1 - sx), 0)
    g["ı"] = down(83, weight=76).transform(266 / 246, 0, 0, 525 / 512, 167, 0)
    g.update(figures())
    g["9"] = g["6"].transform(-1, 0, 0, -1, 600, 676)
    g.update(sentence())
    g[")"] = g["("].transform(-1, 0, 0, 1, 600, 0)
    g['"'] = union(move(g["'"], -89), move(g["'"], 89))
    g["¡"] = g["!"].transform(-1, 0, 0, -1, 600, 525)
    g["¿"] = g["?"].transform(-1, 0, 0, -1, 600, 525)
    g["‐"] = g["‑"] = g["-"]
    if italic:
        g.update(cursive())
        g["ı"] = sk.op(g["i"], box(0, -30, 600, 600), sk.PathOp.INTERSECTION)
    return g


def reading_forms(bold, italic):
    g = raw(italic)
    if bold:
        for c, p in g.items():
            w = 31 if c in "ijltfr1()!?,:;‘’“”'’‚„" else 42
            if c in "mwg$80ae":
                w = 36
            if c in ".,:;·…‘’“”'’‚„":
                w = 25
            if c in "—–‐‑-":
                w = 39
            g[c] = embolden(p, w)
        # Preserve a light gap on both sides of the zero's feather.
        g["0"] = union(
            cut(oval(42, -12, 558, 687), oval(175, 72, 425, 603)),
            path("M229 251Q204 419 374 429Q390 276 229 251Z"),
        )
    if italic:
        for c, p in g.items():
            if c not in "‐‑-–—":
                g[c] = p.transform(1, 0, 0.154, 1, -0.154 * 310, 0)
    original = draw(bold, italic)
    original.update(g)
    ext = expand(original, bold, italic)
    # Keep the primary punctuation above. Use the new letters for extended Latin.
    for c, p in ext.items():
        if c not in g and (c.isalpha() and ord(c) > 127 or c in "©®™€¢¼½¾¹²³"):
            g[c] = p
    # Thread tall carons between the ascender and its neighbour.
    for c, root in [("ľ", "l"), ("ť", "t"), ("ď", "d")]:
        letter = g[root]
        dx = letter.bounds[2] + (
            52 if root == "d" else 16 if root == "t" else 38 if italic else -25
        )
        mark = path("M0 579L25 765H104L54 579Z")
        g[c] = union(letter, move(mark, dx + (13 if italic else 0), 0))
    # Use a softer diamond for dots and a tapered pen mark for acute and grave.
    accent = (
        path("M182 5L324 155L430 145L257 0Z")
        if not bold
        else path("M170 8L303 158L453 145L266 0Z")
    )
    unit = 62 if bold else 52
    dot = seed.transform(
        unit / 59, 0, 0, unit / 59, 300 - 124 * unit / 59, 77 - 680 * unit / 59
    )
    marks = {
        "́": accent,
        "̀": accent.transform(-1, 0, 0, 1, 600, 0),
        "̈": union(move(dot, -109, 0), move(dot, 109, 0)),
        "̇": dot,
    }
    for mark, p in marks.items():
        g[mark] = move(p, -600, 589)
    for c in list(g):
        bits = ud.normalize("NFD", c)
        if (
            len(bits) != 2
            or bits[1] not in marks
            or bits[0] not in string.ascii_letters
        ):
            continue
        base, m = bits
        body = g["ı" if base == "i" else base]
        high = base.isupper() or base in "l"
        mark = marks[m]
        if high:
            mark = mark.transform(1, 0, 0, 0.81, 0, 0)
        if base == "i":
            mark = mark.transform(0.76, 0, 0, 1, 72, 0)
        y = 768 if base == "l" else 733 if high else 590
        g[c] = union(body, move(mark, 59 if italic else 0, y))
    for k, p in g.items():
        a = advance(k)
        if not a or not len(p):
            continue
        root = ud.normalize("NFD", k)[0]
        # A little extra air at the compressed joins. Fit the whole sloped outline,
        # including the exit of f and any marks already on the base letter.
        margin = 16 if k in "fjiılťľ" else 9 if k in "TAVWYkvwxyzKX" else 14
        if k == "f" and italic:
            margin = 4
        if root == "t" and k != "ť":
            margin = 30
        if k == "f" and not italic:
            margin = 25
        if root in "mnhr":
            margin = 31
        if k in "oegca":
            margin = 24
        if k in "æœÆŒ":
            p = p.transform(1.425, 0, 0, 1, -127.5, 0)
        l, _, r, _ = p.controlPointBounds
        sx = min(1, (a - 2 * margin) / (r - l))
        center = 300 if k not in "‘’“”„‚.,:;»«…" else (l + r) / 2
        dx = max(margin - l * sx, min(a - margin - r * sx, a / 2 - center * sx))
        g[k] = p.transform(sx, 0, 0, 1, dx, 0)
    return g
