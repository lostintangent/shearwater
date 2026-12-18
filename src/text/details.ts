/** Sentence marks, baseline up. */
import { box, cut, move, path, union, Outline } from "../geometry/outline"

export function sentence() {
  const point = path(
    "M239 46Q232 63 246 84L273 111Q300 132 329 109L354 84Q375 57 354 29L330 4Q298 -21 272 3L245 28Z",
  )
  const comma = path(
    "M211 -108Q294 -45 287 11C255 11 234 33 234 64Q234 123 297 123C343 123 367 88 367 43Q367 -59 239 -146Z",
  )
  // A returning stroke on the apostrophe keeps it distinct from a straight
  // quote. Both tips point into the line, like the two sides of the nib.
  const close = path(
    "M216 492C267 525 297 570 297 608C250 604 226 622 226 661C226 706 256 731 295 731C337 731 366 700 366 646C366 576 317 513 238 460Z",
  )
  const opening = close.transform(-1, 0, 0, -1, 600, 1191)
  function pair(p: Outline) {
    return union(move(p, -95), move(p, 95))
  }
  // Two independent loops allow the diagonal to run past the lower bowl
  // and turn up under the arm. Keep both counters open when expanding.
  const ampersand = union(
    cut(
      path(
        "M211 310C145 396 117 463 117 525C117 624 192 687 294 687C381 687 436 635 436 558C436 468 366 406 257 340Z",
      ),
      path(
        "M241 389C324 449 359 486 359 558C359 607 326 638 284 638C237 638 204 603 204 551Q204 474 241 389Z",
      ),
    ),
    path(
      "M149 416L227 433C299 308 393 179 486 98Q525 60 578 56L568 3Q497 -28 427 32C328 116 218 267 149 416Z",
    ),
    path(
      "M224 384L253 341C168 290 120 236 120 174C120 89 177 48 250 48C377 48 459 168 465 300L409 306L416 350L578 365L571 316L531 311C492 110 386 -13 226 -13C97 -13 29 51 29 154C29 256 110 323 224 384Z",
    ),
  )
  return {
    "&": ampersand,
    ".": point,
    ",": comma,
    ":": union(point, move(point, 0, 366)),
    ";": union(comma, move(point, 0, 366)),
    "’": close,
    "‘": opening,
    "“": pair(opening),
    "”": pair(close),
    "„": pair(comma),
    "‚": comma,
    "·": move(point, 0, 213),
    "…": union(...[-246, 0, 246].map((i) => move(point.transform(0.95, 0, 0, 0.95, 15, 3), i))),
    "!": union(point, path("M245 665L351 686L328 207H272Z")),
    "?": union(
      move(point, -21),
      path(
        "M86 598Q163 689 295 689C418 689 482 625 482 523Q482 444 374 353Q304 298 307 216H249C242 304 255 337 324 407C365 451 384 478 384 524Q384 622 272 622Q190 622 122 546Z",
      ),
    ),
    "(": path(
      "M454 738C286 595 242 459 242 283C242 88 293 -44 454 -174L424 -213C225 -89 148 64 148 278C148 489 232 654 424 778Z",
    ),
    "-": path("M154 303L452 309V234H154Z"),
    "–": box(74, 243, 526, 300),
    "—": box(-117, 243, 717, 300),
    "'": path("M247 700L351 716L323 485H268Z"),
    "/": path("M64 -132L477 740H550L134 -132Z"),
  }
}
