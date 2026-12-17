from PIL import Image, ImageDraw, ImageFont
import string

for sty in ("Regular", "Bold", "Italic", "BoldItalic"):
    pic = Image.new("RGB", (1550, 882), "#fcfcf8")
    d = ImageDraw.Draw(pic)

    def line(x, y, size, txt, color="#132827"):
        font = ImageFont.truetype("dist/ShearwaterMono-" + sty + ".ttf", size)
        d.text((x, y), txt, fill=color, font=font, anchor="ls")

    line(35, 112, 114, "Shearwater Mono  a0&1g")
    for i, st in enumerate(
        [
            string.ascii_lowercase,
            string.ascii_uppercase,
            "0123456789   I1li| 0Oo ][{}()",
            "!@#$%^&*()+-=~ `\"'<>?,.;:/\\_",
        ]
    ):
        line(32, 224 + i * 98, 79, st)
    for i, st in enumerate(
        [
            'if (file.isEmpty || count <= 0) { return "nil" }',
            "~/dev/thrush  git diff --stat  a881O4...a88104",
            "The quick brown fox jumps over the lazy dog.",
        ]
    ):
        line(35, 594 + i * 52, 42, st)
    d.rectangle([0, 737, 1550, 882], fill="#132827")
    line(32, 792, 31, " 99   − - [x] **cafe**   [O1l](a_b.md) `id`   end | 000111 @foo v1.2.4", "#fff")
    line(32, 842, 26, " 99   + - [x] **cafe**   [01I](a_b.md) `id`   end | 000111 @foo v1.2.4", "#fff")
    pic.save("build/" + sty + ".png")
