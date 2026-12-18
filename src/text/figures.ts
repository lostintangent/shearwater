import { Ot } from "ot-builder"
import { grid, type Weight } from "../family"
import { cut, move, oval, path, union, type Drawings, type Outline } from "../geometry/outline"
import type { Glyphs } from "../opentype/glyphs"
import type { Substitutions } from "../opentype/layout"
import { advance } from "./spacing"
import { embolden, weightFor } from "./weight"

export function zero(weight: Weight) {
  if (weight === 700) return cut(oval(42, -12, 558, 687), oval(175, 72, 425, 603))
  if (weight === 550) return cut(oval(51, -12, 549, 687), oval(168, 60, 432, 615))
  return cut(
    path(
      "M312 687C475 687 541 551 541 354C541 134 452 -12 289 -12C125 -12 59 124 59 320C59 543 148 687 312 687Z",
    ),
    path(
      "M290 626C200 626 162 512 162 353C162 169 205 49 310 49C400 49 438 160 438 324C438 512 393 626 290 626Z",
    ),
  )
}

export function figures() {
  return {
    // A raised ring, small enough to sit beside a measurement.
    "°": cut(oval(158, 404, 442, 688), oval(215, 460, 385, 632)),
    "1": path(
      "M133 559L327 686L359 679V178Q359 105 367 66L450 44V0H166V44L253 65Q262 125 262 192V565L160 515Z",
    ),
    "2": path(
      "M73 581Q164 687 301 687C433 687 506 612 506 506C506 383 417 282 179 85H426L501 101L516 0H66V63C280 268 403 383 403 503C403 572 362 618 280 618Q185 618 110 531Z",
    ),
    "3": path(
      "M79 592Q164 687 305 687C419 687 492 628 492 536Q492 426 362 366C469 353 523 298 523 208C523 71 407 -12 249 -12Q130 -12 57 49L94 119Q173 52 263 52C357 52 419 106 419 192C419 281 348 323 233 323H193V381H217C328 381 393 438 393 519Q393 621 283 621Q190 621 112 542Z",
    ),
    "4": cut(path("M43 238L365 678L442 690V236H546V164H442V0H350V164H43Z"), path("M350 236V546L123 236Z")),
    "5": path(
      "M126 675H503L488 591H192L175 410Q214 418 267 418C424 418 521 344 521 212C521 77 411 -12 256 -12Q136 -12 60 55L98 124Q174 51 268 51C358 51 418 107 418 202C418 312 329 360 213 353L97 339Z",
    ),
    "6": cut(
      path(
        "M480 636C319 604 190 506 170 338Q250 422 349 422C468 422 537 345 537 221C537 88 433 -12 296 -12C144 -12 63 97 63 279C63 499 218 660 465 693Z",
      ),
      path("M164 270C164 122 216 48 304 48C384 48 436 116 436 204C436 302 397 352 316 352Q231 352 164 270Z"),
    ),
    "7": path("M63 675H539V614Q342 288 246 -6H138Q222 188 452 592H153L79 574Z"),
    "8": cut(
      cut(
        path(
          "M301 688C433 688 513 622 513 531Q513 425 390 360C491 305 536 256 536 179C536 62 432 -12 291 -12C152 -12 62 54 62 158Q62 276 209 338C124 383 83 438 83 514C83 617 178 688 301 688Z",
        ),
        path("M333 388Q421 436 421 520C421 585 370 631 299 631Q179 631 179 535Q179 448 333 388Z"),
      ),
      path("M268 310Q158 262 158 168C158 99 213 46 300 46C385 46 437 93 437 159Q437 243 268 310Z"),
    ),
  }
}

function lean(p: Outline, italic: boolean) {
  return italic ? p.transform(1, 0, 0.154, 1, -0.154 * 310, 0) : p
}

function wideOne(weight: Weight, italic: boolean) {
  const digit = path("M87 531L329 685L364 678V64L512 48V0H111V47L268 64V552L116 484Z")
  return lean(weight === 400 ? digit : embolden(digit, weightFor("1", weight)), italic)
}

function feather(weight: Weight) {
  switch (weight) {
    case 400:
      return path("M232 267Q225 410 375 425Q383 286 232 267Z")
    case 550:
      return path("M230 260Q215 413 374 427Q387 282 230 260Z")
    case 700:
      return path("M229 251Q204 419 374 429Q390 276 229 251Z")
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
    const cell = digit === "1" ? wideOne(weight, italic) : move(letters[digit], dx)
    const aligned = glyphs.add(glyph.name + ".tnum", cell)
    table.set(glyph, aligned)
    if (digit === "0") {
      const marked = union(cell, lean(feather(weight), italic))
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
