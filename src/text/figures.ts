import { Ot } from "ot-builder"
import { grid, type Weight } from "../family"
import { box, cut, move, oval, path, union, type Drawings, type Outline } from "../geometry/outline"
import type { Glyphs } from "../opentype/glyphs"
import type { Substitutions } from "../opentype/layout"
import { advance } from "./spacing"
import { pen } from "./pen"

// A short, sloping flag for prose. Give it room to open on the tabular grid.
function one(weight: Weight, tabular: boolean) {
  const { draw } = pen(weight)
  return tabular
    ? draw(
        "M92 544L319 686L358 678Q351 630 351 542V183Q351 103 362 66L505 46V0H106V46L240 66Q251 100 251 185V566L120 497Z",
        "M81 549L339 688L386 679Q378 628 378 541V185Q378 101 390 75L515 53V0H94V53L222 75Q232 106 232 184V535L111 488Z",
      )
    : draw(
        "M143 556L323 686L366 678Q358 628 358 542V181Q358 103 368 62L458 44V0H157V44L249 62Q258 107 258 188V559L166 512Z",
        "M130 561L339 688L390 677Q382 627 382 541V181Q382 99 392 70L468 53V0H143V53L227 70Q236 110 236 190V536L153 494Z",
      )
}

// The two bowls need more light than the counter of a scaled-down zero.
function percent(weight: Weight) {
  const { draw } = pen(weight)
  const bowl = cut(
    draw(
      "M114 688C194 688 242 627 242 530C242 415 182 345 98 345C18 345 -30 405 -30 503C-30 616 30 688 114 688Z",
      "M114 688C199 688 252 628 252 530C252 414 188 345 98 345C13 345 -40 404 -40 503C-40 619 24 688 114 688Z",
    ),
    draw(
      "M101 645C58 645 36 598 36 530C36 446 63 388 111 388C154 388 176 435 176 503C176 587 149 645 101 645Z",
      "M101 637C66 637 49 592 49 530C49 451 72 396 111 396C146 396 163 441 163 503C163 582 140 637 101 637Z",
    ),
  )
  const slash = draw("M51 -9L481 688H548L118 -9Z", "M38 -9L468 688H561L131 -9Z")
  return union(bowl, slash, bowl.transform(-1, 0, 0, -1, 600, 678))
}

// Reuse the drawn S, c, C and Y. Keep the vertical strokes out of the
// counters so a dollar sign stays open next to a small figure.
export function currencies(weight: Weight, letters: Drawings) {
  const { mix, draw } = pen(weight)
  const w = mix(22, 29)
  const stem = (x: number, lo: number, hi: number) => box(x - w, lo, x + w, hi)
  return {
    $: union(letters.S.transform(0.9, 0, 0, 0.93, 30, 6), stem(304, 655, 775), stem(287, -98, 18)),
    "¢": union(letters.c, stem(312, 506, 644), stem(321, -110, 12)),
    "€": union(
      letters.C.transform(0.91, 0, 0, 0.94, 48, 4),
      box(25, 246 - w, 407, 246 + w),
      box(45, 402 - w, 438, 402 + w),
    ),
    "¥": union(
      letters.Y.transform(1, 0, 0, 0.95, 0, 0),
      box(80, 155 - w, 520, 155 + w),
      box(80, 294 - w, 520, 294 + w),
    ),
    "£": union(
      draw(
        "M51 47C135 76 165 135 159 260L147 464C138 611 233 688 365 688Q464 688 534 632L498 541Q426 624 344 624C274 624 245 566 249 490L261 287Q270 135 164 74H383Q488 74 557 126L532 0H47Z",
        "M40 50C118 86 142 142 136 260L123 461C114 615 222 688 371 688Q487 688 549 634L508 515Q438 617 358 617C291 617 264 565 269 492L282 285Q290 143 182 89H370Q499 89 570 151L541 0H35Z",
      ),
      box(47, 304 - w - 5, 424, 304 + w + 5),
    ),
  }
}

