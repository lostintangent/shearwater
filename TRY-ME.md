# Shearwater · 0.2

An experimental family for reading agent replies, Markdown documents and terminal output. This download is a preview for evaluation. No redistribution license has been selected.

## Mac

Open Font Book, choose File → Add Fonts to Current User, and select the four TTFs for the cut you want to try. Choose Text in a document app or choose Mono or Micro in your terminal’s font settings. Reopen the app if the picker was already open. Choose the system font again to undo the change. No shell, theme, or editor configuration is needed.

- **Shearwater Text at 16 or 17 pt** is proportional. Try it in a paragraph with Mono for inline commands at the same size. Each character keeps its width as the style changes.
- **Shearwater Mono at 13 pt** gives an 8 pt cell. Start here for an everyday terminal.
- **Shearwater Micro at 12 pt** gives a 7 pt cell. Start here in tight panes. Its lowercase body is the same height as Mono at 13 pt.

The families are separate because each size has its own advance. All three include Regular, Italic, Bold and Bold Italic. A different size is fine. The grid will be fractional at most other sizes.

## Web

The WOFF2 files are for browsers. The included stylesheet declares all three families. Wait for the required faces to load before constructing a Thrush view. Supply a system monospace fallback. Keep line height and text size adjustable.

With Mono or Micro in a text client, request `font-feature-settings: "ss02" 1` on a single uninterrupted hexadecimal ID to give it a four-character rhythm. Leave this off in general code. `ss01` marks spaces in shapers that preserve the distinction between U+0020 and U+00A0. Web clients should inspect the backing string and request `ss03` on the display-only U+2423 fallback for a nonbreaking space. Keep original values for editing, accessibility and copy. These optional aids need run shaping and application context. They do not apply automatically to a terminal.

## Coverage

Each style maps 421 Unicode code points. Coverage centers on printable ASCII, Latin-1 letters, Latin Extended-A, selected combining marks, review signs, math and common box and block characters. Leave CJK, emoji, other scripts, missing symbols and private icons to the host. Thrush draws its own terminal geometry. The first build is unhinted. Verify small sizes, fallback, text scaling and selection on your target devices before distribution.

The SVG mark contains a vector outline of the lowercase s from Shearwater Mono Bold.
