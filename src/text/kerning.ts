// A capital can leave a gap over the first bowl of a word. Set it once
// for all six styles and for every voice, including initials. Keep periods,
// quotes and spaces independent of the style on either side of the word.
export const kerning = {
  T: { cdeoqçèéòóø: -98, agsàáå: -76, pru: -56, wyýÿ: -36, âãäêëôõöùúûü: -32 },
  V: { acdegoqsàáåçèéòóø: -64, âãäêëôõö: -30, pruy: -24 },
  W: { acdegoqsàáåçèéòóø: -44, âãäêëôõö: -28 },
  Y: { acdegoqsàáåçèéòóø: -86, pruy: -44, âãäêëôõö: -32 },
  F: { acdegoqsàáåçèéòóø: -42, r: -18 },
  P: { adoqgàáåòóø: -22 },
  K: { cdegoqçèéòó: -26, uyw: -40 },
} as const