// Lining figures sit a little below the capitals. The stroke through a
// curved side has a different weight from the one across the top. The
// foot of 2 ends in the same lifting gesture as the last stroke of z.
export function figures(weight: Weight, italic: boolean) {
  // A short value such as 5.7° has fewer downstrokes than a phrase.
  // Give those figures a little more of the heavier drawing. The upright
  // of 1 already carries the weight, as do the two bowls of the percent.
  const { mix, draw } = pen(weight, 0.54)
  const ring = mix(56, 76)
  // Fitting the leaning zero narrows its counter at the heavier end.
  const left = italic ? 183 : 191
  const right = 600 - left
  return {
    "%": percent(weight),
    "°": cut(oval(158, 404, 442, 688), oval(158 + ring, 404 + ring, 442 - ring, 688 - ring)),
    "0": cut(
      draw(
        "M313 688C478 688 541 549 541 354C541 134 452 -12 287 -12C122 -12 59 124 59 320C59 543 148 688 313 688Z",
        "M314 688C482 688 558 549 558 354C558 134 458 -12 286 -12C118 -12 42 125 42 320C42 545 142 688 314 688Z",
      ),
      draw(
        "M288 630C198 630 164 511 164 355C164 168 205 46 311 46C401 46 436 161 436 321C436 514 393 630 288 630Z",
        `M287 624C217 624 ${left} 504 ${left} 357C${left} 170 224 52 313 52C385 52 ${right} 167 ${right} 319C${right} 506 378 624 287 624Z`,
      ),
    ),
    "1": one(weight, false),
    "2": draw(
      "M81 581Q163 688 300 688C427 688 513 616 513 509C513 386 409 294 174 73H348Q448 73 517 115L505 0H67V53C277 264 407 392 407 506C407 576 362 626 283 626Q190 626 117 521Z",
      "M67 586Q151 688 302 688C440 688 532 617 532 507C532 379 413 282 207 84H346Q457 84 533 138L518 0H55V59C257 267 383 391 383 497C383 571 343 620 275 620Q185 620 110 496Z",
    ),
    "3": draw(
      "M82 592Q170 688 307 688C416 688 495 627 495 538Q495 425 359 364C466 351 525 302 525 210C525 76 403 -12 249 -12Q133 -12 63 43L97 128Q162 47 259 47C352 47 418 107 418 197C418 277 357 328 254 328L184 322L194 381H225C336 381 392 442 392 526Q392 628 282 628Q191 628 114 530Z",
      "M66 598Q159 688 315 688C438 688 513 627 513 537Q513 429 373 367C484 350 542 300 542 209C542 68 412 -12 240 -12Q115 -12 46 44L88 151Q159 59 252 59C338 59 386 111 386 185C386 264 337 319 243 319L166 312L176 389H219C316 389 362 439 362 521Q362 616 275 616Q180 616 105 505Z",
    ),
    "4": cut(
      draw(
        "M49 231L361 676L444 691Q437 631 437 520V237L546 245V169H437V121Q437 50 452 0H327Q338 47 338 126V169H49Z",
        "M34 234L342 675L474 691Q461 628 461 520V242L552 250V164H461V121Q461 50 477 0H302Q315 47 315 126V164H34Z",
      ),
      draw("M338 237V554L118 237Z", "M315 242V521L127 242Z"),
    ),
    "5": draw(
      "M128 676H508L485 588Q446 600 364 600H187L169 404Q224 416 283 416C427 416 524 342 524 211C524 72 412 -12 254 -12Q136 -12 66 43L101 128Q175 48 266 48C355 48 417 107 417 201C417 317 320 360 206 350L97 334Z",
      "M113 676H531L504 566Q465 581 371 581H202L183 410Q224 424 291 424C448 424 541 343 541 207C541 66 420 -12 244 -12Q112 -12 49 44L90 150Q163 61 254 61C341 61 388 111 388 193C388 298 315 344 190 340L81 323Z",
    ),
    "6": cut(
      draw(
        "M487 629C320 596 197 493 170 333Q246 420 349 420C462 420 536 344 536 226C536 90 432 -12 296 -12C142 -12 64 99 64 276C64 499 223 658 466 693Z",
        "M515 618C362 590 237 484 197 332Q266 425 362 425C483 425 550 343 550 226C550 80 440 -12 288 -12C121 -12 50 101 50 280C50 504 219 662 482 693Z",
      ),
      draw(
        "M168 262C168 122 217 46 305 46C384 46 432 117 432 205C432 303 392 354 317 354Q232 354 168 262Z",
        "M193 254C193 123 233 52 306 52C364 52 404 115 404 202C404 296 372 350 315 350Q242 350 193 254Z",
      ),
    ),
    "7": draw(
      "M80 676H524V621C397 411 290 188 244 -7H125C196 194 306 403 437 596H241Q135 596 68 555Z",
      "M74 676H531V611C412 397 311 185 264 -7H94C161 197 275 399 422 578H244Q130 578 61 531Z",
    ),
    "8": cut(
      cut(
        draw(
          "M308 688C439 688 517 621 517 529Q517 427 387 361C488 305 536 254 536 177C536 61 430 -12 288 -12C151 -12 64 55 64 155Q64 276 210 337C127 386 84 435 84 517C84 618 176 688 308 688Z",
          "M311 688C449 688 531 622 531 529Q531 423 400 361C507 302 548 253 548 175C548 59 436 -12 283 -12C137 -12 52 55 52 155Q52 276 196 337C112 392 70 439 70 515C70 622 174 688 311 688Z",
        ),
        draw(
          "M330 391Q420 438 420 522C420 587 371 634 300 634Q184 634 184 538Q184 451 330 391Z",
          "M347 406Q402 444 402 518C402 581 360 628 300 628Q204 628 204 545Q204 481 347 406Z",
        ),
      ),
      draw(
        "M266 309Q166 258 166 170C166 99 211 44 297 44C384 44 435 92 435 157Q435 238 266 309Z",
        "M246 292Q194 254 194 171C194 101 232 50 301 50C380 50 408 94 408 149Q408 209 246 292Z",
      ),
    ),
  }
}

