# Shearwater design notes

You can spend ten minutes reading a careful explanation and another ten seconds checking a file name. Either can change your decision. Shearwater is a type family for both kinds of attention.

An AI can write another thousand words while you’re reading these. You still get one evening. The writer owes you a page worth opening. The type should make the second paragraph as inviting as the first.

## Start with an ordinary word

Read the word “evening” slowly. The first e lifts a little, the second repeats it, and the g takes its time turning back under the word. We want a trace of the writer’s hand to carry through the whole paragraph.

The e has an eight-degree rise in its bar. The arch of n starts fine where it meets the upright and gathers weight as it comes down. The lower loop of g stays open on the left. Close that loop and “beginning” gets two little pools of ink below the line.

Now try “a fifth of a second.” In an early drawing the crossbars of f and t almost met at small sizes. We shortened the arms of both letters. The word takes the same space and the strokes are easier to pick apart.

Try “minimum”. Seven letters, a fence of vertical strokes and very little else. In Shearwater, the m has room to spread and the i takes only the space it needs. The white under each arch ought to feel related to the white between letters. Cover the dots and see how much work those two specks were doing.

A letter can be easy to recognize on its own and hard to pick out among neighbors. [Research on visual crowding](https://pubmed.ncbi.nlm.nih.gov/18217835/) describes that problem. [Chung’s spacing experiment](https://pubmed.ncbi.nlm.nih.gov/11923275/) found no additional reading speed benefit from opening the spaces beyond the standard setting. Our design choice is to tune the space around each shape. A blanket increase would also pull apart the words we’re trying to hold together.

The white space above and below a line matters too. In [a study of printed pages](https://journals.uc.edu/index.php/vl/article/view/5062), the amount of space between lines that people liked depended on the typeface. The Reading tab starts at 1.55 times the type size and lets you adjust it. Try the Essay at the size you normally read. Come back after an interruption and find the sentence you were on.

## What changes when an answer arrives

A story can be set once. An answer can take shape while you read it. Try [the reply about the moon](https://lostintangent.github.io/shearwater/#reply). In the third paragraph, “switch eyes” picks up a little weight after the reader has already seen it. The aside that follows sounds like a different person. The next heading should be easy to find when you come back looking for a number.

**Emphasis** sits between Regular and Bold. The quiet weight has to be noticeable within a sentence and still give the heading room to speak. The [letter drawings](../src/text/roman.ts) have separate Regular and Bold shapes. Emphasis comes from interpolating their control points before joining strokes. The three weights have matching italics. A cursive entry on *i*, the single-storey *a* and a longer exit from *r* change the way a phrase sounds to us.

The short values *5.7°* and *45°* nearly lost that stress at 14 px. Making every phrase heavier left little distinction between Emphasis and Bold. We strengthened the diagonal of 7, the light strokes of 3, 4 and 5, and the degree sign, then adjusted the weight of the figures separately. In “5.7°” Emphasis now has about 17% more ink than Regular, up from 12%. Bold has about 11% more than Emphasis. These are areas of the upright drawings, not perceived differences in weight.

**The paragraph gets the last word.** We set the same answer and story beside Charter at matched lowercase heights, then looked again at the letters. The capital I in “I found” and J in “JSON” had heavier stems than H. The original narrow capitals and equally spaced figures made the prose feel like a report from a terminal. The new capitals stand 715 units high on a 525-unit lowercase body in a 975-unit em. Ascenders still rise above them. The plain zero in “10,000” stays open. The narrow one takes 402 units, the zero 580. Select tabular figures for a column of totals.

In “Of the 1,024 requests”, the O once looked like the zero beside it. We had raised the capitals and kept their old widths. At 14 px the two shapes differed in width by barely a pixel. The [capitals](../src/text/capitals.ts) now have room to open out. The O in Regular spans about 680 units across the middle, the zero about 482. The upright strokes of N are lighter than the ones in H to leave room for the diagonal. Look for the difference in “JSON”.

**Check after fitting.** A stroke changes with the width of its final drawing. [The outline checks](../tests/texture.test.ts) cut across the built letters to measure stems, white spaces and the spine of *s*. On the upright *n*, the three targets are 92, 111 and 134 units. On *H*, *I* and *J* they are 101, 122 and 146. [The word checks](../tests/reading.test.ts) compare the ink across weights in *minimum, interesting, everything, remember, understanding* and *implementation*. Neither measurement can tell us whether we would like to read another page.

## Give the eye a second pleasure

You recognize a friend’s handwriting before you’ve finished a word. We’d like a page of Shearwater to feel that familiar, with a few details worth discovering up close.

[Reber, Schwarz and Winkielman](https://pubmed.ncbi.nlm.nih.gov/15582859/) proposed that ease of perception contributes to aesthetic pleasure. [Graf and Landwehr](https://pubmed.ncbi.nlm.nih.gov/28194119/) distinguish that immediate pleasure from the interest of discovering something unfamiliar. Their experiments included abstract art. Applying that distinction to a developer’s day is our bet.

Look inside Mono’s `0`. A small feather separates it from `O` when both take up exactly one column. In prose, the feather can fill the middle of a small zero until it looks much like an 8. We left it out of the default drawing and kept it available through the OpenType `zero` feature. The feather appears again beside Shearwater’s name. At the end of the essay a pair of leaves turns inward to form `❦`. Printers have long used [little ornaments](https://manuscriptsandmore.liverpool.ac.uk/o-is-for-ornament/) to give a chapter a quiet ending. This one has nothing to announce. You’re done.

## Let the shape explain the action

In the Glyphs tab, try the Developer set. The point of `❯` opens the command line. The elbow of `⎿` tucks a result under its command. The two tips of `⑂` share a root. A shortcut like `⇧⌘P` needs enough light inside the loops to read at the size of a menu. A check and a cross should still disagree when the screen loses its color.

These are ordinary Unicode characters with original drawings. The string `->` stays two keystrokes, and `--dry-run` starts with two visible hyphens. A terminal can draw its own borders, blocks or Braille. The font supplies those shapes for clients that use them. The host still owns cell widths, selection and the words beside a status sign.

## Follow a thought through a handoff

“The restore is complete.” Mira means the database. Owen is still looking at an empty gallery. Both sentences arrive in Lea’s reply. If you remember the shape of Owen’s words, can you find the observation that kept the incident open?

In [experiments with brief exposures](https://doi.org/10.1075/idj.20.3.02haz), lettering influenced people’s first impressions of a page’s emotional tone. That gives a designer a reason to be careful with voices. The speaker’s name and the link to the source carry the attribution. The lettering gives the reader a second way to follow it. A confident-looking sentence still needs evidence.

**Follow a voice.** In Voices, pick Owen or press his name in the thread. Everyone else returns to plain Shearwater. Owen’s own sentence and its quoted appearances keep the square bowls of Keel. Open the underlined words in Handoff to see the original sentence and the intervening reply. You can turn every voice off and still inspect the source.

## One alphabet, three voices

**Original** changes a small set of letters. That can be easy to miss when you’re reading a whole reply. **Distinct** changes the shape of everyday words, while keeping the same baseline and the same width for every letter. You can still apply bold or italic to emphasize a point.

- **Tide** leans forward. Its rounded strokes curl up at the end, as if the writer lifted a pen.
- **Keel** stands upright. Straight sides and clipped corners repeat through words like “checked” and “empty.”
- **Quill** has broad serifs and a smaller lowercase body. Tall stems rise above the round letters in “gallery.”

Use **Same words** to compare a line of your own at the size you read. **Initials** applies the original drawings only at the start of a run of letters. A rule in the font restores the shared drawing after another letter. It adds no spaces or hidden characters. Punctuation or a change of style can start another run. A word beginning with a shared letter can look entirely neutral.

## What the client knows

**Names always stay visible.** Give each regular participant a stable voice using their ID. Reserve the shared drawings for the reader, extra participants and unknown sources. Leave literal paths, commands, logs and identifiers alone. Never use a voice to signal authority, human authorship or permission to act.

**A quote needs a source.** The [client helper](../site/voices.js) follows explicit ranges through earlier messages. It checks the exact characters at each step and carries the first speaker through a direct quotation. A missing or changed excerpt stays readable and loses its borrowed voice. Paraphrases belong to the person writing them. The host supplies the trusted links, visible names, permissions and accessible text. The font cannot establish who said anything.

[Novels have long used type to distinguish narrators](https://zoesadokierski.com/disturbing-the-text-typographic-devices-in-literary-fiction). Shearwater’s contribution is letting a reader trace a single speaker across a conversation and a document, with control over how much of each word carries that voice.

**How we checked it.** The [browser test](../tests/transcript.js) compares word positions with voices off and on. It covers two views, seven widths, three sizes, four speaker selections and three voice settings. In Chromium and WebKit, all 504 comparisons per browser kept the same word positions to the nearest CSS pixel. The [Core Text check](../tests/native.swift) verifies glyph substitutions and line widths in all six reading styles. These are layout checks. To measure recognition, give readers a handoff and ask who observed the failure and who stopped the release. Repeat with names and links alone, and compare wrong attributions first.

## Reading a single reply

“The deployment succeeded.” A few words later, you learn that it landed on staging. Customers are still on the old build. How quickly can you tell which part of the answer matters?

**Keep the same reading size.** Shearwater shares its baseline, lowercase height and optional tabular figure widths with Mono. In a report you can read a sentence, glance at an inline version number and follow it into a log.

**Change what stands out without losing your place.** In Chat or Markdown on the Reading tab, switch from Summary to Evidence. The same words stay in the document. Only their weight changes. The chat and release notes are fictional. The essay takes its line numbers from [Tern’s review pane](https://github.com/lostintangent/tern/blob/c98da25/Sources/Tern/Review/ReviewPane.swift#L87) and uses a sample sentence. The emphasized phrases are hand-picked. A real client would need to know which evidence supports the claim and keep the facts accessible in plain text.

## What stays put

Each character in Shearwater has the same advance in all six styles. The styles share a small set of kerning pairs inside words. A whole word can change weight without moving its neighbors. Splitting a word at a pair such as the T and o in “Today” can drop that adjustment. Replacing text, removing Markdown delimiters, switching between proportional and tabular figures, changing size or falling back to another font can also move lines.

**The reply as it forms.** The full answer is there on arrival. Replay adds whole words with their punctuation and gives phrases their weight or slant several words later. [The browser test](../tests/replay.js) steps through 158 states at each of nine sizes and widths. In Chromium and WebKit on macOS, the start of each visible word matched the finished answer to within a tenth of a CSS pixel. The final selection matched the original. [Core Text](../tests/native.swift) placed 95 word starts in a passage from the same reply with extra cases for punctuation across seven sizes, 45 widths and five changes of style. All 1,575 comparisons kept the same line starts and horizontal positions. These checks cover a fixed reply with chosen emphasis. A chat client that streams arbitrary fragments can behave differently.

**Where a sentence ends.** In *Wednesday. We waited.* the italic stop follows the foot of the y. Some letters, such as T and r, leave an open space below their arms. A [positioning adjustment](../src/opentype/layout.ts) lets the full stop or comma tuck into that space without taking any width out of the line. If the italic ends just before the stop, the run can lose that adjustment. The next word starts in the same place.

The [punctuation check](../tests/stops.js) sets the end of an emphasized phrase on either side of the mark. Across five sizes, six widths, six styles and both placements, word starts held still in Chromium and WebKit when only the style changed. In a separate comparison, splitting a plain text node into spans before changing the style moved some reported horizontal positions by up to one CSS pixel in WebKit. No word changed lines. Keep the spans stable when replaying text.

**A layout check.** We measured the chat and Markdown passages at 45 content widths from 280 to 720 CSS pixels, in steps of 10, at 15, 17 and 20 px. For each layout, we compared plain text with both kinds of emphasis. Each entry counts comparisons where at least one word in a paragraph or heading changed lines, out of 540 per browser.

| Browser on Mac | Shearwater | System |
| --- | ---: | ---: |
| Chromium | 0 | 256 |
| WebKit | 0 | 240 |

The [test](../tests/wrap.js) keeps text, CSS size, line height and width constant. It counts a word by its first character’s line within its block. It uses each family’s own proportions, with its monospaced companion for inline versions. Rasterization and rounding can vary by browser. The system stack depends on the device. This test says nothing about comprehension.

## What earns a custom font its place

1. **Make a wrong character easy to describe.** Mono’s zero has a feather inside it. Capital I has two slabs, one has a sloping flag, lowercase l turns up at the foot, and the pipe extends below the line. A mathematical minus shares the plus sign’s width and center. A hyphen is shorter and lower. Try `O1l → 01I` and `− - [x]` under inverse video.
2. **Preserve the line when emphasis changes.** Each Mono letter keeps its advance across all four styles. In Mono, Italic changes the construction of a, f, i and l. There are no operator ligatures. A selected character, an error column and a cursor should always agree. Leave emoji and international fallback to the host and wide-cell accounting to Thrush.
3. **Design at the size people use.** At 13 pt, Mono gives the lowercase body seven points and the caps nine. Try the same paragraph in the terminal and in a document, then check the gaps in *minimum* and *coffee*.
4. **Let the app know what the text means.** Only apply these features to an identified run. A font cannot know what shipped or whether a command is safe. Keep the literal text, an accessible description and a way to turn the treatment off.

The [Royal Danish Academy’s letter studies](https://kglakademi.dk/da/centre-visibility-design/research-findings) inform the foot on l and the double-storey a. [Beier and Oderkerk](https://doi.org/10.1016/j.apergo.2022.103709) motivate testing open counters. Those experiments concerned letter recognition. [Wallace and colleagues](https://jdobr.es/pdf/Wallace-etal-2022-Font-Individuals.pdf) found that different readers did best with different fonts in passage reading. None of these results establishes a best coding font. That is why an option and a comparison matter.

## Meaning without changing the bytes

**Compare identifiers.** In a commit detail or build receipt, the app marks the complete hexadecimal ID. Mono’s `ss02` feature alternates four ordinary and four heavier characters from the left, without separators or extra width. Non-hex characters reset the count. Use a single shaping run and keep the start visible. Avoid the treatment when bold already denotes a change.

**Inspect an exact command.** The `ss01` feature draws a low cup for a space and a stemmed cup for a nonbreaking space. Chromium can normalize both before shaping. A client can read the original input and request a marked open-box alternate with `ss03` on a separate display layer. Preserve the original characters for selection, copying and accessibility. This covers two kinds of space. Tabs, direction controls and other invisible characters need separate handling.

**Check a command after it runs.** In an approval history, pair the proposed command with the command actually executed. Keep unchanged text quiet. Let a reader hold one key to inspect whitespace and jump through changed arguments. Report exact old and new values in words and expose them to assistive technology. Test against an ordinary word diff. Reject the extra treatment if it creates more false alarms. Never infer trust or authorship from a type style.

Shearwater uses [OpenType stylistic sets](https://learn.microsoft.com/en-us/typography/opentype/spec/features_pt#tag-ss01---ss20) as an inspection tool. [W3C’s color guidance](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) is one reason to explain a difference in words as well. These are experiments for shaped text in clients. Thrush rasterizes terminal clusters separately.

## The cost of one more pixel

[Thrush v0.16.2](https://github.com/lostintangent/thrush/releases/tag/v0.16.2) rounds column **positions** to the nearest pixel, but rounds the [glyph tile width](https://github.com/lostintangent/thrush/blob/v0.16.2/Sources/ThrushCore/Viewport/RowBuilder.swift) up. At 13 pt the Mac system mono advance was 8.036 pt. Mono measures exactly 8.

These are first-use glyph pixels in bytes, system → Shearwater, for the 94 printable non-space ASCII characters in all four styles. The repeat frame added zero glyph uploads in each case.

| Renderer and cut | 1× | 2× |
| --- | ---: | ---: |
| Metal · Mono 13 | 230,112 → 204,544 | 843,744 → 794,112 |
| WebGL · Mono 13 | 204,544 → 204,544 | 794,112 → 794,112 |

On an M4 Pro, the offscreen [Metal renderer](https://github.com/lostintangent/thrush/blob/v0.16.2/Sources/Thrush/Renderer/GlyphAtlas.swift) reported 376 first-frame uploads. The table sums their tile widths × row height × four channels. Its staging buffer still aligns each row to 256 bytes, and the allocated texture page stays the same size. The [WebGL test](https://github.com/lostintangent/thrush/blob/v0.16.2/Wasm/src/view/atlas.ts) counts glyph-page bytes passed to `texSubImage2D` in Chromium. It uses the system monospace stack as the comparison. At 14 px and 2×, Mono cost **more**, 974,592 vs 920,448 bytes. These measurements say nothing about frame rate or battery life.

## Check the smallest size

Start at the smallest sizes people actually read. [Legge and Bigelow](https://www.graphicdesign-research.com/images/LeggeBiglow-2011.pdf) describe a range over which reading speed changes little, with a sharp drop below a critical size. [Dobres and colleagues](https://jdobr.es/pdf/Dobres-etal-2016-Ergonomics-Typeface.pdf) also found that polarity and size mattered in a glance task. Both are good reasons to prove a drawing on a phone in the dark as well as on a large white page.

At 14 pixels, check the opening of e, the two white spaces inside 8 and the dot of i. Try the same words in light text on a dark background. Does anything blur together? Now read a whole paragraph. If a g looks wonderful enlarged and leaves a dark patch in “logging”, the paragraph gets the last word.

## What would earn a daily place

In [one experiment with five fonts per reader](https://shaunwallace.org/files/Readability__TOCHI.pdf#page=29), people’s favorite was their fastest 20% of the time and their slowest 20% of the time. [Beier and Larson](https://www.microsoft.com/en-us/research/wp-content/uploads/2021/06/Beier-Larson-2013-how-does-typeface-familiarity-affect-reading-performance-and-reader-preference.pdf#page=15) also found that initial dislike of unfamiliar forms could soften with exposure. We’d ask which page a reader wants to enter, what they understood and which page they still choose a week later. No study has established a reading advantage for Shearwater.

- **Block on fidelity.** One wrong copied character, clipped mark or cursor mismatch blocks rollout. Try Tern at 54 and 55 columns with `café`, its decomposed equivalent, `雪` and `01I`. The extra gutter should move only “end” down. The specimen recreates the layout in real Thrush. The actual Tern click-to-edit path remains a product test.
- **Run a real reading study.** Compare Shearwater with the native stack across matched, unfamiliar transcripts. Vary the order for each reader. Ask which build is live, what failed, and what still needs a decision. Count confident wrong answers, missed caveats and false alarms before timing correct answers. Repeat on phones and desktops, and ask about fatigue after a long report.
- **Keep the option to say no.** If the same formatting works as well in system type, keep the formatting. Offer the family as a preference only if readers consistently make better decisions or find longer sessions more comfortable without sacrificing accuracy.

Each font maps 713 Unicode characters, including printable ASCII, Latin-1 letters, Latin Extended-A, selected combining marks, keyboard and review symbols, common terminal geometry and all 256 Braille patterns. There is no full non-Latin collection, icon pack or hand hinting yet. The bird carries the Mono Bold lowercase s from this build, following the wing marks of [Tern](https://github.com/lostintangent/tern), [Thrush](https://github.com/lostintangent/thrush) and [Mutation](https://github.com/lostintangent/mutation).
