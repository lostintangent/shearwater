import type { Weight } from "../family"
import { pen } from "./pen"
import { advance } from "./spacing"
import { path, box, cut, stroke, move, union, type Drawings } from "../geometry/outline"

export function capitals(weight: Weight, italic: boolean) {
  const { mix, draw } = pen(weight)

  // Draw capitals at their final widths. A change to the size of the
  // counter between two uprights must not change the weight of either.
  const stem = italic ? mix(100, 142) : mix(101, 146)
  function post(center: number) {
    const l = center - stem / 2,
      r = center + stem / 2
    return path(
      `M${l - 16} 0Q${l} 74 ${l} 192V504Q${l} 632 ${l - 15} 693H${r + 15}Q${r} 630 ${r} 503V188Q${r} 68 ${r + 16} 0Z`,
    )
  }

  // Keep the feet of the italic on the same slant axis as H. Bring in
  // an outstretched arm or foot instead of shifting the whole letter.
  const tuck = italic ? 40 : 0
  const top = draw(
    `M138 693H${543 - tuck}L${551 - tuck} 596Q${499 - tuck} 635 365 635H138Z`,
    `M135 693H${550 - tuck}L${561 - tuck} 572Q${509 - tuck} 625 362 625H135Z`,
  )
  const mid = draw(
    "M148 389H332Q430 389 482 399L476 322Q424 333 326 333H144Z",
    "M136 396H332Q430 396 491 410L481 310Q426 324 325 324H135Z",
  )

  // The centres of the two ovals cross. The narrowest parts of the
  // bowl sit either side of vertical, as they do in the lowercase o.
  const capO = cut(
    draw(
      "M402 706C601 706 722 570 722 368C722 130 564 -14 362 -14C164 -14 42 129 42 327C42 557 199 706 402 706Z",
      "M402 706C612 706 739 568 739 368C739 132 574 -14 362 -14C153 -14 25 129 25 327C25 558 187 706 402 706Z",
    ),
    draw(
      "M359 648C225 648 151 530 151 376C151 190 242 44 405 44C542 44 613 165 613 317C613 513 517 648 359 648Z",
      "M355 644C238 644 178 527 178 379C178 191 252 48 409 48C536 48 586 165 586 317C586 510 508 644 355 644Z",
    ),
  )
  function bowl(t: number, b: number, right: number) {
    const cy = (b + t) / 2
    const r = right + mix(0, 13)
    const stroke = mix(106, 151)
    const thin = mix(56, 66)
    return cut(
      path(
        `M138 ${t}H333C${r - 99} ${t} ${r} ${t - 53} ${r} ${cy + 13}C${r} ${b + 86} ${r - 102} ${b} 308 ${b}H138Z`,
      ),
      path(
        `M168 ${t - thin}H305C${r - 178} ${t - thin} ${r - stroke} ${t - 92} ${r - stroke} ${cy - 2}Q${r - stroke} ${b + thin} 296 ${b + thin}H168Z`,
      ),
    )
  }

  const inset = italic ? 32 : 0
  const cross = italic ? 12 : 0
  const nudge = italic ? 7 : 0
  const uStem = 138 + stem / 2
  const uLeft = uStem - stem
  const alphabet = {
    A: union(
      draw(
        `M${26 + inset} 0L318 697L383 709L${620 - inset} 132Q${656 - inset} 41 ${674 - inset} 0H${536 - inset}Q${540 - inset} 37 ${512 - inset} 104L341 580L${152 + inset} 101Q${128 + inset} 37 ${128 + inset} 0Z`,
        `M${26 + inset} 0L300 697L407 711L${622 - inset} 135Q${656 - inset} 44 ${674 - inset} 0H${487 - inset}Q${491 - inset} 41 ${465 - inset} 104L331 527L${177 + inset} 101Q${152 + inset} 35 ${154 + inset} 0Z`,
      ),
      box(178, mix(203, 195), 516, mix(256, 262)),
    ),
    B: union(post(144), bowl(693, mix(337, 332), 563), bowl(mix(390, 399), 0, 606)),
    C: draw(
      `M${608 - inset} 548Q${532 - inset} 650 395 650C251 650 151 539 151 369C151 174 256 46 417 46Q539 46 624 138L650 88Q554 -14 382 -14C172 -14 42 118 42 324C42 554 209 706 425 706Q${572 - inset} 706 ${646 - inset} 651Z`,
      `M${607 - inset} 518Q${527 - inset} 644 398 644C273 644 178 535 178 369C178 177 269 51 421 51Q540 51 629 155L661 94Q561 -14 376 -14C161 -14 25 118 25 324C25 553 198 706 428 706Q${587 - inset} 706 ${659 - inset} 651Z`,
    ),
    D: union(
      post(146),
      cut(
        draw(
          "M136 693H326C561 693 699 579 699 366C699 157 546 0 316 0H136Z",
          `M136 693H328C572 693 ${715 - cross} 577 ${715 - cross} 368C${715 - cross} 153 553 0 312 0H136Z`,
        ),
        draw(
          "M171 633H311C500 633 590 514 590 347C590 166 496 60 312 60H171Z",
          `M171 626H303C485 626 ${562 - cross} 515 ${562 - cross} 347C${562 - cross} 164 484 67 303 67H171Z`,
        ),
      ),
    ),
    E: union(
      post(144),
      top,
      mid,
      draw("M138 56H383Q489 56 566 96L547 0H138Z", "M135 66H378Q497 66 580 119L559 0H135Z"),
    ),
    F: union(post(144), top, mid),
    G: draw(
      "M620 548Q544 650 400 650C251 650 151 539 151 369C151 174 259 46 422 46Q520 46 572 81V210Q572 272 564 300H530L430 291L436 357H688Q674 330 674 261V63Q559 -14 382 -14C172 -14 42 118 42 324C42 554 209 706 425 706Q582 706 658 651Z",
      "M624 516Q542 644 404 644C273 644 178 535 178 369C178 174 269 51 425 51Q496 51 545 83V207Q545 270 533 292H507L413 283L419 363H707Q691 330 691 259V67Q566 -14 374 -14C161 -14 25 119 25 324C25 554 198 706 431 706Q599 706 672 651Z",
    ),
    H: union(post(146), post(576), box(143, mix(326, 322), 579, mix(390, 394))),
    I: union(
      post(185),
      draw(
        `M${61 + cross} 0V30Q188 61 ${309 - cross} 30V0Z`,
        `M${49 + cross * 2} 0V37Q188 79 ${321 - cross * 2} 37V0Z`,
      ),
      draw(
        `M${61 + cross} 693V663Q182 632 ${309 - cross} 663V693Z`,
        `M${49 + cross * 2} 693V656Q182 614 ${321 - cross * 2} 656V693Z`,
      ),
    ),
    J: draw(
      `M282 693H417Q401 625 401 505V223C401 43 288 -37 ${44 + inset} -7L${64 + inset} 73C220 25 300 74 300 215V508Q300 626 282 693Z`,
      `M${247 + cross / 3} 693H439Q423 624 423 506V233C423 47 301 -40 ${28 + inset} -6L${56 + inset} 96C217 39 ${277 + cross / 3} 88 ${277 + cross / 3} 228V508Q${277 + cross / 3} 629 ${247 + cross / 3} 693Z`,
    ),
    K: union(
      post(144),
      draw(
        `M155 327L${452 - tuck} 607Q${510 - tuck} 662 ${520 - tuck} 693H${647 - tuck}L315 378L518 127Q580 48 653 8L536 -6Q476 23 392 122L237 319L172 257Z`,
        `M150 337L${441 - tuck} 612Q${486 - tuck} 656 ${497 - tuck} 693H${655 - tuck}L346 409L541 153Q607 64 668 10L510 -9Q449 19 365 121L224 310L165 253Z`,
      ),
    ),
    L: union(post(144), draw("M138 0V56H360Q462 56 537 96L517 0Z", "M132 0V66H358Q470 66 548 118L527 0Z")),
    M: draw(
      "M38 0Q54 48 66 165L115 693H210L462 170L708 693H802L850 145Q863 43 876 0H751Q757 29 748 144L705 527L465 6L424 1L166 558L134 142Q126 42 136 0Z",
      "M27 0Q43 47 55 166L100 693H237L468 225L702 693H826L872 145Q884 45 899 0H733Q742 37 728 144L694 486L471 7L408 0L169 521L145 140Q137 41 149 0Z",
    ),
    N: draw(
      `M79 0Q94 61 94 200V539Q94 634 73 693H${165 - nudge}L584 ${152 - nudge}V491Q584 624 569 693H665Q650 630 650 506V-3H${580 + nudge}L160 ${540 + nudge}V194Q160 61 175 0Z`,
      `M62 0Q79 61 79 200V539Q79 635 57 693H${192 - nudge}L573 ${200 - nudge}V490Q573 626 555 693H681Q665 631 665 508V-5H${554 + nudge}L171 ${489 + nudge}V194Q171 61 188 0Z`,
    ),
    O: capO,
    P: union(post(144), bowl(693, 255, 577)),
    Q: union(
      capO,
      draw(
        "M318 65Q431 54 549 -32Q648 -107 736 -84L728 -128Q599 -187 466 -90L309 12Z",
        "M299 75Q432 64 560 -22Q651 -92 737 -73L727 -126Q584 -197 451 -99L286 17Z",
      ),
    ),
    R: union(
      post(144),
      bowl(693, 287, 566),
      draw(
        "M270 312L382 319L493 164C552 81 593 38 660 27L650 -6Q527 -37 439 77Z",
        "M242 314L411 325L514 175C575 91 605 54 670 34L660 -9Q509 -43 409 84Z",
      ),
    ),
    S: draw(
      "M482 560Q409 651 297 651C219 651 163 605 163 545C163 383 546 419 546 210C546 65 416 -13 263 -13Q131 -13 49 42L83 141Q164 42 283 42C376 42 441 92 441 171C441 339 60 312 60 512C60 632 175 706 321 706Q441 706 518 658Z",
      "M489 524Q415 646 297 646C227 646 180 608 180 552C180 395 562 422 562 214C562 61 424 -13 257 -13Q120 -13 33 46L74 169Q158 47 276 47C362 47 415 88 415 155C415 305 44 304 44 508C44 636 173 706 327 706Q453 706 535 657Z",
    ),
    T: union(
      post(323),
      draw(
        `M${36 + tuck} 693H${610 - tuck}L${616 - tuck} 591Q${563 - tuck} 634 440 634H205Q${82 + tuck} 634 ${30 + tuck} 591Z`,
        `M${34 + tuck} 693H${612 - tuck}L${618 - tuck} 571Q${565 - tuck} 625 444 625H201Q${80 + tuck} 625 ${28 + tuck} 571Z`,
      ),
    ),
    U: draw(
      `M${uLeft - 15} 693H${uStem + 15}Q${uStem} 618 ${uStem} 478V274C${uStem} 130 249 52 378 52C498 52 565 127 565 264V478Q565 619 549 693H655Q640 622 640 478V268C640 92 534 -13 354 -13C167 -13 ${uLeft} 89 ${uLeft} 255V477Q${uLeft} 625 ${uLeft - 15} 693Z`,
      `M${uLeft - 15} 693H${uStem + 17}Q${uStem} 615 ${uStem} 477V274C${uStem} 135 267 60 382 60C496 60 547 136 547 266V476Q547 619 531 693H671Q655 622 655 478V271C655 88 541 -13 343 -13C158 -13 ${uLeft} 91 ${uLeft} 255V476Q${uLeft} 625 ${uLeft - 15} 693Z`,
    ),
    V: draw(
      `M${28 + tuck} 693H${172 + tuck}Q${174 + tuck} 648 ${197 + tuck} 586L362 126L${533 - tuck} 583Q${560 - tuck} 657 ${556 - tuck} 693H${670 - tuck}L381 -3L313 -10L${74 + tuck} 584Q${51 + tuck} 651 ${28 + tuck} 693Z`,
      `M${28 + tuck} 693H${218 + tuck}Q${220 + tuck} 650 ${241 + tuck} 583L381 178L${523 - tuck} 580Q${548 - tuck} 651 ${543 - tuck} 693H${670 - tuck}L390 -3L291 -11L${74 + tuck} 582Q${53 + tuck} 653 ${28 + tuck} 693Z`,
    ),
    W: draw(
      `M${28 + tuck} 693H${166 + tuck}Q${162 + tuck} 660 ${185 + tuck} 572L309 146L467 666L544 679L709 146L${822 - tuck} 600Q${841 - tuck} 661 ${837 - tuck} 693H${942 - tuck}L741 1L665 -11L495 512L326 2L251 -10L${69 + tuck} 580Q${47 + tuck} 656 ${28 + tuck} 693Z`,
      `M${28 + tuck} 693H${209 + tuck}Q${207 + tuck} 657 ${229 + tuck} 567L327 195L468 660L564 681L711 196L${802 - tuck} 593Q${823 - tuck} 655 ${820 - tuck} 693H${942 - tuck}L750 0L630 -11L488 464L334 2L223 -11L${72 + tuck} 580Q${50 + tuck} 657 ${28 + tuck} 693Z`,
    ),
    X: draw(
      "M41 693H189Q190 662 225 610L362 419L493 610Q533 665 532 693H654L404 365L579 113Q631 36 670 0H519Q512 36 471 96L330 299L173 84Q140 37 137 0H30L287 353L119 599Q82 659 41 693Z",
      "M27 693H220Q221 662 257 605L367 443L480 608Q518 662 516 693H664L418 382L595 118Q647 39 680 0H483Q478 35 435 95L312 274L166 84Q137 38 137 0H12L257 348L93 599Q55 660 27 693Z",
    ),
    Y: draw(
      `M${28 + tuck} 693H${164 + tuck}Q${167 + tuck} 663 ${204 + tuck} 591L355 344L${511 - tuck} 599Q${539 - tuck} 652 ${540 - tuck} 693H${646 - tuck}L397 278V190Q397 71 412 0H279Q296 64 296 190V271Z`,
      `M${28 + tuck} 693H${205 + tuck}Q${208 + tuck} 665 ${250 + tuck} 584L372 379L${505 - tuck} 597Q${535 - tuck} 649 ${529 - tuck} 693H${646 - tuck}L417 298V190Q417 71 434 0H253Q271 64 271 190V275Z`,
    ),
    Z: draw(
      `M63 693H${591 - inset}V647L171 61H403Q519 61 600 106L584 0H42V49L${462 - inset} 634H210Q105 634 54 595Z`,
      `M48 693H${604 - inset}V639L215 70H402Q526 70 613 129L595 0H29V55L${418 - inset} 624H207Q97 624 37 578Z`,
    ),
  }

  // Use the same stem and cap height in crossed letters, ligatures and
  // digraphs. These are drawn before the whole alphabet takes its slant.
  const bar = mix(57, 77)
  const db = union(alphabet.D, box(18, 329, 365, 329 + bar))
  const leftE = move(alphabet.E, 398)
  const letters: Drawings = {
    ...alphabet,
    Ø: union(capO, stroke("M109 -22L655 718", bar - 5)),
    Đ: db,
    Ð: db,
    Ł: union(alphabet.L, stroke("M24 250L398 431", bar)),
    Ŀ: union(
      alphabet.L,
      draw(
        "M342 301Q319 327 342 355L367 378Q392 401 420 378L445 355Q468 327 445 301L420 278Q392 255 367 278Z",
        "M332 295Q304 327 332 361L365 391Q392 414 423 391L455 361Q483 327 455 295L423 265Q392 242 365 265Z",
      ),
    ),
    Ħ: union(alphabet.H, box(24, 492, 698, 492 + bar)),
    Ŧ: union(alphabet.T, box(111, 322, 535, 322 + bar)),
    Ŋ: union(
      alphabet.N,
      draw(
        "M578 15L650 20C650 -145 590 -229 412 -224L423 -153Q586 -179 578 15Z",
        "M542 14L665 20C665 -152 584 -235 397 -222L412 -134Q547 -163 542 14Z",
      ),
    ),
    Þ: union(post(144), bowl(554, 139, 577)),
    Ĳ: union(
      move(alphabet.I, -12),
      draw(
        "M516 693H651Q635 625 635 505V223C635 43 556 -38 348 -7L368 73C488 25 534 75 534 215V508Q534 626 516 693Z",
        "M480 693H672Q656 624 656 506V233C656 47 568 -41 335 -6L363 96C477 39 510 88 510 228V508Q510 629 480 693Z",
      ),
    ),
    Æ: union(
      leftE,
      draw(
        "M23 0L438 693H560V635H485L173 97Q139 41 136 0Z",
        "M13 0L420 693H560V626H485L190 103Q154 40 154 0Z",
      ),
      box(215, mix(203, 195), 539, mix(256, 262)),
    ),
    Œ: union(
      leftE,
      draw(
        "M543 693V633H397C236 633 149 519 149 347C149 171 240 60 400 60H543V0H370C156 0 40 127 40 330C40 550 180 693 388 693Z",
        "M543 693V626H397C254 626 177 517 177 347C177 174 252 67 400 67H543V0H366C145 0 24 127 24 330C24 550 170 693 385 693Z",
      ),
    ),
  }
  for (const [c, ink] of Object.entries(letters)) {
    letters[c] = ink.transform(1, 0, 0, 715 / 693, 300 - advance(c) / 2, 0)
  }
  return letters
}
