import { union, type Outline } from "../geometry/outline"

const weightGroups = { "ijltfr1()!?": 31, mwg$80ae: 36, ".,:;·…‘’“”'‚„": 25, "—–‐‑-": 39 }
export function weightFor(c: string) {
  for (const [group, weight] of Object.entries(weightGroups)) if (group.includes(c)) return weight
  return 42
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
