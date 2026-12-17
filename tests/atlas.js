// Isolate glyph page subimage uploads (RGBA, byte data) from tile table updates.
import { TerminalClient, TerminalView } from "./thrush.js"
const el = document.querySelector("#canvas")
const q = new URLSearchParams(location.search)
const size = +(q.get("px") || 13)
const fontFamily = {
  micro: '"Shearwater Micro", monospace',
  custom: '"Shearwater Mono", monospace',
  system: 'ui-monospace, "SF Mono", Menlo, monospace',
  menlo: "Menlo, monospace",
}[q.get("font") || "custom"]
await Promise.all(
  ["", "bold", "italic", "italic bold"].map((s) => document.fonts.load(`${s} ${size}px ${fontFamily}`)),
)
let ctx = document.createElement("canvas").getContext("2d")
ctx.font = `${size * devicePixelRatio}px ${fontFamily}`
let advance = ctx.measureText("0").width
const uploads = []
const store = WebGL2RenderingContext.prototype.texSubImage2D
WebGL2RenderingContext.prototype.texSubImage2D = function (...args) {
  if (
    args[5] > 1 &&
    args[6] === this.RGBA &&
    args[7] === this.UNSIGNED_BYTE &&
    args[8] instanceof Uint8Array
  )
    uploads.push([args[4], args[5], args[8].length])
  return store.apply(this, args)
}
let out
const client = new TerminalClient({
  pty(t) {
    out = t
    return {
      write() {},
      resize(c, r) {
        t.resize(c, r)
      },
      close() {},
    }
  },
})
const view = new TerminalView({
  element: el,
  client,
  fontFamily,
  fontSize: size,
  cursorBlinks: false,
  lineHeight: 18 / 14,
})
const wait = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))
await wait()
const text = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join("")
const sample = ["0", "1", "3", "1;3"].map((s) => "\x1b[" + s + "m" + text + "\x1b[0m").join("\r\n")
const show = async (y) => {
  uploads.length = 0
  out.write(new TextEncoder().encode("\x1b[2J\x1b[" + y + ";1H" + sample))
  await wait()
  return { uploads: [...uploads], bytes: uploads.reduce((a, t) => a + t[2], 0) }
}
const cold = await show(1),
  warm = await show(3)
const data = {
  fontFamily,
  size,
  scale: devicePixelRatio,
  advance,
  cold,
  warm,
  lines: view
    .text(Infinity)
    .split("\n")
    .filter((l) => l === text).length,
}
document.getElementById("result").textContent = JSON.stringify(data, null, 2)
window.result = data
