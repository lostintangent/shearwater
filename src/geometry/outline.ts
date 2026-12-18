import { Path2D, PathOp, StrokeCap, StrokeJoin } from "@napi-rs/canvas"

// Immutable paths in design units, with positive y above the baseline.
// A component can be reused by several glyphs without accumulating transforms.
export class Outline {
  constructor(private readonly ink: Path2D) {}
  get bounds() {
    return this.ink.computeTightBounds()
  }
  get controlPointBounds() {
    return this.ink.getBounds()
  }
  get hasInk() {
    return this.ink.toSVGString().length !== 0
  }
  equals(other: Outline) {
    return this.ink.toSVGString() === other.ink.toSVGString()
  }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) {
    return new Outline(new Path2D(this.ink).transform({ a, b, c, d, e, f }))
  }
  combine(other: Outline, operation: PathOp) {
    return new Outline(new Path2D(this.ink).op(other.ink, operation))
  }
  outline(width: number) {
    const expanded = new Path2D(this.ink).stroke({
      width,
      cap: StrokeCap.Round,
      join: StrokeJoin.Round,
      miterLimit: 3,
    })
    return path(expanded.toSVGString())
  }
  contours() {
    return new Path2D(this.ink).simplify().toSVGString()
  }
}

export type Drawings = Record<string, Outline>
export const path = (d: string) => new Outline(new Path2D(d))
export function stroke(d: string, width: number, cap: "butt" | "round" = "butt") {
  const ink = new Path2D(d).stroke({
    width,
    cap: cap === "round" ? StrokeCap.Round : StrokeCap.Butt,
    join: StrokeJoin.Miter,
    miterLimit: 4,
  })
  return new Outline((cap === "round" ? new Path2D(ink.toSVGString()) : ink).simplify())
}
export const union = (...pieces: Outline[]) => pieces.reduce((a, b) => a.combine(b, PathOp.Union))
export const cut = (outer: Outline, inner: Outline) => outer.combine(inner, PathOp.Difference)
export const clip = (a: Outline, b: Outline) => a.combine(b, PathOp.Intersect)
export function defineGlyphs(letters: Drawings) {
  return (char: string, ...parts: (Outline | string)[]) =>
    (letters[char] = union(...parts.map((part) => (typeof part === "string" ? path(part) : part))))
}
export const box = (x: number, b: number, r: number, t: number) => path(`M${x} ${b}H${r}V${t}H${x}Z`)
export function oval(l: number, b: number, r: number, t: number, k = 0.552285) {
  const x = (l + r) / 2,
    y = (t + b) / 2
  const a = ((r - l) * k) / 2,
    h = ((t - b) * k) / 2
  return path(
    `M${x} ${t}C${x + a} ${t} ${r} ${y + h} ${r} ${y}S${x + a} ${b} ${x} ${b}S${l} ${y - h} ${l} ${y}S${x - a} ${t} ${x} ${t}Z`,
  )
}
export const dot = (x: number, y: number, r: number) => oval(x - r, y - r, x + r, y + r, 0.625)
export const mirror = (p: Outline) => p.transform(-1, 0, 0, 1, 600, 0)
export const flip = (p: Outline, h = 525) => p.transform(1, 0, 0, -1, 0, h)
export function slant(p: Outline, tilt = 0.159) {
  const ink = p.transform(1, 0, tilt, 1, -tilt * 323, 0)
  const [left, , right] = ink.controlPointBounds
  const sx = Math.min(1, 558 / Math.max(1, right - left))
  const dx = Math.max(21 - left * sx, Math.min(300 * (1 - sx), 579 - right * sx))
  return ink.transform(sx, 0, 0, 1, dx, 0)
}

export function move(p: Outline, x = 0, y = 0) {
  return p.transform(1, 0, 0, 1, x, y)
}
