"""Optional reading aids for shaped text. Normal cell rendering uses neither."""

from string import hexdigits, ascii_letters
import unicodedata as ud
from ink import box, stroke, union
from letters import draw


def alternates(paths, g, bold, italic, name, advance=None):
    feature = ["languagesystem DFLT dflt; languagesystem latn dflt;"]
    for i, m in enumerate(c for c in g if ud.combining(c)):
        feature.append(
            f"markClass {name(m)} <anchor -300 {0 if ud.combining(m) == 202 else 589}> @m{i};"
        )
    feature.append("feature mark {")
    for c in ascii_letters:
        for i, m in enumerate(c for c in g if ud.combining(c)):
            y = (
                0
                if ud.combining(m) == 202
                else 732
                if c.isupper() or c in "bdfhijkl"
                else 589
            )
            center = advance(c) // 2 if advance else 300
            if italic and y:
                center += 51
            feature.append(f"pos base {name(c)} <anchor {center} {y}> mark @m{i};")
    feature.append("} mark;")
    if advance:
        return "\n".join(feature)
    paths["space.proof"] = stroke("M118 165V46H482V165", 55)
    paths["nbsp.proof"] = union(paths["space.proof"], box(256, 23, 344, 364))
    feature.append(f"""
feature ss01 {{
    featureNames {{ name "Show spaces"; }};
    sub space by space.proof;
    sub {name(chr(160))} by nbsp.proof;
}} ss01;
feature ss03 {{
    featureNames {{ name "Mark selected nonbreaking spaces"; }};
    sub {name("␣")} by nbsp.proof;
    sub {name(chr(160))} by nbsp.proof;
}} ss03;
""")
    # The previous glyph carries the phase. Only one look-behind is needed.
    # Each group of four retains its exact original advances and clusters.
    other = draw(not bold, italic)
    feature.append("@hex = [" + " ".join(name(c) for c in hexdigits) + "];")
    for n in range(8):
        names = []
        for c in hexdigits:
            alt = f"{name(c)}.p{n}"
            paths[alt] = (other if n >= 4 else g)[c]
            names.append(alt)
        feature.append(f"@p{n} = [{' '.join(names)}];")
        feature.append(f"lookup to{n} {{ sub @hex by @p{n}; }} to{n};")
    feature.append('feature ss02 { featureNames { name "Hex groups of four"; };')
    for n in range(8):
        feature.append(f"sub @p{n} @hex' lookup to{(n + 1) % 8};")
    feature.append("sub @hex' lookup to0; } ss02;")
    return "\n".join(feature)
