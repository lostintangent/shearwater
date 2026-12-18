import assert from "node:assert/strict"
import { test } from "bun:test"
import { Path2D, createCanvas } from "@napi-rs/canvas"
import { FontIo, Ot } from "ot-builder"
import * as hb from "harfbuzzjs"
import { decompress } from "wawoff2"
import { faces, grid } from "../src/family"
import { kerning, stops } from "../src/text/kerning"

const ctx = createCanvas(1, 1).getContext("2d")
const samples = [
  "!= === ++ <= => -> /// 0011 | O0 I1li",
  "- [x] **café** · [O1l](a_b.md) `id` · end",
  "− - ⌃ ⊤ ⑂ ▌││",
  "╭─╮ │╰─╯ ░✻ ⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏",
  "⌘⇧P ⌥⌃⌫ ⌦ ⎋ ⏎ ⇥ ⇪ ↗ ↳ ↺ ⎿ ❯ ▶ ⏺ ✔ ✘ ⚠ ⚑ ✻ ✦ ⁂ ❦ ⌁ ◧ ◨ ▤ ❐ ✎ ◐ ◷",
  "❯ git diff --stat -> != && || // <= == === 0O 1Il │",
  "0".repeat(100),
  "I ran the full suite. Of the 124 checks, only 121 ran. Waiting for sign-off.",
]

function checkCrossbars(font: hb.Font, em: number) {
  function inset(c: string, y: number, right: boolean) {
    const id = font.nominalGlyph(c.charCodeAt(0))!
    const width = font.glyphHAdvance(id)
    const path = new Path2D(font.glyphToPath(id))
    for (let d = 0; d < width; d++) {
      if (ctx.isPointInPath(path, right ? width - 1 - d : d, y)) return d
    }
    throw Error("Missing crossbar in " + c)
  }
  for (const y of [470, 482, 493])
    for (const [i, c] of Array.from("fift").entries()) {
      const gap = inset(c, y, true) + inset("ifth"[i], y, false)
      assert(gap * 14 >= 1.25 * em, `Gap after ${c} at ${y} is ${gap}`)
    }
}

const pairAdjustments = new Map<string, number>()
for (const [left, groups] of Object.entries(kerning)) {
  for (const [right, amount] of Object.entries(groups)) {
    for (const letter of right) {
      assert(!pairAdjustments.has(left + letter), left + letter)
      pairAdjustments.set(left + letter, amount)
    }
  }
}

// For a pair that has no precomposed form, the mark still needs its
// own air above the letter, within the ascent and at zero advance.
function checkAccents(font: hb.Font) {
  for (const base of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz") {
    const ordinary = font.glyphHAdvance(font.nominalGlyph(base.codePointAt(0)!)!)
    for (const mark of "́̀̈̇̂̃̄̊̆̌̋") {
      const sample = base + mark
      const buffer = new hb.Buffer()
      buffer.addText(sample)
      buffer.guessSegmentProperties()
      hb.shape(font, buffer)
      const pos = buffer.getGlyphPositions()
      if (pos.length === 1) {
        const composed = sample.normalize("NFC")
        assert.equal(composed.length, 1, sample)
        assert.equal(font.nominalGlyph(composed.codePointAt(0)!), buffer.getGlyphInfos()[0].codepoint, sample)
        continue
      }
      assert.equal(pos.length, 2, sample)
      assert.equal(pos[0].xAdvance, ordinary, sample)
      const [letter, accent] = buffer.getGlyphInfos().map((g) => font.glyphExtents(g.codepoint)!)
      const top = pos[1].yOffset + accent.yBearing
      assert.equal(pos[1].xAdvance, 0, sample)
      if ("Ifijlrt".includes(base)) {
        const left = pos[0].xAdvance + pos[1].xOffset + accent.xBearing
        assert(left >= 10 && left + accent.width <= ordinary - 10, sample + " overhang")
      }
      assert(top <= 897, sample + " at " + top)
      assert(top + accent.height >= letter.yBearing + 20, sample + " is too close")
    }
  }
}

