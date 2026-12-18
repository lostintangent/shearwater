<p align="center"><img src="https://lostintangent.github.io/shearwater/Shearwater.svg" alt="A shearwater with a lowercase s in its sea-green wing" width="240"></p>

# Shearwater

Shearwater is a family of fonts for the conversations, documents and terminal windows you spend all day reading. Text is for paragraphs, Mono is for code and Micro buys you a few extra columns when you split a window.

Tucked inside Shearwater Text is a little experiment. When someone quotes you, what if your words still looked like yours?

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/voices-phone-dark.png">
  <source media="(max-width: 600px)" srcset="docs/voices-phone-light.png">
  <source media="(prefers-color-scheme: dark)" srcset="docs/voices-dark.png">
  <img src="docs/voices-light.png" alt="Mira says the restore is complete. Owen says the gallery is still empty. Lea quotes both of them, keeping Mira’s sloping letters and Owen’s square ones inside her own serif text.">
</picture>

Read Lea’s reply. Mira’s letters lean forward. Owen’s have square corners. Now [open the conversation](https://lostintangent.github.io/shearwater/#voices) and choose **Handoff**. Even in Mira’s notes, “The gallery is still empty” looks like Owen. Click the quote to see his original message and how it got there.

> 🐦 **Want to try it?** [Play with Shearwater in your browser](https://lostintangent.github.io/shearwater/) or [download all three families](https://github.com/lostintangent/shearwater/releases/latest/download/Shearwater.zip).

## Three places to try it

- **In a long reply.** [Did the fix go live?](https://lostintangent.github.io/shearwater/#read) Switch from **Summary** to **Evidence**. Suddenly the word *staging* matters quite a bit. In Shearwater Text, each letter takes up the same space in regular, bold and italic, so the emphasis can change without the next word jumping to another line.
- **In a code review.** Someone changed `O1l` to `01I`. In Shearwater Mono, zero has a little feather inside it, one has a flag and lowercase L curls at the foot. [Take a closer look](https://lostintangent.github.io/shearwater/#glyphs), or [compare two commit IDs](https://lostintangent.github.io/shearwater/#review) four characters at a time.
- **In a narrow split.** A command fits until you open another terminal beside it. [Try Mono at 13 px, then Micro at 12 px](https://lostintangent.github.io/shearwater/#terminal). In the same space that fits 70 columns of Mono, you get 80 columns of Micro. The lowercase letters stay just as tall.

## Make it yours

Unzip `Shearwater.zip` and open `Desktop/`. On a Mac, select the four TTF files for the family you want and open them in Font Book. Install them, then pick Shearwater in your app’s font settings. If the app was already open, you may need to reopen it.

| Choose | For | Start at |
| --- | --- | --- |
| Shearwater Text | Notes, Markdown and [a good long read](https://lostintangent.github.io/shearwater/#essay) | 16 or 17 pt |
| Shearwater Mono | Code, commands and an everyday terminal | 13 pt, or the same size as Text for inline code |
| Shearwater Micro | Side-by-side terminals and long logs | 12 pt |

For a website, `Web/` includes the WOFF2 files and `Shearwater.css`. The three voices above are optional styles of Shearwater Text. An app can assign them to speakers and link quotes to their sources using the included `voices.js`. You can [try matching voices by eye](https://lostintangent.github.io/shearwater/#match) with the names hidden.

Each style covers [713 characters](https://lostintangent.github.io/shearwater/#glyphs), including extended Latin letters, keyboard symbols and all 256 Braille patterns. Your app supplies fallback fonts for other scripts and emoji. No redistribution license has been selected for the fonts or artwork.

## One last detail

That little **s** in the bird’s wing comes straight from Shearwater Mono Bold. Every time we redraw the letter, the bird gets it too.
