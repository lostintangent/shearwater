import assert from "node:assert/strict"
import { test } from "bun:test"
import * as hb from "harfbuzzjs"
import { createCanvas, Path2D } from "@napi-rs/canvas"
import { faces, type Face } from "../src/family"
import { path, move, clip, union, type Outline } from "../src/geometry/outline"
import { kerning } from "../src/text/kerning"

const ctx = createCanvas(1, 1).getContext("2d")

// Measure the fitted TrueType outline. The natural widths in the drawings
// alone tell us very little about the weight of H relative to I or J.
function measure(font: hb.Font, c: string) {
  const id = font.nominalGlyph(c.codePointAt(0)!)!
  const p = new Path2D(font.glyphToPath(id))
  const width = font.glyphHAdvance(id)
  function scan(axis: number, vertical = false) {
    const bands: { start: number; end: number; length: number }[] = []
    let start: number | undefined
    for (let i = vertical ? -240 : 0; i <= (vertical ? 900 : width); i++) {
      const inside = vertical ? ctx.isPointInPath(p, axis, i + 0.5) : ctx.isPointInPath(p, i + 0.5, axis)
      if (inside) start ??= i
      else if (start !== undefined) {
        bands.push({ start, end: i, length: i - start })
        start = undefined
      }
    }
    return bands
  }

  // A vertical or horizontal slice overestimates the weight of a diagonal.
  // Measure the shortest line through the middle of the stroke.
  function thickness(x: number, y: number) {
    function edge(angle: number, sign: number) {
      const dx = sign * Math.cos(angle),
        dy = sign * Math.sin(angle)
      let lo = 0,
        hi = 120
      for (let i = 0; i < 10; i++) {
        const d = (lo + hi) / 2
        if (ctx.isPointInPath(p, x + dx * d, y + dy * d)) lo = d
        else hi = d
      }
      return hi
    }
    let thinnest = Infinity
    for (let degrees = 0; degrees < 180; degrees++) {
      const angle = (degrees * Math.PI) / 180
      thinnest = Math.min(thinnest, edge(angle, 1) + edge(angle, -1))
    }
    return Math.round(thinnest)
  }
  const layers = scan(width / 2, true)
  function spine() {
    assert.equal(layers.length, 3, c)
    return thickness(width / 2, (layers[1].start + layers[1].end) / 2)
  }
  return { scan, layers, spine, thickness }
}

