import { Ot } from "ot-builder"
import { grid, type Face } from "../family"

export function metadata(face: Face, labels: Map<number, string>) {
  const { family, style, id, bold, italic, revision, fixed, weight } = face
  const emphasis = weight === 550
  const name = new Ot.Name.Table()
  const ids = Ot.Name.NameID
  const version = revision.toFixed(3)
  const strings = new Map<number, string>([
    [ids.LegacyFamily, emphasis ? family + " Emphasis" : family],
    [ids.LegacySubfamily, emphasis ? (italic ? "Italic" : "Regular") : style],
    [ids.FullFontName, family + " " + style],
    [ids.PostscriptName, id],
    [ids.UniqueFontId, version + ";SHRW;" + id],
    [ids.VersionString, "Version " + version],
    [ids.Designer, "Shearwater"],
    [
      ids.Description,
      fixed
        ? "A type family for reading technical reports, conversations and terminal output."
        : "A reading face for Markdown replies from agents, paired with Shearwater Mono for code.",
    ],
    ...labels,
  ])
  // Keep the intermediate pair in its own legacy four-style group, but
  // show all six faces together to typographic-family-aware applications.
  if (!fixed) {
    strings.set(ids.PreferredFamily, family)
    strings.set(ids.PreferredSubfamily, style)
  }
  for (const [nameID, value] of strings) {
    name.records.push(
      { platformID: 1, encodingID: 0, languageID: 0, nameID, value: Buffer.from(value, "ascii") },
      { platformID: 3, encodingID: 1, languageID: 0x409, nameID, value },
    )
  }
  const timestamp = new Date("2026-12-17T00:00:00Z")
  const head = Object.assign(new Ot.Head.Table(), {
    created: timestamp,
    modified: timestamp,
    fontRevision: revision,
    unitsPerEm: grid.em,
    macStyle: (bold ? 1 : 0) | (italic ? 2 : 0),
    flags: 3,
    lowestRecPPEM: 3,
  })
  const ascender = 897,
    descender = -240
  const hhea = Object.assign(new Ot.MetricHead.Hhea(), {
    ascender,
    descender,
    lineGap: 0,
    caretSlopeRise: 1000,
    caretSlopeRun: italic ? 159 : 0,
  })
  const os2 = Object.assign(new Ot.Os2.Table(4), {
    sTypoAscender: ascender,
    sTypoDescender: descender,
    sTypoLineGap: 0,
    usWinAscent: 900,
    usWinDescent: 240,
    sxHeight: 525,
    sCapHeight: fixed ? 675 : 715,
    usWeightClass: weight,
    usWidthClass: 5,
    fsSelection: 128 | (bold ? 32 : 0) | (italic ? 1 : 0) | (!bold && !italic ? 64 : 0),
    achVendID: "SHRW",
    yStrikeoutPosition: 300,
    yStrikeoutSize: bold ? 74 : emphasis ? 64 : 55,
    fsType: 0,
    usBreakChar: 32,
    usMaxContext: 2,
  })
  os2.panose.bFamilyType = 2
  os2.panose.bProportion = fixed ? 9 : 3
  const post = Object.assign(new Ot.Post.Table(2, 0), {
    italicAngle: italic ? -9 : 0,
    underlinePosition: -185,
    underlineThickness: bold ? 70 : emphasis ? 64 : 58,
    isFixedPitch: fixed,
  })
  return { name, head, hhea, os2, post, maxp: Ot.Maxp.Table.TrueType() }
}
