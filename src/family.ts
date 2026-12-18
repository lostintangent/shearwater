// Both families share a baseline, an x-height and a 600-unit figure width.
// At 13 pt, a figure takes 8 pt and the lowercase body is 7 pt tall.
export const grid = { em: 975, cell: 600 } as const
export const families = [
  { family: "Shearwater", fixed: false, revision: 0.602 },
  { family: "Shearwater Mono", fixed: true, revision: 0.501 },
] as const

export const styles = {
  Regular: { bold: false, italic: false },
  Bold: { bold: true, italic: false },
  Italic: { bold: false, italic: true },
  "Bold Italic": { bold: true, italic: true },
} as const

export const faces = families.flatMap((cut) =>
  Object.entries(styles).map(([style, traits]) => ({
    ...cut,
    ...traits,
    style,
    id: (cut.family + "-" + style).replaceAll(" ", ""),
  })),
)
export type Face = (typeof faces)[number]