function checkStrokes(font: hb.Font, { italic, weight }: Face) {
  // Each row gives Regular, Emphasis and Bold. Cursive stems have a
  // different angle and must turn inside the same advance as the roman.
  const index = weight === 400 ? 0 : weight === 550 ? 1 : 2
  const cap = (italic ? [100, 120, 142] : [101, 122, 146])[index]
  const stem = (italic ? [90, 109, 126] : [92, 111, 134])[index]
  function near(c: string, measured: number, target: number, tolerance = 3) {
    assert(Math.abs(measured - target) <= tolerance, c + " measured " + measured + ", expected " + target)
  }
  for (const c of "BDEFHIJKLPRTU") {
    const cuts = measure(font, c).scan(c === "U" ? 295 : 190)
    near(c, cuts[0].length, cap)
    if (c === "H") near(c, cuts[1].length, cap)
  }
  // Set "On, Of, JSON, ISO 8601, O(n) and 0(n)" at 14 px. Keep the
  // round O and the oval zero distinct even in the heaviest text.
  const span = (c: string, y: number) => {
    const bands = measure(font, c).scan(y)
    assert.equal(bands.length, 2, c)
    return bands[1].end - bands[0].start
  }
  const o = span("O", 340)
  assert(o >= 666 && o <= 720, "O width")
  assert(o >= 1.33 * span("0", 335), "O too close to zero")
  near("Q", span("Q", 340), o, 4)
  const h = span("H", 190)
  assert(h >= 0.76 * o && h <= 0.84 * o, "width of H beside O")

  // Too much ink in N and M can make an acronym look partly bold.
  for (const c of "NM") {
    const ink = measure(font, c)
    const stems = ink.scan(340)
    assert.equal(stems.length, c === "N" ? 3 : 4, c)
    const widths = stems.map((band) => ink.thickness((band.start + band.end) / 2, 340))
    near(c, widths[0], [66, 78, 91][index], 6)
    near(c, widths[1], cap, 10)
    if (c === "N") near(c, widths[2], widths[0], 3)
    else {
      near(c, widths[2], [68, 78, 90][index], 6)
      near(c, widths[3], cap, 7)
    }
  }
  for (const c of "hlnrtu") {
    const strokes = measure(font, c).scan(252)
    assert.equal(strokes.length, "hnu".includes(c) ? 2 : 1, c)
    for (const cut of strokes) near(c, cut.length, stem)
  }
  for (const c of "ijfmp") {
    const first = measure(font, c).scan(252)[0]
    near(c, first.length, italic ? [88, 104, 122][index] : c === "m" ? [88, 108, 131][index] : stem, 4)
  }
  const round = (italic ? [98, 117, 137] : [103, 123, 145])[index]
  for (const c of "co") {
    const strokes = measure(font, c).scan(252)
    assert.equal(strokes.length, c === "o" ? 2 : 1, c)
    for (const cut of strokes) near(c, cut.length, round)
  }
  near("s", measure(font, "s").spine(), (italic ? [103, 121, 141] : [99, 116, 136])[index])
  near("S", measure(font, "S").spine(), (italic ? [107, 127, 149] : [102, 121, 144])[index])
  const [bottom, top] = measure(font, "o").layers
  assert(top.length >= 40 && top.length <= 63 && bottom.length >= 40 && bottom.length <= 64, "o thins")
  assert(top.start - bottom.end >= 390, "o counter")
  if (italic) {
    // The period and colon should follow the bottom of the slant. Hold
    // the same clearances in “minimum” and “Wednesday. We tried again.”
    const dot = measure(font, ".").scan(55)[0]
    near("italic full stop", dot.start, 33, 4)
    near("bottom dot of colon", measure(font, ":").scan(55)[0].start, dot.start, 1)
    const after = (left: string, right: string) => {
      const last = measure(font, left).scan(252).at(-1)!
      const first = measure(font, right).scan(252)[0]
      return font.glyphHAdvance(font.nominalGlyph(left.charCodeAt(0))!) - last.end + first.start
    }
    const nn = after("n", "n")
    for (const c of "md") near(c + "n", after(c, "n"), nn, 35)
    near("np", after("n", "p"), nn, 14)
    const y = measure(font, "Y").scan(710)[0]
    assert(y.start >= 110, "italic Y crowds the preceding word")
  }
  const zero = measure(font, "0").scan(335)
  assert.equal(zero.length, 2)
  assert(zero[1].start - zero[0].end >= 202, "zero counter")
  // Measure the diagonal of 7 perpendicular to the curve. The top bar
  // alone can make a faint diagonal look heavy enough by total area.
  const seven = measure(font, "7")
  const dash = seven.scan(335)[0]
  const diagonal = seven.thickness((dash.start + dash.end) / 2, 335)
  assert(diagonal >= (italic ? [63, 78, 90] : [75, 92, 110])[index], "7 diagonal " + diagonal)
  for (const y of [155, 518]) {
    const ink = measure(font, "%").scan(y)
    assert.equal(ink.length, 3, "percent bowl and slash")
    const i = y === 155 ? 1 : 0
    assert(ink[i + 1].start - ink[i].end >= 98, "percent counter")
  }
  for (const c of "e8") {
    const [base, cross, roof] = measure(font, c).layers
    assert(cross.start - base.end >= 142 && roof.start - cross.end >= 142, c + " counter")
  }
  const humps = measure(font, "m").scan(235)
  assert.equal(humps.length, 3)
  for (let i = 1; i < 3; i++) assert(humps[i].start - humps[i - 1].end >= 130, "m counter")
}

