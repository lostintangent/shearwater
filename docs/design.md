# Shearwater design notes

You can spend ten minutes reading a careful explanation and another ten seconds checking a file name. Either can change your decision. Shearwater is a type family for both kinds of attention.

An AI can write another thousand words while you’re reading these. You still get one evening. The writer owes you a page worth opening. The type should make the second paragraph as inviting as the first.

## Start with an ordinary word

Read the word “evening” slowly. The first e lifts a little, the second repeats it, and the g takes its time turning back under the word. In Shearwater Text 0.6 we wanted a trace of the writer’s hand to carry through the whole paragraph.

The e has an eight-degree rise in its bar. The arch of n starts fine where it meets the upright and gathers weight as it comes down. The lower loop of g stays open on the left. Close that loop and “beginning” gets two little pools of ink below the line.

Now try “a fifth of a second.” In an early drawing the crossbars of f and t almost met at small sizes. We shortened the arms of both letters. The word takes the same space and the strokes are easier to pick apart.

Try “minimum”. Seven letters, a fence of vertical strokes and very little else. In Text, the m has room to spread and the i takes only the space it needs. The white under each arch ought to feel related to the white between letters. Cover the dots and see how much work those two specks were doing.

A letter can be easy to recognize on its own and hard to pick out among neighbors. [Research on visual crowding](https://pubmed.ncbi.nlm.nih.gov/18217835/) describes that problem. [Chung’s spacing experiment](https://pubmed.ncbi.nlm.nih.gov/11923275/) found no additional reading speed benefit from opening the spaces beyond the standard setting. Our design choice is to tune the space around each shape. A blanket increase would also pull apart the words we’re trying to hold together.

The white space above and below a line matters too. In [a study of printed pages](https://journals.uc.edu/index.php/vl/article/view/5062), the amount of space between lines that people liked depended on the typeface. The Reading tab starts at 1.55 times the type size and lets you adjust it. Try the Essay at the size you normally read. Come back after an interruption and find the sentence you were on.

## Give the eye a second pleasure

You recognize a friend’s handwriting before you’ve finished a word. We’d like a page of Shearwater to feel that familiar, with a few details worth discovering up close.

[Reber, Schwarz and Winkielman](https://pubmed.ncbi.nlm.nih.gov/15582859/) proposed that ease of perception contributes to aesthetic pleasure. [Graf and Landwehr](https://pubmed.ncbi.nlm.nih.gov/28194119/) distinguish that immediate pleasure from the interest of discovering something unfamiliar. Their experiments included abstract art. Applying that distinction to a developer’s day is our bet.

Look inside `0`. A small feather separates it from `O`, even when the two take up exactly the same space. The feather appears again beside Shearwater’s name. At the end of the essay a pair of leaves turns inward to form `❦`. Printers have long used [little ornaments](https://manuscriptsandmore.liverpool.ac.uk/o-is-for-ornament/) to give a chapter a quiet ending. This one has nothing to announce. You’re done.

## Let the shape explain the action

In the Glyphs tab, try the Developer set. The point of `❯` opens the command line. The elbow of `⎿` tucks a result under its command. The two tips of `⑂` share a root. A shortcut like `⇧⌘P` needs enough light inside the loops to read at the size of a menu. A check and a cross should still disagree when the screen loses its color.

These are ordinary Unicode characters with original drawings. The string `->` stays two keystrokes, and `--dry-run` starts with two visible hyphens. A terminal can draw its own borders, blocks or Braille. The font supplies those shapes for clients that use them. The host still owns cell widths, selection and the words beside a status sign.

## Follow a thought through a handoff

“The restore is complete.” Mira means the database. Owen is still looking at an empty gallery. Both sentences arrive in Lea’s reply. If you remember the shape of Owen’s words, can you find the observation that kept the incident open?

In [experiments with brief exposures](https://doi.org/10.1075/idj.20.3.02haz), lettering influenced people’s first impressions of a page’s emotional tone. That gives a designer a reason to be careful with voices. The speaker’s name and the link to the source carry the attribution. The lettering gives the reader a second way to follow it. A confident-looking sentence still needs evidence.

**Follow a voice.** In Voices, pick Owen or press his name in the thread. Everyone else returns to plain Shearwater Text. Owen’s own sentence and its quoted appearances keep the square bowls of Keel. Open the underlined words in Handoff to see the original sentence and the intervening reply. You can turn every voice off and still inspect the source.

## One alphabet, three voices

**Original** changes a small set of letters. That can be easy to miss when you’re reading a whole reply. **Distinct** changes the shape of everyday words, while keeping the same baseline and the same width for every letter. You can still apply bold or italic to emphasize a point.

- **Tide** leans forward. Its rounded strokes curl up at the end, as if the writer lifted a pen.
- **Keel** stands upright. Straight sides and clipped corners repeat through words like “checked” and “empty.”
- **Quill** has broad serifs and a smaller lowercase body. Tall stems rise above the round letters in “gallery.”

**Try Match voices.** Read one sentence and pick which of three replies uses the same lettering. The replies repeat a different sentence, so their wording gives nothing away. The order changes on each trial. You get a separate score for Original and Distinct, with one trial per voice in each setting. That’s a quick visual comparison. Following a speaker over a long conversation takes more than matching two short lines.

Use **Same words** to compare a line of your own at the size you read. **Initials** applies the original drawings only at the start of a run of letters. A rule in the font restores the shared drawing after another letter. It adds no spaces or hidden characters. Punctuation or a change of style can start another run. A word beginning with a shared letter can look entirely neutral.

## What the client knows

**Names always stay visible.** Give each regular participant a stable voice using their ID. Reserve the shared drawings for the reader, extra participants and unknown sources. Leave literal paths, commands, logs and identifiers alone. Never use a voice to signal authority, human authorship or permission to act.

**A quote needs a source.** The [client helper](../site/voices.js) follows explicit ranges through earlier messages. It checks the exact characters at each step and carries the first speaker through a direct quotation. A missing or changed excerpt stays readable and loses its borrowed voice. Paraphrases belong to the person writing them. The host supplies the trusted links, visible names, permissions and accessible text. The font cannot establish who said anything.

[Novels have long used type to distinguish narrators](https://zoesadokierski.com/disturbing-the-text-typographic-devices-in-literary-fiction). Shearwater’s contribution is letting a reader trace a single speaker across a conversation and a document, with control over how much of each word carries that voice.

**How we checked it.** The [browser test](../tests/transcript.js) compares word positions with voices off and on. It covers two views, seven widths, three sizes, four speaker selections and three voice settings. In Chromium and WebKit, all 504 comparisons per browser kept the same word positions to the nearest CSS pixel. The [Core Text check](../tests/native.swift) verifies glyph substitutions and line widths in all four styles. These are layout checks. To measure recognition, give readers a handoff and ask who observed the failure and who stopped the release. Repeat with names and links alone, and compare wrong attributions first.

## Reading a single reply

“The deployment succeeded.” A few words later, you learn that it landed on staging. Customers are still on the old build. How quickly can you tell which part of the answer matters?

**Keep the same reading size.** Shearwater Text shares its baseline, lowercase height and figure widths with Mono. In a report you can read a sentence, glance at an inline version number and follow it into a log. Micro fits a tighter terminal when every column counts.

**Change what stands out without losing your place.** On the Reading tab, switch from Summary to Evidence. The same words stay in the document. Only their weight changes. The chat and release notes are fictional. The essay takes its line numbers from [Tern’s review pane](https://github.com/lostintangent/tern/blob/c98da25/Sources/Tern/Review/ReviewPane.swift#L87) and uses a sample sentence. The emphasized phrases are hand-picked. A real client would need to know which evidence supports the claim and keep the facts accessible in plain text.

## What stays put

Each Text character has the same advance in Regular, Italic, Bold and Bold Italic. A bold word can keep its place when a chat client finishes formatting a reply. Replacing text, removing Markdown delimiters, changing size or switching to a fallback font can still move lines.

**A layout check.** We measured the chat and Markdown passages at 45 content widths from 280 to 720 CSS pixels, in steps of 10, at 15, 17 and 20 px. For each layout, we compared plain text with both kinds of emphasis. Each entry counts comparisons where at least one word in a paragraph or heading changed lines, out of 540 per browser.

| Browser on Mac | Shearwater | System |
| --- | ---: | ---: |
| Chromium | 0 | 256 |
| WebKit | 0 | 240 |

The [test](../tests/wrap.js) keeps text, CSS size, line height and width constant. It counts a word by its first character’s line within its block. It uses each family’s own proportions, with its monospaced companion for inline versions. Rasterization and rounding can vary by browser. The system stack depends on the device. This test says nothing about comprehension.

## What earns a custom font its place

1. **Make a wrong character easy to describe.** Zero has a feather inside it. Capital I has two slabs, one has a sloping flag, lowercase l turns up at the foot, and the pipe extends below the line. A mathematical minus shares the plus sign’s width and center. A hyphen is shorter and lower. Try `O1l → 01I` and `− - [x]` under inverse video.
2. **Preserve the line when emphasis changes.** Each letter keeps its advance across the four styles of a cut. In Mono, Italic changes the construction of a, f, i and l. There are no operator ligatures. A selected character, an error column and a cursor should always agree. Leave emoji and international fallback to the host and wide-cell accounting to Thrush.
3. **Design at the size people use.** Mono at 13 and Micro at 12 both give the lowercase body seven points and the caps nine. Micro narrows the cell and reinforces thin stems. In 560 pt of usable width you can fit 70 Mono or 80 Micro cells at these sizes. The price is less air in m and w. Test long sessions and dark themes before choosing density.
4. **Let the app know what the text means.** Only apply these features to an identified run. A font cannot know what shipped or whether a command is safe. Keep the literal text, an accessible description and a way to turn the treatment off.

The [Royal Danish Academy’s letter studies](https://kglakademi.dk/da/centre-visibility-design/research-findings) inform the foot on l and the double-storey a. [Beier and Oderkerk](https://doi.org/10.1016/j.apergo.2022.103709) motivate testing open counters. Those experiments concerned letter recognition. [Wallace and colleagues](https://jdobr.es/pdf/Wallace-etal-2022-Font-Individuals.pdf) found that different readers did best with different fonts in passage reading. None of these results establishes a best coding font. That is why an option and a comparison matter.

## Meaning without changing the bytes

**Compare identifiers.** In a commit detail or build receipt, the app marks the complete hexadecimal ID. The Mono and Micro `ss02` feature alternates four ordinary and four heavier characters from the left, without separators or extra width. Non-hex characters reset the count. Use a single shaping run and keep the start visible. Avoid the treatment when bold already denotes a change. The specimen’s Reveal action compares actual code points independently.

**Inspect an exact command.** The `ss01` feature draws a low cup for a space and a stemmed cup for a nonbreaking space. Chromium can normalize both before shaping. The specimen reads the original input and requests a marked open-box alternate with `ss03` on a separate, nonselectable display layer. The input, clipboard and difference report retain the original characters. This covers two kinds of space. Tabs, direction controls and other invisible characters need separate handling.

**Check a command after it runs.** In an approval history, pair the proposed command with the command actually executed. Keep unchanged text quiet. Let a reader hold one key to inspect whitespace and jump through changed arguments. Report exact old and new values in words and expose them to assistive technology. Test against an ordinary word diff. Reject the extra treatment if it creates more false alarms. Never infer trust or authorship from a type style.

Shearwater uses [OpenType stylistic sets](https://learn.microsoft.com/en-us/typography/opentype/spec/features_pt#tag-ss01---ss20) as an inspection tool. [W3C’s color guidance](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) is one reason the result also has a textual explanation. These are experiments for shaped text in clients. Thrush rasterizes terminal clusters separately.

## The cost of one more pixel

[Thrush v0.16.2](https://github.com/lostintangent/thrush/releases/tag/v0.16.2) rounds column **positions** to the nearest pixel, but rounds the [glyph tile width](https://github.com/lostintangent/thrush/blob/v0.16.2/Sources/ThrushCore/Viewport/RowBuilder.swift) up. At 13 pt the Mac system mono advance was 8.036 pt. Mono measures exactly 8. Micro uses 896 units in a 1,536-unit em so Core Text returns exactly 7 at 12 pt. An earlier mathematically equivalent build returned just over 7 and lost the benefit.

These are first-use glyph pixels in bytes, system → Shearwater, for the 94 printable non-space ASCII characters in all four styles. The repeat frame added zero glyph uploads in each case.

| Renderer and cut | 1× | 2× |
| --- | ---: | ---: |
| Metal · Mono 13 | 230,112 → 204,544 | 843,744 → 794,112 |
| Metal · Micro 12 | 180,480 → 157,920 | 699,360 → 652,736 |
| WebGL · Mono 13 | 204,544 → 204,544 | 794,112 → 794,112 |
| WebGL · Micro 12 | 180,480 → 157,920 | 699,360 → 652,736 |

On an M4 Pro, the offscreen [Metal renderer](https://github.com/lostintangent/thrush/blob/v0.16.2/Sources/Thrush/Renderer/GlyphAtlas.swift) reported 376 first-frame uploads. The table sums their tile widths × row height × four channels. Its staging buffer still aligns each row to 256 bytes, and the allocated texture page stays the same size. The [WebGL test](https://github.com/lostintangent/thrush/blob/v0.16.2/Wasm/src/view/atlas.ts) counts glyph-page bytes passed to `texSubImage2D` in Chromium. It uses the system monospace stack as the comparison. At 14 px and 2×, Mono cost **more**, 974,592 vs 920,448 bytes. These measurements say nothing about frame rate or battery life.

## Check the smallest size

Start at the smallest sizes people actually read. [Legge and Bigelow](https://www.graphicdesign-research.com/images/LeggeBiglow-2011.pdf) describe a range over which reading speed changes little, with a sharp drop below a critical size. [Dobres and colleagues](https://jdobr.es/pdf/Dobres-etal-2016-Ergonomics-Typeface.pdf) also found that polarity and size mattered in a glance task. Both are good reasons to prove a drawing on a phone in the dark as well as on a large white page.

At 14 pixels, check the opening of e, the two white spaces inside 8 and the dot of i. Try the same words in light text on a dark background. Does anything blur together? Now read a whole paragraph. If a g looks wonderful enlarged and leaves a dark patch in “logging”, the paragraph gets the last word.

## What would earn a daily place

In [one experiment with five fonts per reader](https://shaunwallace.org/files/Readability__TOCHI.pdf#page=29), people’s favorite was their fastest 20% of the time and their slowest 20% of the time. [Beier and Larson](https://www.microsoft.com/en-us/research/wp-content/uploads/2021/06/Beier-Larson-2013-how-does-typeface-familiarity-affect-reading-performance-and-reader-preference.pdf#page=15) also found that initial dislike of unfamiliar forms could soften with exposure. We’d ask which page a reader wants to enter, what they understood and which page they still choose a week later. No study has established a reading advantage for Shearwater.

- **Block on fidelity.** One wrong copied character, clipped mark or cursor mismatch blocks rollout. Try Tern at 54 and 55 columns with `café`, its decomposed equivalent, `雪` and `01I`. The extra gutter should move only “end” down. The specimen recreates the layout in real Thrush. The actual Tern click-to-edit path remains a product test.
- **Measure incorrect decisions.** Try the 16 reports. Each font gets four cases with bold evidence and four without it. Each condition has two true claims and two false ones. The twelve-pair ID test is a separate check. Scores stay in memory. Four answers per condition are only a personal trial.
- **Run a real reading study.** Compare Shearwater with the native stack across matched, unfamiliar transcripts. Vary the order for each reader. Ask which build is live, what failed, and what still needs a decision. Count confident wrong answers, missed caveats and false alarms before timing correct answers. Repeat on phones and desktops, and ask about fatigue after a long report.
- **Keep the option to say no.** If the same formatting works as well in system type, keep the formatting. Offer the family as a preference only if readers consistently make better decisions or find longer sessions more comfortable without sacrificing accuracy.

Each font maps 713 Unicode characters, including printable ASCII, Latin-1 letters, Latin Extended-A, selected combining marks, keyboard and review symbols, common terminal geometry and all 256 Braille patterns. There is no full non-Latin collection, icon pack or hand hinting yet. The bird carries the Bold lowercase s from this build, following the wing marks of [Tern](https://github.com/lostintangent/tern), [Thrush](https://github.com/lostintangent/thrush) and [Mutation](https://github.com/lostintangent/mutation).
