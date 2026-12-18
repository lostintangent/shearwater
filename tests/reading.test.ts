import assert from "node:assert/strict"
import { test } from "bun:test"
import { createCanvas, Path2D } from "@napi-rs/canvas"
import * as hb from "harfbuzzjs"
import { faces } from "../src/family"

const words = ["minimum", "interesting", "everything", "remember", "understanding", "implementation"]
const scale = 0.15
const canvas = createCanvas(180, 180)
const ctx = canvas.getContext("2d")

// Use the built outlines, including conversion to TrueType and rounding.
// The alpha sum is an area comparison, not a measure of reading comfort.
async function inspect(id: string) {
  const font = new hb.Font(new hb.Face(new hb.Blob(await Bun.file("dist/" + id + ".ttf").arrayBuffer())))
  const glyph = (c: string) => font.nominalGlyph(c.codePointAt(0)!)!
  const outline = (c: string) => font.glyphToPath(glyph(c))
  const parts = (c: string) => outline(c).split("M").length - 1
  function band(c: string, y: number) {
    const p = new Path2D(outline(c))
    const row = []
    for (let x = 0; x < font.glyphHAdvance(glyph(c)); x++) {
      if (ctx.isPointInPath(p, x + 0.5, y)) row.push(x)
    }
    return row
  }
  const cache = new Map<string, number>()
  function area(c: string) {
    if (!cache.has(c)) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()
      ctx.translate(3, 137)
      ctx.scale(scale, -scale)
      ctx.fill(new Path2D(outline(c)))
      ctx.restore()
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let alpha = 0
      for (let k = 3; k < pixels.length; k += 4) alpha += pixels[k]
      cache.set(c, alpha)
    }
    return cache.get(c)!
  }
  const ink = (word: string) => Array.from(word, area).reduce((sum, n) => sum + n, 0)
  return { id, parts, band, ink }
}

for (const italic of [false, true]) {
  test(
    "Shearwater " + (italic ? "italic" : "roman") + " keeps counter openings and distinct stresses",
    async () => {
      const group = faces.filter((f) => !f.fixed && f.italic === italic).sort((a, b) => a.weight - b.weight)
      assert.deepEqual(
        group.map((f) => f.weight),
        [400, 550, 700],
      )
      const styles = await Promise.all(group.map((f) => inspect(f.id)))
      for (const { id, parts, band } of styles) {
        for (const c of "abdegopq0") assert.equal(parts(c), 2, id + " " + c)
        for (const c of "8&") assert.equal(parts(c), 3, id + " " + c)
        assert.equal(parts("ï"), 3)
        assert.equal(parts("ĵ"), 2)
        assert.equal(parts("ģ"), parts("g") + 1)
        for (const c of "ĄąĘęĮįŲųÇçŞşŢţ") assert.equal(parts(c), parts(c.normalize("NFD")[0]), id + " " + c)
        for (const c of "ĨĪĬÎÏĩīĭîïíìĵĥ") {
          const base = c.normalize("NFD")[0]
          for (const y of [190, 310]) {
            const row = band(c, y),
              normal = band(base, y)
            assert.equal(row.length, normal.length, id + " " + c)
            assert.equal(row[0], normal[0], id + " " + c)
          }
        }
      }
      if (!italic) {
        // Fitting narrower capitals must not embolden I and J relative to H.
        const { band } = styles[0]
        const h = band("H", 190).length / 2
        for (const c of "IJ") assert(Math.abs(band(c, 190).length - h) <= 4, c)
        const n = band("n", 190).length / 2
        for (const c of "ilt") assert(Math.abs(band(c, 190).length - n) <= 6, c)
        assert(h > n && h < 1.15 * n)
      }
      for (const word of words) {
        const [light, middle, heavy] = styles.map((s) => s.ink(word))
        assert(light < middle && middle < heavy, word)
        const share = (middle - light) / (heavy - light)
        assert(share > 0.32 && share < 0.64, word + " " + share)
      }
    },
  )
}
