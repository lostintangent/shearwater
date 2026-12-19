// Turn one source-linked fragment into a display run. Only the host can
// supply the messages and ranges. Never parse citations out of Markdown.
// A quote may point through earlier quotes, but never to part of two runs.
// Segments use UTF-16 offsets within the referenced run, like DOM ranges.
export function resolveTranscript(turns) {
  const history = new Map()
  const result = []
  for (const { id, author, to, parts } of turns) {
    if (history.has(id)) throw new Error("Duplicate turn " + id)
    const runs = parts.map((part) => {
      if (typeof part === "string") return { text: part, speaker: author, chain: [] }
      const { text, quote } = part
      if (!quote) return { text, literal: true, speaker: null, chain: [] }
      const source = Number.isSafeInteger(quote.part) && history.get(quote.id)?.runs[quote.part]
      const start = quote.start
      const end = start + text.length
      if (
        !source?.speaker ||
        !text ||
        !Number.isSafeInteger(start) ||
        start < 0 ||
        source.text.slice(start, end) !== text ||
        !isBoundary(source.text, start) ||
        !isBoundary(source.text, end)
      ) {
        return { text, unlinked: true, speaker: null, chain: [] }
      }
      return {
        text,
        speaker: source.speaker,
        chain: [
          { id: quote.id, part: quote.part, start, end },
          ...source.chain.map((ref) => ({
            ...ref,
            start: ref.start + start,
            end: ref.start + end,
          })),
        ],
      }
    })
    const turn = { id, author, to, runs }
    history.set(id, turn)
    result.push(turn)
  }
  return result
}

const segmenter =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" && new Intl.Segmenter("en")
function isBoundary(text, offset) {
  if (offset === 0 || offset === text.length) return true
  return segmenter && segmenter.segment(text).containing(offset)?.index === offset
}
