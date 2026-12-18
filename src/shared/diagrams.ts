import { box, type Outline, type Drawings, defineGlyphs } from "../geometry/outline"

// Match the ink of the vertical line used by terminal renderers. Each pair
// shares a centerline, with a light stroke followed by a heavy stroke.
const lines = {
  "─━": "lr",
  "│┃": "ud",
  "┌┏": "rd",
  "┐┓": "ld",
  "└┗": "ru",
  "┘┛": "lu",
  "├┣": "urd",
  "┤┫": "uld",
  "┬┳": "lrd",
  "┴┻": "lru",
  "┼╋": "lrud",
}
export function addDiagrams(letters: Drawings) {
  const glyph = defineGlyphs(letters)
  for (const [i, n] of [35, 61].entries())
    for (const [pair, dirs] of Object.entries(lines)) {
      const c = pair[i]
      const parts: Outline[] = []
      if (dirs.includes("l") || dirs.includes("r")) {
        parts.push(
          box(dirs.includes("l") ? 0 : 300 - n, 330 - n, dirs.includes("r") ? 600 : 300 + n, 330 + n),
        )
      }
      if (dirs.includes("u") || dirs.includes("d")) {
        parts.push(
          box(300 - n, dirs.includes("d") ? -240 : 330 - n, 300 + n, dirs.includes("u") ? 900 : 330 + n),
        )
      }
      glyph(c, ...parts)
    }
  for (const [i, c] of Array.from("▁▂▃▄▅▆▇█", (c, i) => [i + 1, c] as const)) {
    glyph(c, box(0, -240, 600, -240 + (1140 * i) / 8))
  }
  for (const [i, c] of Array.from("▏▎▍▌▋▊▉", (c, i) => [i + 1, c] as const)) {
    glyph(c, box(0, -240, 75 * i, 900))
  }
  glyph("▀", box(0, 330, 600, 900))
  glyph("▐", box(300, -240, 600, 900))
}
