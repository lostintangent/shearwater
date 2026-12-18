import { union, type Outline } from "../geometry/outline"

// Add less ink where two strokes meet quickly, or where counters are
// already small. A stop or comma should keep its own weight in a phrase.
const emphasisGroups = { "ijıltfr1()!?": 14, "mwaeg8s&": 16, ".,:;·…‘’“”'‚„": 10, "°": 11, "—–‐‑-": 17 }
const weightGroups = { "ijltfr1()!?": 31, mwg$80ae: 36, ".,:;·…‘’“”'‚„": 25, "°": 21, "—–‐‑-": 39 }
export function weightFor(c: string, weight: 550 | 700) {
  const groups = weight === 550 ? emphasisGroups : weightGroups
  for (const [group, amount] of Object.entries(groups)) if (group.includes(c)) return amount
  return weight === 550 ? 19 : 42
}

export function embolden(p: Outline, amount: number) {
  // Build a heavier stem than cross stroke. Keep vertical zones optically aligned.
  const [, ya, , yb] = p.bounds
  const scale = 1.42
  const frame = p.transform(1, 0, 0, scale, 0, 0)
  const outline = frame.outline(amount)
  const bold = union(frame, outline).transform(1, 0, 0, 1 / scale, 0, 0)
  const [, bot, , top] = bold.bounds
  const cy = (ya + yb) / 2
  const sy = yb - ya > 290 ? Math.min(1, (yb - ya + 4) / (top - bot)) : 1
  return bold.transform(1, 0, 0, sy, 0, cy * (1 - sy))
}
