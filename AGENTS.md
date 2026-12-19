# Working on Shearwater

Shearwater is a pair of fonts for Markdown that agents address to the reader. Use Shearwater for prose and Shearwater Mono for inline code and code blocks. Judge changes in an exchange where one agent writes to a teammate and then to you, as well as in a complete answer and individual glyphs. Preserve the exact underlying text, accessible names and source attribution as the appearance changes.

## Repository layout

Keep font sources in `src/`, the GitHub Pages source in `site/` and Bun scripts in `scripts/`. [The local server](scripts/serve.ts) serves the site and browser test fixtures for `bun dev`. [The site build](scripts/build.ts) produces the static files for GitHub Pages. Use TypeScript and Bun for the build. Keep generated outputs in the ignored `dist/` and `build/` directories.

[README.md](README.md) is the reader’s guide on GitHub and in the ZIP. Keep it focused on using Shearwater. The conversation images in `docs/` show the Requests conversation on the Replies tab in light and dark mode. Capture the real thread when those samples change. Keep contributor instructions here.

## Run the site

Use a Bun build with the built-in `bun check`, `bun lint` and `bun fmt` commands. CI uses Bun canary.

```sh
bun install --frozen-lockfile
bun dev
```

Open http://127.0.0.1:4833/ after Bun builds the fonts. The Terminal tab embeds [Thrush](https://github.com/lostintangent/thrush) with an in-memory data source. The editor and Tern layouts are fixtures. The scratchpad echoes text locally. There is no shell or socket. The other tabs work without WebGL. Thrush’s MIT license ships with the site.

## Build from source

`bun run verify` checks types, lint and formatting, builds the family, ZIP and site from scratch, then tests the outputs. To work on a smaller part, use these commands.

| Command | Output |
| --- | --- |
| `bun run fonts` | Ten TTFs, ten WOFF2s, the character index, bird mark and `Shearwater.zip` in `dist/` |
| `bun run build` | The fonts and a self-contained site in `build/pages/shearwater/` |
| `bun test ./tests` | Checks the built fonts, archive, shaping and source attribution |
| `bun run sheets` | Four Mono proof sheets in `build/` using the built TTFs |

### Change a letter

Start with [the roman alphabet](src/text/roman.ts). Each entry gives the natural drawing width and the pieces of the letter. For example, **n** and **h** share a shoulder. Only the height of the downstroke changes.

```ts
n: letter(548, down(81), shoulder(100)),
h: letter(548, down(81, 772), shoulder(100)),
```

Edit `shoulder` to change both arches, run `bun run fonts` and refresh the local site. For a spacing change, edit [the advance widths](src/text/spacing.ts). Drawing width and the space each letter occupies on a line can be adjusted independently. Regular and Bold have matching control points. [The pen](src/text/pen.ts) interpolates them before joining the strokes to make Emphasis. Keep the matching paths compatible. Check the **fitted** stems, counters and gaps with [the outline tests](tests/texture.test.ts). Read the story, the answer and the six words from [the word tests](tests/reading.test.ts) at small and book sizes. For changes to pair spacing, check the kerning in every style, including overlapping pairs in WAV.

| Subsystem | What it owns |
| --- | --- |
| [Family](src/family.ts) | Six reading styles and four Mono styles, design units, version numbers and file names |
| [Geometry](src/geometry) | Paths, strokes, boolean operations and conversion to oriented TrueType contours |
| [Text](src/text) | Roman letters, numerals, punctuation, cursive forms, weight and spacing |
| [Terminal](src/terminal) | Mono drawings, space markers and groups of four hex digits |
| [Shared](src/shared) | Extended Latin, accent composition, keyboard symbols, box drawing and Braille |
| [OpenType](src/opentype) | Glyph registration, metadata, mark anchors, substitution rules and binary encoding |
| [Packaging](scripts/package) | The download bundle, Unicode guide and wing cut from Mono Bold’s **s** |

Run `bun scripts/package.ts` to repack existing fonts. Other scripts can import `archive`, `characterGuide` and `makeMark` from [`scripts/package.ts`](scripts/package.ts) without writing any files.

