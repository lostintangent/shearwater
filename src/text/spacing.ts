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
  A: 700,
  B: 654,
  C: 705,
  D: 745,
  E: 612,
  F: 586,
  G: 742,
  H: 722,
  I: 370,
  J: 515,
  K: 685,
  L: 577,
  M: 918,
  N: 744,
  O: 764,
  P: 620,
  Q: 764,
  R: 680,
  S: 597,
  T: 646,
  U: 734,
  V: 698,
  W: 970,
  X: 690,
  Y: 674,
  Z: 629,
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
  Ĳ: 744,
  ĳ: 586,
  ŁĿ: 577,
  ø: 582,
  Ø: 764,
  æœ: 860,
  ÆŒ: 1010,
  "@": 826,
  "%": 762,
  "…": 762,
  "†‡": 524,
  "°": 376,
  "¹²³": 410,
  ªº: 436,
  đ: 610,
  ŧ: 430,
  Ħ: 722,
  ÐĐ: 745,
  Ŧ: 646,
  Ŋ: 744,
  Þ: 620,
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
  KMZROØCQS: 26,
  "&“”„": 37,
  "()!¡": 26,
  kvwxyz: 24,
  oegca: 26,
}
export function marginFor(char: string, italic: boolean) {
  const root = char.normalize("NFD")[0]
  if (italic && "OQØ".includes(root)) return 30
  if (italic && /\p{Lu}/u.test(root)) return 8
  if (italic && root === "b") return 21
  if (char === "f") return italic ? 4 : 25
  if (root === "t" && char !== "ť") return 30
  if ("mnh".includes(root)) return italic ? 38 : 31
  if (root === "r") return italic ? 13 : 27
  if (italic && root === "d") return 22
  if (italic && "au".includes(root)) return 36
  if (italic && root === "s") return 28
  for (const [group, margin] of Object.entries(margins)) if (group.includes(char)) return margin
  return 14
}
