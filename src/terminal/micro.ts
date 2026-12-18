import { union, type Outline } from "../geometry/outline"

// Narrow only the x axis. Reinforce stems without thickening crossbars,
// leaving edge-to-edge cells, keyboard symbols and diagrams untouched.
export function micro(name: string, ink: Outline) {
  const narrow = ink.transform(0.875, 0, 0, 1, 0, 0)
  const [left, , right] = ink.bounds
  if (!ink.hasInk || /^uni2[345]/.test(name) || left <= 7 || right >= 593) return narrow
  return union(...[-3, 0, 3].map((dx) => narrow.transform(1, 0, 0, 1, dx, 0)))
}