The [GitHub workflow](.github/workflows/specimen.yml) builds and verifies each push to `main` before deploying GitHub Pages. Pushing a version tag such as `v0.6.1` builds that revision and attaches the ZIP and each TTF and WOFF2 to a [GitHub Release](https://github.com/lostintangent/shearwater/releases). Both `dist/` and `build/` stay outside Git.

## Native checks

Run `swift tests/native.swift` on macOS. Fonts register for the process only. The test checks both family names, style traits and Mono widths at eight sizes. It also checks both figure settings, kerning and stable text advances across emphasis with inline code.

Run `bash tests/metal.sh` on macOS 27 with a Metal device and the Swift 6.4 command line tools. The script fetches a tagged Thrush source archive into `build/metal` and links the offscreen test against its debug products. The rows report workload, family, point size, display scale, advance, baseline, first-frame uploads, glyph RGBA bytes and padded staging bytes. Repeat frames must give identical pixels and zero additional glyph uploads. The editor proofs go into `build/`.

## Browser checks

Start the specimen first. Use a headless Chromium browser with WebGL 2 enabled.

```sh
playwright-cli -s=site open http://127.0.0.1:4833/
playwright-cli -s=site run-code "$(cat tests/transcript.js)"
playwright-cli -s=site run-code "$(cat tests/site.js)"
playwright-cli -s=site run-code "$(cat tests/reader.js)"
playwright-cli -s=site run-code "$(cat tests/replay.js)"
playwright-cli -s=site run-code "$(cat tests/stops.js)"
playwright-cli -s=site run-code "$(cat tests/wrap.js)"
playwright-cli -s=site run-code "$(cat tests/glyphs.js)"
playwright-cli -s=site run-code "$(cat tests/matrix.js)"
playwright-cli -s=retina open --config=tests/retina.json http://127.0.0.1:4833/
playwright-cli -s=retina run-code "$(cat tests/matrix.js)"
```

`tests/atlas.js` wraps WebGL's glyph-page subimage calls for one isolated measurement page. It excludes one-row palette and integer table updates. Each result gives CSS size, scale, font key, measured advance in backing pixels, actual shelf height, upload calls, cold bytes, repeat bytes and complete text lines. Check the shelf heights at 13 px. They must be 17 at 1× and 33 at 2×. In Chromium, setting the context's device scale alone can leave the underlying pixel box at 1×. The launch argument in the second run matters.

[The reader checks](tests/reader.js) exercise direct links, settings, focus and playback. [The replay check](tests/replay.js) steps the timer through the real reply and compares each word’s visible position with the final page. Keep replay opt-in and preserve the original text, punctuation, semantic emphasis and selection after it finishes.

The [layout comparison](tests/wrap.js) checks whether words change lines as emphasis changes. Keep the research and measurements in the [design notes](docs/design.md). On the site, show what the fonts do through working examples. Keep quizzes and scoring out of the samples. The measurements describe layout. A benefit to readers has yet to be established.

## Web integration

Use `Shearwater` for prose and `Shearwater Mono` for code. The specimen imports [fonts.css](site/fonts.css). The ZIP puts that same stylesheet beside the WOFF2 files in `Web/` with their relative paths adjusted. Keep the rules scoped to `.shearwater-reply` and free of fixed sizes and color choices. Wait for the required faces to load before constructing a Thrush view. Supply a system monospace fallback. Keep line height and text size adjustable. Test selection, text scaling and fallback on target devices. The fonts are unhinted.

Request `font-weight: 550` for Emphasis. The other reading weights are 400 and 700. All three have their own italics. Preserve semantic `strong` and `em` elements when styling prose. Use `font-variant-numeric: tabular-nums` to give every digit the width of a Mono cell, and `slashed-zero` for the feather. These two features work independently. Selecting tabular widths can reflow text.

### Inspecting commands and identifiers

With Mono in a text client, request `font-feature-settings: "ss02" 1` on a single uninterrupted hexadecimal ID to give it a four-character rhythm. Leave this off in general code. `ss01` marks spaces in shapers that preserve the distinction between U+0020 and U+00A0. Web clients should inspect the backing string and request `ss03` on the display-only U+2423 fallback for a nonbreaking space. Keep original values for editing, accessibility and copy. These optional aids need run shaping and application context. They do not apply automatically to a terminal.

### Developer symbols

Try `❯ git status`, `⎿ 3 files`, `⑂ main`, `⇧⌘P` and `⚠ Retry` in any family. For a terminal, compare `╭─╮`, `▌`, `⠋⠙⠹⠸` and `✓ ✘` against a bright and a dark background. Each file contains the same symbols, including all 256 Braille patterns. Hosts such as Thrush draw some geometry themselves. An emoji presentation or a missing character can still use a fallback.

[Explore all 713 characters](https://lostintangent.github.io/shearwater/#glyphs) by name, glyph or Unicode value. Copy character gives you the underlying character, even for a space or a combining mark.

### Addressing the reader

The host knows the audience. Apply `shearwater-reply` only to the rendered Markdown body of an agent message for the reader. Decide per message, even if one avatar heads several posts. Keep names, addressees, buttons and surrounding interface type outside that body. Leave the reader’s own messages and agent handoffs in the host’s usual type. Compare with system fonts at the same size. Never infer the audience from the length, content or tone of a message.

### Linking a quotation

The [Photos conversation](site/transcript.js) uses [explicit source ranges](site/quotes.js). Each source part has a zero-based index. A reference contains an earlier immutable message ID, the part index and a UTF-16 start offset. Require an exact match within that part at grapheme boundaries. Code, changed text, missing sources and duplicate IDs cannot establish an attribution. Keep the name and link accessible in either typeface. The quoted words take the type of the surrounding message. The original keeps its own author and addressee.

In a host application, use only references from the host’s authorized selection and citation system. Recompute after a change to the underlying history. The specimen’s example data and resolver stay on the site.