function checkFeather(font: hb.Font) {
  const glyph = (...tags: string[]) => {
    const buf = new hb.Buffer()
    buf.addText("0")
    buf.guessSegmentProperties()
    hb.shape(
      font,
      buf,
      tags.map((t) => new hb.Feature(t, 1)),
    )
    return font.glyphToPath(buf.getGlyphInfos()[0].codepoint)
  }
  // The small third contour has to float free of the two sides of the zero.
  for (const tags of [[], ["tnum"]]) {
    const ring = path(glyph(...tags))
    const contours = glyph(...tags, "zero")
      .split("M")
      .slice(1)
      .map((d) => path("M" + d))
    assert.equal(contours.length, 3)
    const feather = contours.find((p) => p.bounds[2] - p.bounds[0] < 160)
    assert(feather)
    assert(!clip(ring, feather.outline(2 * 40)).hasInk, "feather in " + (tags[0] ?? "proportional") + " zero")
  }
}

const kerned = Object.entries(kerning).flatMap(([left, groups]) =>
  Object.keys(groups).flatMap((group) => Array.from(group, (right) => left + right)),
)
const caps = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const lowercase = caps.toLowerCase()
const beforeStop = Array.from(caps + lowercase + "0123456789").flatMap((left) =>
  Array.from(".,:;…", (right) => left + right),
)
const ordinary = [
  ...kerned,
  ...Array.from(caps).flatMap((left) => Array.from(caps + lowercase, (right) => left + right)),
  ..."fi ft kb vw ry oo “W r” I’ 11 10 00 22 77 0%".split(" "),
]
const modes = [
  [],
  ...["ss04", "ss05", "ss06", "ss08", "ss09", "ss10"].flatMap((tag) => [[tag], [tag, "ss07"]]),
]

// Expand the first letter by the minimum clearance in all directions,
// then intersect it with the actual positioned second letter. This also
// catches an accent drifting up into the crossbar of T.
function checkGaps(font: hb.Font) {
  const ink = new Map<number, Outline>()
  const first = new Map<number, Outline>()
  function shape(id: number) {
    if (!ink.has(id)) ink.set(id, path(font.glyphToPath(id)))
    return ink.get(id)!
  }
  const checked = new Set<string>()
  for (const tags of modes) {
    const pairs = [...(tags.length ? kerned : ordinary), ...beforeStop]
    const buf = new hb.Buffer()
    buf.addText(pairs.join(" "))
    buf.guessSegmentProperties()
    hb.shape(
      font,
      buf,
      tags.map((tag) => new hb.Feature(tag, 1)),
    )
    const ids = buf.getGlyphInfos().map((g) => g.codepoint)
    const pos = buf.getGlyphPositions()
    assert.equal(ids.length, pairs.length * 3 - 1)
    for (const [i, pair] of pairs.entries()) {
      const at = i * 3,
        left = ids[at],
        right = ids[at + 1]
      const key = [left, right, pos[at].xAdvance, pos[at + 1].xOffset, pos[at + 1].yOffset].join("/")
      if (checked.has(key)) continue
      checked.add(key)
      if (!first.has(left)) first.set(left, union(shape(left), shape(left).outline(2 * 44)))
      const next = move(shape(right), pos[at].xAdvance + pos[at + 1].xOffset, pos[at + 1].yOffset)
      assert(!clip(first.get(left)!, next).hasInk, pair + " " + tags.join(" "))
    }
  }
}

for (const face of faces) {
  if (face.fixed) continue
  test(face.id + " strokes, counters and letter spacing after fitting", async () => {
    const font = new hb.Font(
      new hb.Face(new hb.Blob(await Bun.file("dist/" + face.id + ".ttf").arrayBuffer())),
    )
    checkStrokes(font, face)
    checkFeather(font)
    checkGaps(font)
  })
}
