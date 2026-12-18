<p align="center"><img src="proof/Shearwater.svg" alt="Shearwater" width="154"></p>

# Shearwater

**For long reads and one-character changes.**

Shearwater is a type family for the parts of a product you settle in to read. Text carries the paragraph. Mono takes over for a command or a file name. Micro fits a narrow terminal split.

[Try it in the browser](https://lostintangent.github.io/shearwater/) · [Download the fonts](https://lostintangent.github.io/shearwater/fonts/Shearwater.zip) · [Installation and coverage](TRY-ME.md)

**New in Text 0.6.** Type “evening” into the specimen. The bars of the two e’s rise slightly, the shoulders of the n’s start thin and the g turns back under the word. Try the same word in italic to see how the pen changes direction. The new drawing keeps the letter widths and speaker alternates from 0.5. Mono and Micro are unchanged.

**Read a whole page.** Try [The last word](https://lostintangent.github.io/shearwater/#essay) at your usual reading size. Adjust the line spacing. Shearwater Text gives each letter its own width and keeps that width through bold and italic. Mono shares its baseline and lowercase height, so an inline command sits comfortably in a sentence.

**Check one character.** A feather inside zero distinguishes `0` from `O`. The two tips of `⑂` share a root, and `⎿` turns a result under its command. The [character guide](https://lostintangent.github.io/shearwater/#glyphs) shows the drawings in context. Copy a sign or try it in another style. An ASCII operator like `->` stays two characters.

**Follow a voice.** In the [team transcript](https://lostintangent.github.io/shearwater/#voices), follow Owen’s words from his own message into Lea’s reply and Mira’s handoff. Open a quotation to see its source. Turn the voices down to word openings or off entirely. The words stay in place.

[Match voices](https://lostintangent.github.io/shearwater/#match) gives you six short comparisons without names or speaker colors. Match one sentence to a different reply. The three choices always use identical wording. The score separates the original drawings from the stronger set, **Distinct**, now selected in the specimen. Each setting gets three trials, so this is a personal comparison. Nothing gets sent or saved.

Shearwater Text includes Tide, Keel and Quill as [OpenType stylistic sets](TRY-ME.md#speaker-voices). Distinct gives Tide a forward pen stroke, Keel clipped corners and Quill high-contrast serifs. Every voice has separate bold, italic and bold italic drawings. Original keeps the quieter 0.3 shapes. The [web helper](proof/voices.js) in the download resolves explicit quotations back to their speakers. It never guesses identity from content. The transcript is a fictional example.

The [reading sample](https://lostintangent.github.io/shearwater/#read) compares summary and evidence in Shearwater and your system fonts.

| Family | Use | Starting size |
| --- | --- | --- |
| **Text** | Paragraphs and headings. Each character keeps its width through bold and italic. | 16–17 px |
| **Mono** | Inline commands, logs and terminals. Shares its lowercase height and baseline with neutral Text. | Same size as Text inline, or 13 px for an 8 px cell |
| **Micro** | Narrow terminal panes. Reinforced stems, a 7 px cell and the lowercase height of Mono at 13 px. | 12 px |

Each family has four styles with 713 mapped code points per style, including all 256 Braille patterns. [Review](https://lostintangent.github.io/shearwater/#review) shows optional OpenType features for inspecting hexadecimal IDs and whitespace. These need client support. No redistribution license has been selected for the original fonts and artwork.

## Run the specimen

```sh
bun install --frozen-lockfile
bun test tests/voices.test.js
bun dev
```

Open http://127.0.0.1:4833/ locally. The app serves the built files in `dist/`. The Terminal tab embeds the Thrush v0.16.2 WebGL renderer with a local in-memory data source. The editor and Tern layouts are fixtures. The scratchpad echoes text only. No shell or socket is exposed. The other tabs do not need WebGL.

## Build the static site

`bun build:site` writes an independent static site to `build/pages/shearwater/`. To check the same subpath locally, run `python3 -m http.server 4842 --bind 127.0.0.1 --directory build/pages` and open http://127.0.0.1:4842/shearwater/. The [Pages workflow](.github/workflows/specimen.yml) publishes that directory on pushes to main with changes beyond Markdown. It uses the checked-in fonts and archive. Regenerate those when the drawings change.

The terminal uses [Thrush](https://github.com/lostintangent/thrush) under the MIT license. Its license ships with the site. The terminal stays out of the font download.

## Regenerate

```sh
mkdir -p build
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python sources/make.py
.venv/bin/python tests/check.py
.venv/bin/python sources/pack.py
.venv/bin/python tests/sheet.py
```

The Text drawings live in `sources/roman.py` and `sources/text_details.py`. The builder in `sources/reading.py` fits them to the widths in `sources/text.py` and adds the accents. The original voice reference stays in `text.py` so changes to the default face leave the OpenType substitutions intact. The terminal drawings and shared symbols start in `sources/letters.py`, `sources/repertoire.py` and `sources/signs.py`. The Micro cut reinforces stems and uses 1,536 units per em so 12 pt advances are exactly representable on the Mac. The archive contains the TTFs, WOFF2s, web CSS, mark and setup notes. Rebuilding the mark extracts the actual Bold s.

## Native checks

Run `swift tests/native.swift` on macOS. Fonts register for the process only. The test checks all three family names, traits and widths at eight sizes for the terminal families. It also checks both settings for all three voices, word openings, and stable text advances.

Run `bash tests/metal.sh` on macOS 27 with a Metal device and the Swift 6.4 command line tools. The script fetches a tagged Thrush source archive into `build/metal` and links the offscreen test against its debug products. The rows report workload, family, point size, display scale, advance, baseline, first-frame uploads, glyph RGBA bytes and padded staging bytes. Repeat frames must give identical pixels and zero additional glyph uploads. The editor proofs go into `build/`.

## Browser checks

Start the specimen first. Use a headless Chromium browser with WebGL 2 enabled.

```sh
playwright-cli -s=proof open http://127.0.0.1:4833/
playwright-cli -s=proof run-code "$(cat tests/transcript.js)"
playwright-cli -s=proof run-code "$(cat tests/proof.js)"
playwright-cli -s=proof run-code "$(cat tests/wrap.js)"
playwright-cli -s=proof run-code "$(cat tests/glyphs.js)"
playwright-cli -s=proof run-code "$(cat tests/matrix.js)"
playwright-cli -s=retina open --config=tests/retina.json http://127.0.0.1:4833/
playwright-cli -s=retina run-code "$(cat tests/matrix.js)"
```

`tests/atlas.js` wraps WebGL's glyph-page subimage calls for one isolated measurement page. It excludes one-row palette and integer table updates. Each result gives CSS size, scale, font key, measured advance in backing pixels, actual shelf height, upload calls, cold bytes, repeat bytes and complete text lines. Check the shelf heights at 13 px. They must be 17 at 1× and 33 at 2×. In Chromium, setting the context's device scale alone can leave the underlying pixel box at 1×. The launch argument in the second run matters.

The [layout comparison](tests/wrap.js) checks whether words change lines as emphasis changes. The design notes in the specimen include the measurements. The [reading test](https://lostintangent.github.io/shearwater/#test) compares reports in system type and Shearwater with and without bold evidence. There is a separate test for commit IDs. Each condition gets only four responses. Results stay in memory. A benefit to readers has yet to be established.
