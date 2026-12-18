// Close the space under a capital's crossbar and between opposing diagonals.
// Every style and voice, including initials, shares these adjustments.
export const kerning = {
  A: { V: -142, W: -99, Y: -98, T: -92, OCGQ: -32 },
  D: { A: -42, VY: -42, W: -31, X: -34 },
  O: { A: -40, V: -47, W: -33, Y: -56, X: -36, T: -28 },
  L: { V: -104, W: -82, Y: -108, T: -87 },
  T: { A: -124, OCGQ: -32, cdeoqçèéòóø: -107, agsàáå: -83, pru: -59, wyýÿ: -36, âãäêëôõöùúûü: -32 },
  V: { A: -159, OCGQ: -45, acdegoqsàáåçèéòóø: -76, âãäêëôõö: -30, pruy: -31 },
  W: { A: -110, OCGQ: -29, acdegoqsàáåçèéòóø: -48, âãäêëôõö: -28 },
  Y: { A: -140, OCGQ: -56, acdegoqsàáåçèéòóø: -108, pruy: -52, âãäêëôõö: -32 },
  F: { A: -91, acdegoqsàáåçèéòóø: -45, r: -18 },
  P: { A: -96, adoqgàáåòóø: -24 },
  K: { OCGQ: -42, cdegoqçèéòó: -26, uyw: -40 },
} as const

// Bring punctuation under an open right side without taking space out of
// the line. A Markdown run can end before the stop or immediately after it.
export const stops = {
  T: -85,
  V: -85,
  W: -72,
  Y: -85,
  P: -84,
  F: -85,
  r: -80,
  v: -52,
  w: -53,
  y: -41,
  f: -42,
} as const
