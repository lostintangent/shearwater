<p align="center"><img src="proof/Shearwater.svg" alt="Shearwater" width="154"></p>

# Shearwater

A type family for reading agent replies, Markdown reports and terminal output.

[Try it in the browser](https://lostintangent.github.io/shearwater/) · [Download the fonts](https://lostintangent.github.io/shearwater/fonts/Shearwater.zip) · [Installation and coverage](TRY-ME.md)

When a reply says a deployment succeeded, was it staging or production? Switch emphasis from the summary to the evidence in the [reading sample](https://lostintangent.github.io/shearwater/#read). Try the same words in the system fonts and [Recursive](https://www.recursive.design/).

| Family | Use | Starting size |
| --- | --- | --- |
| **Text** | Paragraphs and headings. Each character keeps its width through bold and italic. | 16–17 px |
| **Mono** | Inline commands, logs and terminals. Shares its lowercase height and baseline with Text. | Same size as Text inline, or 13 px for an 8 px cell |
| **Micro** | Narrow terminal panes. Reinforced stems, a 7 px cell and the lowercase height of Mono at 13 px. | 12 px |

Each family has four styles with 421 mapped code points per style. [Review](https://lostintangent.github.io/shearwater/#review) shows optional OpenType features for inspecting hexadecimal IDs and whitespace. These need client support. Shearwater is an evaluation build. No redistribution license has been selected for the original fonts and artwork.

## Run the specimen

```sh
bun install --frozen-lockfile
bun dev
```

Open http://127.0.0.1:4833/ locally. The app serves the built files in `dist/`. The Terminal tab embeds the Thrush v0.16.2 WebGL renderer with a local in-memory data source. The editor and Tern layouts are fixtures. The scratchpad echoes text only. No shell or socket is exposed. The other tabs do not need WebGL.

## Build the static site

`bun build:site` writes an independent static site to `build/pages/shearwater/`. To check the same subpath locally, run `python3 -m http.server 4842 --bind 127.0.0.1 --directory build/pages` and open http://127.0.0.1:4842/shearwater/. The [Pages workflow](.github/workflows/specimen.yml) publishes that directory on pushes to main with changes beyond Markdown. It uses the checked-in fonts and archive. Regenerate those when the drawings change.

The comparison loads an unmodified Latin webfont from [Recursive](https://github.com/arrowtype/recursive) via Fontsource under the SIL Open Font License. The terminal uses [Thrush](https://github.com/lostintangent/thrush) under the MIT license. Both licenses ship with the site. Neither dependency is in the font download.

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

The coordinate drawings in `sources/letters.py` and `sources/repertoire.py` feed the TrueType and WOFF2 builds. The Micro cut reinforces stems and uses 1,536 units per em so 12 pt advances are exactly representable on the Mac. The archive contains the TTFs, WOFF2s, web CSS, mark and setup notes. Rebuilding the mark extracts the actual Bold s.

## Native checks

Run `swift tests/native.swift` on macOS. Fonts register for the process only. The test checks both family names, traits and widths at eight sizes.

Run `bash tests/metal.sh` on macOS 27 with a Metal device and the Swift 6.4 command line tools. The script fetches a tagged Thrush source archive into `build/metal` and links the offscreen test against its debug products. The rows report workload, family, point size, display scale, advance, baseline, first-frame uploads, glyph RGBA bytes and padded staging bytes. Repeat frames must give identical pixels and zero additional glyph uploads. The editor proofs go into `build/`.

## Browser checks

Start the specimen first. Use a headless Chromium browser with WebGL 2 enabled.

```sh
playwright-cli -s=proof open http://127.0.0.1:4833/
playwright-cli -s=proof run-code "$(cat tests/proof.js)"
playwright-cli -s=proof run-code "$(cat tests/wrap.js)"
playwright-cli -s=proof run-code "$(cat tests/matrix.js)"
playwright-cli -s=retina open --config=tests/retina.json http://127.0.0.1:4833/
playwright-cli -s=retina run-code "$(cat tests/matrix.js)"
```

`tests/atlas.js` wraps WebGL's glyph-page subimage calls for one isolated measurement page. It excludes one-row palette and integer table updates. Each result gives CSS size, scale, font key, measured advance in backing pixels, actual shelf height, upload calls, cold bytes, repeat bytes and complete text lines. Check the shelf heights at 13 px. They must be 17 at 1× and 33 at 2×. In Chromium, setting the context's device scale alone can leave the underlying pixel box at 1×. The launch argument in the second run matters.

The [layout comparison](tests/wrap.js) checks whether words change lines as emphasis changes. The design notes in the specimen include the measurements. The [reading test](https://lostintangent.github.io/shearwater/#test) compares reports in system type and Shearwater with and without bold evidence. There is a separate test for commit IDs. Each condition gets only four responses. Results stay in memory. A benefit to readers has yet to be established.
