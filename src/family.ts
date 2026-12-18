export const families = {
  Text: { cell: 600, em: 975, designEm: 975, fixed: false, revision: 0.601 },
  Mono: { cell: 600, em: 975, designEm: 975, fixed: true, revision: 0.501 },
  // 12 / 1536 is exactly representable. A fractional excess over 7pt
  // causes Thrush to allocate an extra pixel to every Micro cell.
  Micro: { cell: 525, em: 1536, designEm: 900, fixed: true, revision: 0.501 },
} as const

export const styles = {
  Regular: { bold: false, italic: false },
  Bold: { bold: true, italic: false },
  Italic: { bold: false, italic: true },
  "Bold Italic": { bold: true, italic: true },
} as const

export const faces = Object.entries(families).flatMap(([cut, metrics]) =>
  Object.entries(styles).map(([style, traits]) => ({
    ...metrics,
    ...traits,
    cut,
    style,
    family: "Shearwater " + cut,
    id: "Shearwater" + cut + "-" + style.replace(" ", ""),
    units: (n: number) => Math.round((n * metrics.em) / metrics.designEm),
  })),
)
export type Face = (typeof faces)[number]
