"""Optional reading aids for shaped text. Normal cell rendering uses neither."""

import unicodedata as ud
from string import ascii_letters, hexdigits

from ink import box, stroke, union
from letters import draw


def alternates(paths, g, bold, italic, name, advance, variants):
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
            for form in [name(c), *variants.get(name(c), [])]:
                feature.append(f"pos base {form} <anchor {center} {y}> mark @m{i};")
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


def speaker_sets(paths, base, bold, italic, name):
    """GSUB operates on glyphs, never on the original message or identity."""
    from text import text_draw
    from voices import VOICES

    variants = {}
    rules = []
    letters = [name(c) for c in base if ud.category(c).startswith("L")]
    for tag, voice in VOICES.items():
        drawn = text_draw(bold, italic, voice)
        rules.append(f'feature {tag} {{ featureNames {{ name "{voice}"; }};')
        for c, original in base.items():
            if not c.isalpha() or (
                not voice.endswith(" Distinct") and list(original) == list(drawn[c])
            ):
                continue
            source = name(c)
            target = source + "." + tag
            variants.setdefault(source, []).append(target)
            paths[target] = drawn[c]
            letters.append(target)
            rules.append(f"sub {source} by {target};")
        rules.append(f"}} {tag};")
    # After the full voice has been applied, restore a letter when preceded
    # by another letter, whether that one is already restored or still voiced.
    # The first letter of each uninterrupted run retains the speaker's form.
    rules.append("@letters = [" + " ".join(letters) + "];")
    rules.append('feature ss07 { featureNames { name "Voice on initials only"; };')
    rules.append("lookupflag IgnoreMarks;")
    for tag in VOICES:
        src = [n for n, group in variants.items() if n + "." + tag in group]
        voiced = " ".join(n + "." + tag for n in src)
        rules.append(f"sub @letters [{voiced}]' by [{' '.join(src)}];")
    rules.append("} ss07;")
    return variants, "\n" + "\n".join(rules)
