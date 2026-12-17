import { expect, test } from "bun:test"
import { resolveTranscript, voiceSettings } from "../proof/voices.js"

import { rounds } from "../proof/match.js"

const quote = (id, part, start, text) => ({ text, quote: { id, part, start } })
const first = { id: 1, author: "owa", parts: ["I found 36 missing photos.", { text: "gallery/" }] }
const second = { id: 2, author: "bea", parts: ["Owa reported ", quote(1, 0, 8, "36 missing photos")] }
const third = { id: 3, author: "cal", parts: [quote(2, 1, 3, "missing photos")] }

test("a narrower excerpt traces through a summary all the way to the original", () => {
  const [a, b, c] = resolveTranscript([first, second, third])
  expect(a.runs[1].speaker).toBeNull()
  expect(b.runs.map((r) => r.speaker)).toEqual(["bea", "owa"])
  expect(c.runs[0]).toEqual({
    text: "missing photos",
    speaker: "owa",
    chain: [
      { id: 2, part: 1, start: 3, end: 17 },
      { id: 1, part: 0, start: 11, end: 25 },
    ],
  })
})
test("changed or unavailable originals lose attribution through every hop", () => {
  for (const original of [[], [{ ...first, parts: ["I found 37 missing photos."] }]]) {
    const all = resolveTranscript([...original, second, third])
    expect(all.at(-1).runs[0]).toEqual({ text: "missing photos", speaker: null, unlinked: true, chain: [] })
  }
})
test("no matching by content, no attributing log text and no partial graphemes", () => {
  const source = { id: 4, author: "lea", parts: ["e\u0301 and 👩‍💻"] }
  const answer = {
    id: 5,
    author: "mira",
    parts: [
      "I found 36 missing photos.",
      quote(1, 1, 0, "gallery/"),
      quote(4, 0, 0, "e"),
      quote(4, 0, 7, "👩"),
      quote(4, 0, 0, "é"),
      quote(4, 0, 0, "e\u0301"),
      quote(7, 0, 0, "later"),
    ],
  }
  const last = resolveTranscript([first, source, answer]).at(-1)
  expect(last.runs.map((r) => r.speaker)).toEqual(["mira", null, null, null, null, "lea", null])
  expect(last.runs[5].text).toBe("e\u0301")
})
test("duplicate message IDs cannot silently redirect a quote", () => {
  expect(() => resolveTranscript([first, first])).toThrow("Duplicate turn")
})
test("unknown speakers and disabled voices always use neutral text", () => {
  expect(voiceSettings("keel", "off")).toBe("normal")
  expect(voiceSettings("unknown")).toBe("normal")
  expect(voiceSettings("tide", "initials")).toBe('"ss04" 1, "ss07" 1')
  expect(voiceSettings("quill")).toBe('"ss06" 1')
})

test("the original helper defaults remain stable and stronger voices are opt-in", () => {
  expect(voiceSettings("tide", "distinct")).toBe('"ss08" 1')
  expect(voiceSettings("keel", "distinct")).toBe('"ss09" 1')
  expect(voiceSettings("quill", "distinct")).toBe('"ss10" 1')
  expect(voiceSettings("unknown", "distinct")).toBe("normal")
  expect(voiceSettings("keel")).toBe('"ss05" 1')
})
test("each voice appears once per setting, with fresh text and three choices", () => {
  const speakers = ["keel", "quill", "tide"]
  for (let i = 0; i < 10; i++) {
    const trials = rounds()
    expect(trials).toHaveLength(6)
    expect(new Set(trials.flatMap((t) => t.words)).size).toBe(12)
    for (const mode of ["full", "distinct"]) {
      expect(
        trials
          .filter((t) => t.mode === mode)
          .map((t) => t.voice)
          .sort(),
      ).toEqual(speakers)
    }
    for (const { options } of trials) expect([...options].sort()).toEqual(speakers)
  }
})
