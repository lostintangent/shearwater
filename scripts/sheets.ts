import { createCanvas, GlobalFonts } from "@napi-rs/canvas"
import { faces } from "../src/family"

const alphabet = [
  "abcdefghijklmnopqrstuvwxyz",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "0123456789   I1li| 0Oo ][{}()",
  "!@#$%^&*()+-=~ `\"'<>?,.;:/\\_",
]
const lines = [
  'if (file.isEmpty || count <= 0) { return "nil" }',
  "~/dev/thrush  git diff --stat  a881O4...a88104",
  "The quick brown fox jumps over the lazy dog.",
]
for (const { id, style, bold, italic } of faces.filter((f) => f.cut === "Mono")) {
  const canvas = createCanvas(1550, 882)
  const ctx = canvas.getContext("2d")
  if (!GlobalFonts.registerFromPath("dist/" + id + ".ttf", id)) throw Error("Cannot render " + id)
  function line(x: number, y: number, size: number, text: string, color = "#132827") {
    ctx.font = `${italic ? "italic" : "normal"} ${bold ? 700 : 400} ${size}px "${id}"`
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
  }
  ctx.fillStyle = "#fcfcf8"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  line(35, 112, 106, "Shearwater Mono  a0&1g")
  alphabet.forEach((text, i) => line(32, 224 + i * 98, 79, text))
  lines.forEach((text, i) => line(35, 594 + i * 52, 42, text))
  ctx.fillStyle = "#132827"
  ctx.fillRect(0, 737, 1550, 145)
  line(32, 792, 31, " 99   − - [x] **cafe**   [O1l](a_b.md) `id`   end | 000111 @foo v1.2.4", "#fff")
  line(32, 842, 26, " 99   + - [x] **cafe**   [01I](a_b.md) `id`   end | 000111 @foo v1.2.4", "#fff")
  await Bun.write("build/" + style.replace(" ", "") + ".png", canvas.toBuffer("image/png"))
}
