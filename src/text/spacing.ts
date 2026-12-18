// The same advances apply to every style and speaker. Tabular figures use the Mono grid.
const widths: Record<string, number> = {
  "0": 580,
  "1": 402,
  "2": 530,
  "3": 536,
  "4": 566,
  "5": 540,
  "6": 564,
  "7": 524,
  "8": 560,
  "9": 564,
  a: 556,
  b: 586,
  c: 544,
  d: 586,
  e: 568,
  f: 374,
  g: 580,
  h: 586,
  i: 266,
  j: 290,
  k: 560,
  l: 300,
  m: 870,
  n: 586,
  o: 582,
  p: 586,
  q: 586,
  r: 404,
  s: 530,
  t: 398,
  u: 586,
  v: 558,
  w: 802,
  x: 562,
  y: 560,
  z: 546,
  A: 636,
  B: 606,
  C: 606,
  D: 636,
  E: 554,
  F: 536,
  G: 634,
  H: 648,
  I: 364,
  J: 524,
  K: 598,
  L: 528,
  M: 804,
  N: 656,
  O: 648,
  P: 584,
  Q: 648,
  R: 608,
  S: 580,
  T: 570,
  U: 636,
  V: 622,
  W: 864,
  X: 596,
  Y: 596,
  Z: 568,
}
const groups: Record<string, number> = {
  " \u00a0": 296,
  ".,·‚:;": 268,
  "!¡|¦": 296,
  "'‘’": 260,
  '"“”„': 438,
  "()[]‹›": 402,
  "{}": 474,
  "?¿": 498,
  "-‐‑": 414,
  "—": 950,
  "–": 548,
  "•": 440,
  ı: 266,
  ł: 460,
  Ĳĳ: 586,
  Ł: 540,
  ø: 582,
  Ø: 648,
  æœ: 860,
  ÆŒ: 910,
  "@": 826,
  "%": 762,
  "…": 762,
  "†‡": 524,
  "°": 376,
  "¹²³": 410,
  ªº: 436,
  đ: 610,
  ŧ: 430,
  Ħ: 648,
  ĸ: 542,
  ťľ: 448,
  ß: 580,
  ŀ: 444,
}
for (const [group, width] of Object.entries(groups)) for (const char of group) widths[char] = width

export function advance(char: string) {
  return /\p{M}/u.test(char) ? 0 : (widths[char] ?? widths[char.normalize("NFD")[0]] ?? 600)
}

// Keep narrow joins and overhangs inside the space shared by all styles.
const margins: Record<string, number> = {
  "012345689": 32,
  "7": 38,
  jiılťľ: 16,
  TAVWYX: 28,
  KMZROCQS: 26,
  "&“”„": 37,
  "()!¡": 26,
  kvwxyz: 24,
  oegca: 26,
}
export function marginFor(char: string, italic: boolean) {
  const root = char.normalize("NFD")[0]
  if (italic && /[A-Z]/.test(root)) {
    if ("AR".includes(root)) return 37
    return "MOTVWXYZ".includes(root) ? 24 : 19
  }
  if (italic && root === "b") return 21
  if (char === "f") return italic ? 4 : 25
  if (root === "t" && char !== "ť") return 30
  if ("mnh".includes(root)) return italic ? 38 : 31
  if (root === "r") return italic ? 20 : 27
  if (italic && "aud".includes(root)) return 36
  if (italic && root === "s") return 28
  for (const [group, margin] of Object.entries(margins)) if (group.includes(char)) return margin
  return 14
}
