const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
/** Stronger speaker outlines for small text. Same advances as the original
sets, with differences across a whole line, including the common lowercase. */
import type { Drawings } from "../geometry/outline"
import { tide } from "./tide"
import { keel } from "./keel"
import { quill } from "./quill"
import type { Voice } from "./sets"
const draw = { Tide: tide, Keel: keel, Quill: quill }
export function distinct(letters: Drawings, voice: Voice, bold: boolean, italic: boolean) {
  // Build on upright forms. Apply the slope after drawing because a sloped
  // ascender needs different clearance from a dot or a short shoulder.
  const slope = (voice === "Tide" ? 0.118 : 0) + (italic ? 0.15 : 0)
  // Tide already leans. Adding the full italic slope to the capitals
  // would bring the two diagonals of AV together in Bold Italic.
  const capSlope = voice === "Tide" && italic ? 0.16 : slope
  draw[voice](letters, bold)
  for (const c of "abcdefghijklmnopqrstuvwxyzı" + uppercase) {
    let p = letters[c]
    if (/\p{Ll}/u.test(c) && voice === "Quill") {
      // A smaller body relative to ascenders and caps gives a bookish
      // silhouette. Keep the long strokes that rise above the small body.
      const sy = !"bdfhijklt".includes(c) ? 0.9 : 1
      p = p.transform(1, 0, 0, sy, 0, 0)
    }
    if (voice === "Keel") {
      // Leave light on both sides of each letter, even in a tight run.
      p = p.transform(0.91, 0, 0, 1, 27, 0)
    }
    if (slope) {
      const lean = uppercase.includes(c) ? capSlope : slope
      p = p.transform(1, 0, lean, 1, -lean * 295, 0)
    }
    letters[c] = p
  }
}
