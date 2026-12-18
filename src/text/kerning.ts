// Close the space under a capital's crossbar and between opposing diagonals.
// Every style and voice, including initials, shares these adjustments. Leave
// periods, quotes and spaces independent of the style of the adjacent word.
export const kerning = {
  A: { V: -78, W: -54, Y: -74, T: -38 },
  L: { V: -60, W: -46, Y: -72, T: -48 },
  T: { A: -76, cdeoqçèéòóø: -98, agsàáå: -76, pru: -56, wyýÿ: -36, âãäêëôõöùúûü: -32 },
  V: { A: -94, OCG: -28, acdegoqsàáåçèéòóø: -64, âãäêëôõö: -30, pruy: -24 },
  W: { A: -68, OCG: -21, acdegoqsàáåçèéòóø: -44, âãäêëôõö: -28 },
  Y: { A: -86, OCG: -42, acdegoqsàáåçèéòóø: -86, pruy: -44, âãäêëôõö: -32 },
  F: { A: -48, acdegoqsàáåçèéòóø: -42, r: -18 },
  P: { A: -60, adoqgàáåòóø: -22 },
  K: { OCG: -37, cdegoqçèéòó: -26, uyw: -40 },
} as const
