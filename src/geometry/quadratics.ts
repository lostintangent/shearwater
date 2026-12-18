import { createCanvas, Path2D } from "@napi-rs/canvas"

// Skia simplifies shapes using the even-odd rule. TrueType uses nonzero
// winding, so orient outer edges clockwise and counters counterclockwise.
// An island inside a counter (the feather in zero) is an outer edge again.
const context = createCanvas(1, 1).getContext("2d")
function orient(svg: string, contours: Point[][]) {
  const paths = svg.split(/(?=M)/).map((d) => new Path2D(d))
  for (const [i, points] of contours.entries()) {
    const [start] = points
    let depth = 0
    for (const [j, path] of paths.entries()) {
      if (i !== j && context.isPointInPath(path, start.x, start.y)) depth++
    }
    let area = 0
    for (const [j, p] of points.entries()) {
      const next = points[(j + 1) % points.length]
      area += p.x * next.y - p.y * next.x
    }
    if (area > 0 !== (depth % 2 === 1)) {
      points.reverse()
      points.unshift(points.pop()!)
    }
  }
}
// Convert Skia's absolute SVG contours to TrueType quadratic segments.
// A cubic and its midpoint-matched quadratic differ by a cubic error
// with maximum magnitude |P3 - 3P2 + 3P1 - P0| / (12 sqrt(3)).
type XY = [number, number]
export type Point = { x: number; y: number; control: boolean }
const middle = ([x, y]: XY, [u, v]: XY): XY => [(x + u) / 2, (y + v) / 2]
function cubic(points: Point[], a: XY, b: XY, c: XY, d: XY) {
  const error =
    Math.hypot(d[0] - 3 * c[0] + 3 * b[0] - a[0], d[1] - 3 * c[1] + 3 * b[1] - a[1]) / (12 * Math.sqrt(3))
  // A quadratic control can protrude beyond the cubic's control box.
  // Split again if rounding would grow the glyph's side bearings.
  const x = (3 * (b[0] + c[0]) - a[0] - d[0]) / 4
  const y = (3 * (b[1] + c[1]) - a[1] - d[1]) / 4
  const within = (value: number, i: number) =>
    value >= Math.min(a[i], b[i], c[i], d[i]) - 0.01 && value <= Math.max(a[i], b[i], c[i], d[i]) + 0.01
  if (error <= 0.2 && within(x, 0) && within(y, 1)) {
    points.push({ x, y, control: true }, { x: d[0], y: d[1], control: false })
    return
  }
  const ab = middle(a, b),
    bc = middle(b, c),
    cd = middle(c, d)
  const left = middle(ab, bc),
    right = middle(bc, cd),
    mid = middle(left, right)
  cubic(points, a, ab, left, mid)
  cubic(points, mid, right, cd, d)
}

export function quadratics(svg: string) {
  const contours: Point[][] = []
  let current: Point[] = []
  let last: XY = [0, 0]
  for (const cmd of svg.matchAll(/([A-DF-Za-df-z])([^A-DF-Za-df-z]*)/g)) {
    const args = cmd[2]
      .trim()
      .split(/[\s,]+/)
      .map(Number)
    if (cmd[1] === "Z") continue
    if (args.some((n) => !Number.isFinite(n))) throw Error("Bad path: " + cmd[0])
    if (cmd[1] === "M") {
      current = []
      contours.push(current)
    }
    const end: XY = [args.at(-2)!, args.at(-1)!]
    if (cmd[1] === "C") cubic(current, last, [args[0], args[1]], [args[2], args[3]], end)
    else {
      if (!["M", "L", "Q"].includes(cmd[1])) throw Error("Unknown path command: " + cmd[1])
      if (cmd[1] === "Q") current.push({ x: args[0], y: args[1], control: true })
      current.push({ x: end[0], y: end[1], control: false })
    }
    last = end
  }
  orient(svg, contours)
  return contours.map(roundContour).filter((points) => points.length >= 3)
}

// Ink is rounded on the design grid before scaling Micro to its final em.
function roundContour(points: Point[]) {
  const result: Point[] = []
  for (const { x, y, control } of points) {
    const p = { x: Math.round(x), y: Math.round(y), control }
    const prev = result.at(-1)
    if (prev && p.x === prev.x && p.y === prev.y) {
      prev.control &&= control
    } else result.push(p)
  }
  const first = result[0],
    last = result.at(-1)
  if (last && last.x === first.x && last.y === first.y) result.pop()
  return result
}