function checkShaping(font: hb.Font, chars: string[], names: Set<string>, fixed: boolean) {
  const nominal = (c: string) => font.nominalGlyph(c.codePointAt(0)!)!
  function shape(text: string, ...tags: string[]) {
    const buffer = new hb.Buffer()
    buffer.addText(text)
    buffer.guessSegmentProperties()
    hb.shape(
      font,
      buffer,
      tags.map((tag) => new hb.Feature(tag, 1)),
    )
    const nfc = text.normalize("NFC")
    const expected = Array.from(nfc).reduce((w, c, index) => {
      const width = tags.includes("tnum") && /[0-9]/.test(c) ? grid.cell : font.glyphHAdvance(nominal(c))
      const adjustment = fixed ? 0 : (pairAdjustments.get(nfc.slice(index, index + 2)) ?? 0)
      return w + width + adjustment
    }, 0)
    assert.equal(
      buffer.getGlyphPositions().reduce((w, p) => w + p.xAdvance, 0),
      expected,
      text,
    )
    return buffer.getGlyphInfos().map((item) => font.glyphName(item.codepoint))
  }
  const pairs = Array.from(pairAdjustments.keys()).join(" ")
  for (const text of [...samples, pairs])
    assert.deepEqual(
      shape(text),
      Array.from(text, (c) => font.glyphName(nominal(c))),
    )
  for (const c of chars)
    if (c.normalize("NFD") !== c) assert.deepEqual(shape(c.normalize("NFD")), shape(c), c)
  if (fixed) {
    assert.deepEqual(shape("a b\u00a0c", "ss01"), ["a", "space.proof", "b", "nbsp.proof", "c"])
    assert.deepEqual(shape("␣", "ss03"), ["nbsp.proof"])
    for (const token of ["7200ffff90a4FCDED0".repeat(3), "AAAA", "0", "abcdefeeeeFFFF0000"]) {
      const expected = Array.from(token, (c, i) => font.glyphName(nominal(c)) + ".p" + (i % 8))
      assert.deepEqual(shape(token + "-" + token, "ss02"), [...expected, "hyphen", ...expected])
    }
    return
  }

  checkAccents(font)
  for (const group of ["OØQ", "DÐĐ", "HĦ", "LŁĿ", "NŊ", "TŦ", "PÞ"]) {
    const widths = Array.from(group, (c) => font.glyphHAdvance(nominal(c)))
    assert.equal(new Set(widths).size, 1, group)
  }
  // A full stop is free to tuck under the last letter of a word, but
  // changing style before it must not change the width of the line.
  for (const [c, offset] of Object.entries(stops)) {
    for (const mark of [".", ","]) {
      const buffer = new hb.Buffer()
      buffer.addText(c + mark)
      buffer.guessSegmentProperties()
      hb.shape(font, buffer)
      const [left, right] = buffer.getGlyphPositions()
      assert.equal(left.xAdvance, font.glyphHAdvance(nominal(c)))
      assert.equal(right.xAdvance, font.glyphHAdvance(nominal(mark)))
      assert.equal(right.xOffset, offset)
    }
  }
  const digits = "0123456789"
  const standard = shape(digits)
  const aligned = standard.map((n) => n + ".tnum")
  assert.deepEqual(shape(digits, "tnum"), aligned)
  assert.deepEqual(shape(digits, "zero"), ["zero.feather", ...standard.slice(1)])
  for (const features of [
    ["tnum", "zero"],
    ["zero", "tnum"],
  ]) {
    assert.deepEqual(shape(digits, ...features), ["zero.tnum.feather", ...aligned.slice(1)])
  }
  for (const digit of digits) {
    assert(font.glyphHAdvance(nominal(digit)) < grid.cell)
  }
  assert(font.glyphHAdvance(nominal("1")) < font.glyphHAdvance(nominal("0")))
  const tags = ["ss04", "ss05", "ss06", "ss08", "ss09", "ss10"]
  const letters = chars.filter((c) => /\p{L}/u.test(c)).join("")
  for (const tag of tags) {
    shape(pairs, tag)
    shape(pairs, tag, "ss07")
    for (const sample of [
      "new original role",
      "étage. árbol! café",
      "a\u0301 b o-O",
      "WAV. We read YAML, AVATAR and AV1. On Wednesday, we tried WAV, CSV, JSON and XML.",
      letters,
    ]) {
      const text = sample.normalize("NFC")
      const base = shape(text)
      assert.equal(base.length, text.length)
      const full = base.map((n) => (names.has(n + "." + tag) ? n + "." + tag : n))
      assert.deepEqual(shape(text, tag), full, tag)
      assert.deepEqual(
        shape(text, tag, "ss07"),
        full.map((n, i) => (i && /\p{L}/u.test(text[i - 1]) ? base[i] : n)),
        tag,
      )
    }
    const symbols = "0123456789 !=[] → ⌘ ⇧ ⌥ ❯ ✻ ✓ ✘ ⚠ ⎿ ⣿"
    assert.deepEqual(shape(symbols, tag), shape(symbols))
    assert.deepEqual(shape("e\u0301", tag), shape("é", tag))
  }
  assert.equal(new Set(tags.map((tag) => shape("original", tag).join(" "))).size, 6)
}

