# Shearwater · 0.6.1

A family for reading team conversations, Markdown documents and terminal output. No redistribution license has been selected.

Text 0.6 gives the upright a rising bar on e and an open lower loop on g. The italic has a single-storey a and a descending f. The 0.6.1 package rebuilds every face with Bun. Text is marked 0.601 and Mono and Micro are marked 0.501. Replace earlier copies to avoid duplicate family names.

## Mac

Open Font Book, choose File → Add Fonts to Current User, and select the four TTFs for the cut you want to try. Choose Text in a document app or choose Mono or Micro in your terminal’s font settings. Reopen the app if the picker was already open. Choose the system font again to undo the change. No shell, theme, or editor configuration is needed.

- **Shearwater Text at 16 or 17 pt** is proportional. Try it in a paragraph with Mono for inline commands at the same size. Each character keeps its width as the style changes.
- **Shearwater Mono at 13 pt** gives an 8 pt cell. Start here for an everyday terminal.
- **Shearwater Micro at 12 pt** gives a 7 pt cell. Start here in tight panes. Its lowercase body is the same height as Mono at 13 pt.

The families are separate because each size has its own advance. All three include Regular, Italic, Bold and Bold Italic. A different size is fine. The grid will be fractional at most other sizes.

## Web

The WOFF2 files are for browsers. The included stylesheet declares all three families. Wait for the required faces to load before constructing a Thrush view. Supply a system monospace fallback. Keep line height and text size adjustable.

With Mono or Micro in a text client, request `font-feature-settings: "ss02" 1` on a single uninterrupted hexadecimal ID to give it a four-character rhythm. Leave this off in general code. `ss01` marks spaces in shapers that preserve the distinction between U+0020 and U+00A0. Web clients should inspect the backing string and request `ss03` on the display-only U+2423 fallback for a nonbreaking space. Keep original values for editing, accessibility and copy. These optional aids need run shaping and application context. They do not apply automatically to a terminal.

## Developer symbols

Try `❯ git status`, `⎿ 3 files`, `⑂ main`, `⇧⌘P` and `⚠ Retry` in any family. For a terminal, compare `╭─╮`, `▌`, `⠋⠙⠹⠸` and `✓ ✘` against a bright and a dark background. Each file contains the same symbols, including all 256 Braille patterns. Hosts such as Thrush draw some geometry themselves. An emoji presentation or a missing character can still use a fallback.

[Explore all 713 characters](https://lostintangent.github.io/shearwater/#glyphs) by name, glyph or Unicode value. Copy character gives you the underlying character, even for a space or a combining mark.

## Speaker voices

Each Shearwater Text style has three voices. Use one OpenType stylistic set per speaker. Each voice changes the drawings inside the letters’ original widths. [Try matching replies](https://lostintangent.github.io/shearwater/#match) to compare them at chat size.

| Voice | Original | Distinct |
| --- | --- | --- |
| Tide | `ss04` · round bowls | `ss08` · flowing strokes with a forward lean |
| Keel | `ss05` · a square o | `ss09` · straight sides with clipped corners |
| Quill | `ss06` · short serifs | `ss10` · broad serifs with a smaller lowercase body |

The specimen starts with Distinct. The CSS below uses those forms. For compatibility, calling `voiceSettings(voice)` still gives the original drawings. Pass `"distinct"`, `"initials"` or `"off"` as the second argument to switch. Initials uses the original sets on word openings.

```css
.message { font-family: "Shearwater Text", system-ui, sans-serif; }
.tide { font-feature-settings: "ss08"; }
.keel { font-feature-settings: "ss09"; }
.quill { font-feature-settings: "ss10"; }
.quiet-keel { font-feature-settings: "ss05", "ss07"; }
.literal { font-family: "Shearwater Mono", monospace; font-feature-settings: normal; }
```

`ss07` keeps the speaker’s alternates on initial letters only. It requires a voice to be enabled. It operates on contiguous letters in a shaped run, so punctuation, a font change or a run boundary can start a new group. It does not split or rewrite the text.

### Linking a quotation

The included `Web/voices.js` module works without a framework. Use immutable message IDs and an explicit source selection. This example takes “36 files” from the first speaker’s sentence.

```js
import { resolveTranscript, voiceSettings } from "./Web/voices.js"

const voices = new Map([["maya", "tide"], ["lee", "keel"]])
const turns = resolveTranscript([
  { id: 1, author: "maya", parts: ["I found 36 files in ", { text: "uploads/" }, "."] },
  { id: 2, author: "lee", parts: [
    "Maya counted ",
    { text: "36 files", quote: { id: 1, part: 0, start: 8 } },
    ". I’ll verify the archive."
  ] }
])
const excerpt = turns[1].runs[1]
const span = document.createElement("span")
span.textContent = excerpt.text
span.style.fontFamily = '"Shearwater Text", system-ui'
span.style.fontFeatureSettings = voiceSettings(voices.get(excerpt.speaker), "distinct")
```

Each string is the current author’s prose. A `{ text }` object is an unvoiced literal. References use a zero-based part index and UTF-16 offset within that part. Keep each quotation within one source part. A returned `chain` lists source ranges from the nearest to the earliest. The [specimen](https://github.com/lostintangent/shearwater/blob/main/proof/transcript.js) shows how to display those ranges and the surrounding context. Recompute after updates to the authorized history. Missing sources, mismatches and cuts through a grapheme fall back to unvoiced text. The helper uses `Intl.Segmenter` to check partial ranges.

Keep names and accessible attribution visible, even when voices are off. Only accept quote metadata from the host’s selection and citation system. Check access before showing original context. Plain text cannot carry this metadata by itself. Assign the three voices by stable participant ID. Leave additional speakers neutral or let readers choose who to follow.

## Coverage

Each style maps 713 Unicode code points. Coverage centers on printable ASCII, Latin-1 letters, Latin Extended-A, selected combining marks, review signs, math and common box and block characters. Leave CJK, emoji, other scripts, missing symbols and private icons to the host. Thrush draws its own terminal geometry. The fonts are unhinted. Verify small sizes, fallback, text scaling and selection on your target devices before distribution.

The SVG mark contains a vector outline of the lowercase s from Shearwater Mono Bold.
