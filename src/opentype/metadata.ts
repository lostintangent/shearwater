import { Ot } from "ot-builder"
import type { Face } from "../family"

export function metadata(face: Face, labels: Map<number, string>) {
  const { family, style, id, bold, italic, revision, em, fixed, units } = face
  const name = new Ot.Name.Table()
  const ids = Ot.Name.NameID
  const version = revision.toFixed(3)
  const strings = new Map<number, string>([
    [ids.LegacyFamily, family],
    [ids.LegacySubfamily, style],
    [ids.FullFontName, family + " " + style],
    [ids.PostscriptName, id],
    [ids.UniqueFontId, version + ";SHRW;" + id],
    [ids.VersionString, "Version " + version],
    [ids.Designer, "Shearwater"],
    [ids.Description, "A type family for reading technical reports, conversations and terminal output."],
    ...labels,
  ])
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
    unitsPerEm: em,
    macStyle: (bold ? 1 : 0) | (italic ? 2 : 0),
    flags: 3,
    lowestRecPPEM: 3,
  })
  const ascender = units(897),
    descender = units(-240)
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
    usWinAscent: units(900),
    usWinDescent: units(240),
    sxHeight: units(525),
    sCapHeight: units(675),
    usWeightClass: bold ? 700 : 400,
    usWidthClass: 5,
    fsSelection: 128 | (bold ? 32 : 0) | (italic ? 1 : 0) | (!bold && !italic ? 64 : 0),
    achVendID: "SHRW",
    yStrikeoutPosition: units(300),
    yStrikeoutSize: units(bold ? 74 : 55),
    fsType: 0,
    usBreakChar: 32,
    usMaxContext: 2,
  })
  os2.panose.bFamilyType = 2
  os2.panose.bProportion = fixed ? 9 : 3
  const post = Object.assign(new Ot.Post.Table(2, 0), {
    italicAngle: italic ? -9 : 0,
    underlinePosition: units(-185),
    underlineThickness: units(bold ? 70 : 58),
    isFixedPitch: fixed,
  })
  return { name, head, hhea, os2, post, maxp: Ot.Maxp.Table.TrueType() }
}
