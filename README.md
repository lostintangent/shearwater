<p align="center"><img src="https://lostintangent.github.io/shearwater/Shearwater.svg" alt="A shearwater with a lowercase s in its sea-green wing" width="240"></p>

# Shearwater

Shearwater is a pair of fonts for the moment an agent turns to answer you. **Shearwater** carries the explanation. **Shearwater Mono** carries the filenames, commands and code inside it.

[Read a reply](https://lostintangent.github.io/shearwater/#replies) · [Download the fonts](https://github.com/lostintangent/shearwater/releases/latest/download/Shearwater.zip)

## Did every request succeed?

You asked about the report. Lea asks Ada for a file. Then she turns back to you.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/replies-phone-dark.png">
  <source media="(max-width: 600px)" srcset="docs/replies-phone-light.png">
  <source media="(prefers-color-scheme: dark)" srcset="docs/replies-dark.png">
  <img src="docs/replies-light.png" alt="Lea asks Ada to save five missing IDs in retry.csv. In her reply to you, Lea explains why the report says 100% even though five requests timed out. Ada shows you two IDs. Both agents use Shearwater when answering you and system type when talking to each other.">
</picture>

Follow `retry.csv` from Lea’s note to Ada’s reply. In the first message it’s in the usual system mono. In the answer to you it’s in Shearwater Mono, drawn to sit level with the surrounding words. In the two lines of data, the first ID starts with a capital O. The second starts with a zero. Look for the feather.

In [Photos](https://lostintangent.github.io/shearwater/#photos), Owen tells Lea that the gallery is still empty. Lea quotes him in her reply to you. The words take on the type of Lea’s reply. Open the quote to read Owen’s original.

## A longer answer

[Why does the moon follow the ferry?](https://lostintangent.github.io/shearwater/#reply) Try **Replay reply** and watch the third paragraph. First the words *switch eyes* appear. A moment later they pick up a little weight. The rest of the sentence stays put.

That middle weight is **Emphasis**. Try the same sentence in **Plain** and **Bold**. I like Emphasis where I’d stress a word out loud, italic for a change of pace and Bold for a heading I’ll want to find again.

If you have a few minutes, [take the ferry at six](https://lostintangent.github.io/shearwater/#story). Look at *evenings*. The bar of the first *e* rises a little and the *g* curls back under the line.

## Use the pair

Unzip `Shearwater.zip` and open `Desktop/`. On a Mac, open the TTF files in Font Book. Install them, then pick the family in your app’s font settings. You may need to reopen the app first.

| Family | Styles | Where to start |
| --- | --- | --- |
| Shearwater | Regular, Emphasis and Bold, each with an italic | 16 or 17 pt for a reply, 19 pt for a story |
| Shearwater Mono | Regular and Bold, each with an italic | Match the prose size for inline code, or try 13 pt in a [terminal](https://lostintangent.github.io/shearwater/#terminal) |

On the web, keep the WOFF2 files beside `Web/Shearwater.css`. Give the rendered Markdown of an answer the class `shearwater-reply`. The stylesheet sets the prose, emphasis, headings and code. You choose the size, spacing and colors.

```html
<link rel="stylesheet" href="Web/Shearwater.css">
<article class="shearwater-reply">
  <p><strong>Five requests timed out.</strong> I saved all five in <code>retry.csv</code>.</p>
</article>
```

Apply the class to each answer addressed to you, even when two messages share a sender. Keep the name and recipient visible in the interface. Your own messages and the team’s conversation can stay in their usual type.

For a column of figures, turn on **Tabular figures** in Shearwater. For a feather inside the prose zero, choose **Slashed zero**. You can use either setting on its own.

Each style covers [713 characters](https://lostintangent.github.io/shearwater/#glyphs), including extended Latin letters, keyboard symbols and all 256 Braille patterns. Your app supplies fallback fonts for other scripts and emoji. The fonts are unhinted. No redistribution license has been selected for the fonts or artwork.

## One last detail

That little **s** in the bird’s wing comes straight from Shearwater Mono Bold. Every time we redraw the letter, the bird gets it too.
