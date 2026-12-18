import { path, move, union, type Outline } from "../geometry/outline"
import type { Weight } from "../family"

// Each matching pair gives the Regular and Bold positions of the same
// on-curve points and handles. Interpolate before joining the strokes, so
// the counter stays open and a corner is still a corner at every weight.
export function pen(weight: Weight, emphasis = 0.46) {
  const t = weight === 400 ? 0 : weight === 550 ? emphasis : 1
  const mix = (regular: number, bold: number) => regular + t * (bold - regular)
  function draw(regular: string, bold: string) {
    if (weight === 400) return path(regular)
    if (weight === 700) return path(bold)
    const number = /-?\d+(?:\.\d+)?/g
    if (regular.replace(number, "#") !== bold.replace(number, "#")) {
      throw Error("Incompatible outlines for Emphasis\n" + regular + "\n" + bold)
    }
    const heavy = bold.match(number)!
    let i = 0
    return path(regular.replace(number, (v) => String(mix(Number(v), Number(heavy[i++])))))
  }
  return { mix, draw }
}

// Draw in the letter's natural width, centered on the shared 600-unit grid.
export function letter(width: number, ...parts: (Outline | string)[]) {
  const ink = union(...parts.map((p) => (typeof p === "string" ? path(p) : p)))
  return { width, ink: move(ink, 300 - width / 2) }
}