function lean(p: Outline, italic: boolean) {
  return italic ? p.transform(1, 0, 0.154, 1, -0.154 * 310, 0) : p
}

function feather(weight: Weight) {
  switch (weight) {
    case 400:
      return path("M232 261Q225 406 368 421Q375 276 232 261Z")
    case 550:
      return path("M238 255Q221 416 362 425Q379 264 238 255Z")
    case 700:
      return path("M247 248Q216 418 353 430Q384 260 247 248Z")
  }
}

// Align columns on Mono’s 600-unit grid. Give 1 a longer flag and foot
// there. The zero switch works independently of the figure width.
export function figureFeatures(glyphs: Glyphs, substitutions: Substitutions, letters: Drawings) {
  const { weight, italic } = glyphs.face
  const table = new Map<Ot.Glyph, Ot.Glyph>()
  const zeros = new Map<Ot.Glyph, Ot.Glyph>()
  for (const digit of "0123456789") {
    const glyph = glyphs.base(digit)
    const dx = (grid.cell - advance(digit)) / 2
    const cell = digit === "1" ? lean(one(weight, true), italic) : move(letters[digit], dx)
    const aligned = glyphs.add(glyph.name + ".tnum", cell)
    table.set(glyph, aligned)
    if (digit === "0") {
      // The feather already has its own slope. Leaning it again pushes
      // the tip into the right side of a Bold Italic zero.
      const marked = union(cell, move(feather(weight), italic ? 4 : 0))
      const normal = glyphs.alternate(digit, "feather", move(marked, -dx))
      const alignedMarked = glyphs.add("zero.tnum.feather", marked)
      zeros.set(glyph, normal)
      zeros.set(aligned, alignedMarked)
      table.set(normal, alignedMarked)
    }
  }
  substitutions.feature("tnum", "Tabular figures", new Ot.Gsub.Single({ mapping: table }))
  substitutions.feature("zero", "Feathered zero", new Ot.Gsub.Single({ mapping: zeros }))
}