let reference: Map<number, string> | undefined
let textWidths: Map<string, number> | undefined
for (const face of faces)
  for (const extension of ["ttf", "woff2"]) {
    const file = "dist/" + face.id + "." + extension
    test(file, async () => {
      const bytes = await Bun.file(file).bytes()
      const sfnt = Buffer.from(extension === "ttf" ? bytes : await decompress(bytes))
      let checksum = 0
      for (let i = 0; i < sfnt.length; i += 4) checksum = (checksum + sfnt.readUInt32BE(i)) >>> 0
      assert.equal(checksum, 0xb1b0afba, "OpenType checksum")
      const data = FontIo.readFont(FontIo.readSfntOtf(sfnt), Ot.ListGlyphStoreFactory)
      const font = new hb.Font(new hb.Face(new hb.Blob(sfnt)))
      // H plus acute has no precomposed form. It must use the mark anchors.
      const buffer = new hb.Buffer()
      buffer.addText("H\u0301")
      buffer.guessSegmentProperties()
      hb.shape(font, buffer)
      const positions = buffer.getGlyphPositions()
      assert.equal(positions.length, 2)
      assert.equal(positions[1].xAdvance, 0)
      assert.equal(positions[1].yOffset, (face.fixed ? 732 : 756) - 589)
      const cmap = new Map(Array.from(data.cmap!.unicode.entries(), ([cp, g]) => [cp, g.name!]))
      reference ??= cmap
      assert.deepEqual(cmap, reference)
      assert.equal(cmap.size, 713)
      for (let cp = 32; cp < 384; cp++) if ((cp < 127 || cp >= 160) && cp !== 173) assert(cmap.has(cp))
      for (let bits = 0; bits < 256; bits++) {
        const id = font.nominalGlyph(0x2800 + bits)
        assert(id)
        assert.equal(font.glyphToPath(id).split("M").length - 1, bits.toString(2).replaceAll("0", "").length)
      }
      const { fixed, bold, italic } = face
      assert.equal(data.glyphs.items.length, fixed ? 892 : 1838)
      assert.equal(data.post!.isFixedPitch, fixed)
      assert.equal(data.os2!.panose.bProportion, fixed ? 9 : 3)
      const name = (id: number) =>
        data.name!.records.find((r) => r.nameID === id && r.platformID === 3)?.value
      const emphasis = face.style.startsWith("Emphasis")
      assert.equal(name(1), fixed ? "Shearwater Mono" : emphasis ? "Shearwater Emphasis" : "Shearwater")
      assert.equal(name(2), emphasis ? (italic ? "Italic" : "Regular") : face.style)
      if (!fixed) {
        assert.equal(name(16), "Shearwater")
        assert.equal(name(17), face.style)
      }
      assert.equal(name(4), face.family + " " + face.style)
      assert.equal(name(6), face.id)
      assert.equal(data.os2!.usWeightClass, bold ? 700 : emphasis ? 550 : 400)
      assert.equal(data.head.macStyle, Number(bold) + 2 * Number(italic))
      const em = data.head.unitsPerEm
      const size = 13
      const cell = font.glyphHAdvance(font.nominalGlyph("│".codePointAt(0)!)!)
      assert.equal(Number(data.os2!.sCapHeight), fixed ? 675 : 715)
      assert.equal(cell * size, 8 * em)
      assert.equal(Number(data.os2!.sxHeight) * size, 7 * em)
      const chars = Array.from(cmap.keys(), (cp) => String.fromCodePoint(cp))
      const marks = new Set(chars.filter((c) => /\p{M}/u.test(c)).map((c) => cmap.get(c.charCodeAt(0))))
      const widths = new Map<string, number>()
      for (const [id, g] of data.glyphs.items.entries()) {
        const name = g.name!,
          w = font.glyphHAdvance(id),
          mark = marks.has(name) || /\.(upper|narrow)$/.test(name)
        assert(!widths.has(name), name)
        widths.set(name, w)
        assert(mark ? w === 0 : fixed ? w === cell : w > 0, name)
        const bounds = font.glyphExtents(id)!
        if (!bounds?.width) {
          assert(["space", "uni00A0", "uni2800"].includes(name), name)
          continue
        }
        const { xBearing: left, yBearing: top, width, height } = bounds
        const right = left + width,
          bottom = top + height
        assert(
          bottom >= -data.os2!.usWinDescent && bottom < top && top <= Number(data.os2!.usWinAscent),
          `${name} y ${bottom}..${top}`,
        )
        // Adjacent digits, including 77 and 22, need white between the feet and flags.
        if (!fixed && /^(zero|one|two|three|four|five|six|seven|eight|nine)$/.test(name)) {
          assert(left >= 31 && right <= w - 31, name)
        }
        if (/\.ss(08|09|10)$/.test(name)) assert(left >= 20 && right <= w - 20, name)
        const extra = !fixed && !mark ? 9 : 0
        assert(
          left >= (mark ? -cell : -extra) && right <= w + extra,
          `${name} x ${left}..${right} advance ${w}`,
        )
        assert.equal(g.horizontal.start, 0, name)
      }
      if (!fixed) {
        checkCrossbars(font, em)
        textWidths ??= widths
        assert.deepEqual(widths, textWidths)
        assert(widths.get("i")! < widths.get("n")! && widths.get("n")! < widths.get("m")!)
        for (const [name, w] of widths) if (name.includes(".tnum")) assert.equal(w, grid.cell, name)
        assert.equal(widths.get("zero.feather"), widths.get("zero"))
        for (const [name, w] of widths)
          if (name.includes(".ss")) assert.equal(w, widths.get(name.split(".ss")[0]))
      }
      // Regression for winding when a separate accent sits over a counter.
      for (const c of "OÒÓÖÔÕ") {
        const path = new Path2D(font.glyphToPath(font.nominalGlyph(c.charCodeAt(0)!)!))
        assert(!ctx.isPointInPath(path, cell / 2, em / 3), c + " has a closed counter")
      }
      checkShaping(font, chars, new Set(widths.keys()), fixed)
    })
  }
