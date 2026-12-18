export type Voice = "Tide" | "Keel" | "Quill"
export interface SpeakerSet {
  tag: string
  voice: Voice
  distinct: boolean
}

// ss07 is a modifier applied after any of these sets.
export const speakerSets = [
  { tag: "ss04", voice: "Tide", distinct: false },
  { tag: "ss05", voice: "Keel", distinct: false },
  { tag: "ss06", voice: "Quill", distinct: false },
  { tag: "ss08", voice: "Tide", distinct: true },
  { tag: "ss09", voice: "Keel", distinct: true },
  { tag: "ss10", voice: "Quill", distinct: true },
] as const satisfies readonly SpeakerSet[]
