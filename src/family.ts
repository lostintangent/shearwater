// Both families share a baseline, an x-height and a 600-unit tabular figure width.
// At 13 pt, a tabular figure takes 8 pt and the lowercase body is 7 pt tall.
export const grid = { em: 975, cell: 600 } as const
export const families = [
  { family: "Shearwater", fixed: false, revision: 0.8 },
  { family: "Shearwater Mono", fixed: true, revision: 0.501 },
] as const

export const styles = {
  Regular: { weight: 400, italic: false },
  Bold: { weight: 700, italic: false },
  Italic: { weight: 400, italic: true },
  "Bold Italic": { weight: 700, italic: true },
  Emphasis: { weight: 550, italic: false },
  "Emphasis Italic": { weight: 550, italic: true },
} as const

export const faces = families.flatMap((cut) =>
  Object.entries(styles)
    .filter(([, traits]) => !cut.fixed || traits.weight !== 550)
    .map(([style, traits]) => ({
      ...cut,
      ...traits,
      bold: traits.weight === 700,
      style,
      id: (cut.family + "-" + style).replaceAll(" ", ""),
    })),
)
export type Face = (typeof faces)[number]
export type Weight = Face["weight"]
