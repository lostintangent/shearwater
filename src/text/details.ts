/** Sentence marks, baseline up. */
import { box, cut, move, union, type Outline } from "../geometry/outline"
import type { Weight } from "../family"
import { pen } from "./pen"

export function sentence(weight: Weight, italic: boolean) {
  const { draw, mix } = pen(weight)
  const point = draw(
    "M239 46Q232 63 246 84L273 111Q300 132 329 109L354 84Q375 57 354 29L330 4Q298 -21 272 3L245 28Z",
    "M226 50Q218 72 236 96L268 126Q300 151 334 124L365 94Q390 63 365 32L336 3Q298 -25 267 2L235 32Z",
  )
  const comma = draw(
    "M211 -108Q294 -45 287 11C255 11 234 33 234 64Q234 123 297 123C343 123 367 88 367 43Q367 -59 239 -146Z",
    "M203 -101Q289 -40 284 6C246 6 221 32 221 68Q221 137 296 137C351 137 380 96 380 44Q380 -63 237 -150Z",
  )
  // Tuck the descending tail under the italic dot. Its tip must clear
  // the previous letter when the whole mark moves left on the slant.
  const pause = italic
    ? draw(
        "M241 -108Q299 -43 287 11C255 11 234 33 234 64Q234 123 297 123C343 123 367 88 367 43Q367 -59 268 -146Z",
        "M239 -101Q294 -39 284 6C246 6 221 32 221 68Q221 137 296 137C351 137 380 96 380 44Q380 -63 273 -150Z",
      )
    : comma
  // The comma and the apostrophe leave the line in the same direction.
  // Keep enough air between the two strokes of an opening quotation.
  const close = draw(
    "M216 492C267 525 297 570 297 608C250 604 226 622 226 661C226 706 256 731 295 731C337 731 366 700 366 646C366 576 317 513 238 460Z",
    "M208 497C257 527 291 563 291 599C242 596 218 621 218 661C218 710 250 738 295 738C346 738 376 702 376 645C376 569 321 508 238 455Z",
  )
  const opening = close.transform(-1, 0, 0, -1, 600, 1191)
  function pair(p: Outline, half = 102) {
    return union(move(p, -half), move(p, half))
  }
  const left = draw(
    "M384 466L414 436L284 270L414 99L384 69L187 247V286Z",
    "M368 477L410 436L301 270L410 99L368 57L172 241V293Z",
  )
  const right = left.transform(-1, 0, 0, 1, 600, 0)
  // The diagonal runs out below the second counter. Opening its turn
  // in Bold leaves a little triangle of paper below the raised arm.
  const ampersand = union(
    cut(
      draw(
        "M211 310C145 396 117 463 117 531C117 634 191 704 294 704C384 704 438 647 438 567C438 474 366 406 257 340Z",
        "M195 298C123 390 95 461 95 531C95 639 181 706 295 706C395 706 459 648 459 565C459 466 379 400 264 333Z",
      ),
      draw(
        "M241 389C324 449 359 486 359 563C359 615 326 651 284 651C237 651 204 611 204 553Q204 474 241 389Z",
        "M255 392C323 449 356 492 356 563C356 614 328 646 286 646C249 646 216 610 216 554Q216 475 255 392Z",
      ),
    ),
    draw(
      "M149 416L227 433C299 308 393 179 486 98Q525 60 578 56L568 3Q497 -28 427 32C328 116 218 267 149 416Z",
      "M124 422L243 448C317 316 404 201 497 116Q538 77 585 70L571 3Q491 -34 401 33C310 104 189 263 124 422Z",
    ),
    draw(
      "M224 384L253 341C168 290 120 236 120 174C120 89 177 48 250 48C377 48 459 168 465 300L409 306L416 350L578 365L571 316L531 311C492 110 386 -13 226 -13C97 -13 29 51 29 154C29 256 110 323 224 384Z",
      "M211 392L250 339C176 293 143 239 143 179C143 98 194 55 262 55C373 55 450 164 463 290L401 298L408 353L585 371L578 310L541 305C503 105 381 -13 217 -13C87 -13 16 52 16 156C16 260 103 333 211 392Z",
    ),
  )
  const halfBar = mix(29, 37)
  return {
    "&": ampersand,
    ".": point,
    ",": pause,
    ":": union(point, move(point, 0, 366)),
    ";": union(pause, move(point, 0, 366)),
    "’": close,
    "‘": opening,
    "“": pair(opening),
    "”": pair(close),
    "„": pair(comma),
    "‚": comma,
    "‹": left,
    "›": right,
    "«": pair(left, 126),
    "»": pair(right, 126),
    "·": move(point, 0, 213),
    "…": union(...[-246, 0, 246].map((i) => move(point.transform(0.95, 0, 0, 0.95, 15, 3), i))),
    "!": union(point, draw("M245 689L351 710L328 207H272Z", "M224 684L375 714L339 223H260Z")),
    "?": union(
      move(point, -21),
      draw(
        "M86 613Q163 704 295 704C418 704 482 635 482 531Q482 448 374 353Q304 298 307 216H249C242 304 255 337 324 407C365 451 384 482 384 530Q384 638 272 638Q190 638 122 554Z",
        "M70 620Q154 706 303 706C431 706 500 634 500 531Q500 431 379 351Q314 303 320 226H240C230 307 243 346 301 411C343 456 358 488 358 532Q358 630 262 630Q178 630 119 526Z",
      ),
    ),
    "(": draw(
      "M454 738C286 595 242 459 242 283C242 88 293 -44 454 -174L424 -213C225 -89 148 64 148 278C148 489 232 654 424 778Z",
      "M465 729C307 586 263 458 263 283C263 89 316 -34 465 -163L426 -214C218 -90 129 65 129 278C129 489 227 651 426 779Z",
    ),
    "-": draw("M154 303L452 309V234H154Z", "M145 312L460 318V225H145Z"),
    "–": box(74, 272 - halfBar, 526, 272 + halfBar),
    "—": box(-117, 272 - halfBar, 717, 272 + halfBar),
    "'": draw("M247 700L351 716L323 485H268Z", "M235 700L364 720L330 479H260Z"),
    "/": draw("M64 -132L477 740H550L134 -132Z", "M49 -132L462 740H565L149 -132Z"),
  }
}
