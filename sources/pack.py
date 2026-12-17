"""Package installable binaries, web faces and original artwork."""

import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from make import ROOT, OUT
from mark import make_mark

make_mark()
faces = sorted(OUT.glob("Shearwater*.woff2"))
assert len(faces) == len(list(OUT.glob("Shearwater*.ttf"))) == 12
rules = [
    rule
    for rule in re.findall(
        r"@font-face\s*\{[^}]*\}", (ROOT / "proof/style.css").read_text()
    )
    if "fonts/Shearwater" in rule
]
assert len(rules) == 12
css = "\n".join(rules).replace("fonts/", "")
with ZipFile(OUT / "Shearwater.zip", "w") as z:

    def add(name, data):
        file = ZipInfo("Shearwater/" + name, (2026, 12, 17, 0, 0, 0))
        file.external_attr = 0o100644 << 16
        z.writestr(file, data, compress_type=ZIP_DEFLATED)

    for f in faces:
        desktop = f.with_suffix(".ttf")
        add("Desktop/" + desktop.name, desktop.read_bytes())
        add("Web/" + f.name, f.read_bytes())
    add("Web/Shearwater.css", css)
    add("Web/voices.js", (ROOT / "proof/voices.js").read_bytes())
    add("Read me.md", (ROOT / "TRY-ME.md").read_bytes())
    add("Shearwater.svg", (ROOT / "proof/Shearwater.svg").read_bytes())
with ZipFile(OUT / "Shearwater.zip") as z:
    assert z.testzip() is None and len(z.namelist()) == 28
