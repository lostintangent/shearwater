"""The mark borrows the actual s contour from the face."""

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from make import ROOT, OUT


def make_mark():
    t = TTFont(OUT / "ShearwaterMono-Bold.ttf")
    pen = SVGPathPen(None)
    t.getGlyphSet()["s"].draw(pen)
    (
        ROOT / "proof/Shearwater.svg"
    ).write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
<title>Shearwater, carrying the lowercase s from Shearwater Mono</title>
<defs>
  <linearGradient id="offshore" x2="0.7" y2="1"><stop stop-color="#0d4d62"/><stop offset="1" stop-color="#082f44"/></linearGradient>
  <linearGradient id="swell" x2=".5" y2="1"><stop stop-color="#16868f"/><stop offset="1" stop-color="#006370"/></linearGradient>
  <linearGradient id="crest" x2=".72" y2=".96"><stop stop-color="#3ac5ab"/><stop offset="1" stop-color="#049c8b"/></linearGradient>
</defs>
<g id="shearwater">
 <path id="tail" fill="#142e40" d="M313 329C211 346 167 340 43 374Q33 377 43 380L110 391L65 411Q56 418 69 417C137 418 223 390 268 368Z"/>
 <path id="body" fill="#142e40" d="M169 392C215 362 224 304 287 277C339 262 368 267 407 232C440 202 486 192 513 231L529 239L490 274C464 310 448 369 365 382C285 396 245 358 169 392Z"/>
 <path id="belly" fill="#fff6e8" d="M170 392C259 362 310 309 364 275C414 267 437 238 473 237L516 245C478 267 479 306 437 348C372 417 272 354 170 392Z"/>
 <path id="underwing" fill="#84d8c8" d="M171 392C269 350 322 394 395 361C466 329 468 267 513 246C482 274 483 317 440 357C374 419 265 359 171 392Z"/>
 <path id="bill" fill="#ef962d" d="M504 229Q567 221 581 240Q585 247 580 255L572 246Q545 240 498 254L511 241Z"/>
 <path id="bill-tip" fill="#142e40" d="M562 230Q588 236 580 255L572 246L553 242Z"/>
 <circle id="eye-ring" cx="475" cy="233" r="17" fill="#fff6e8"/><circle id="eye" cx="475" cy="233" r="12.8" fill="#0a1c27"/><circle id="light" cx="480" cy="228" r="3.8" fill="white"/>
 <g id="wing">
 <path id="far" fill="url(#offshore)" d="M317 308C222 314 119 277 94 219Q90 208 103 211C60 184 38 150 30 109Q27 93 42 99C125 139 220 133 277 179Q340 224 317 308Z"/>
 <path id="middle" fill="url(#swell)" d="M341 297C264 328 124 246 108 190Q104 176 118 181C82 150 62 98 62 62Q62 49 75 56C165 114 253 106 311 161Q364 219 341 297Z"/>
 <path id="primary" fill="url(#crest)" d="M177 389C258 322 282 324 307 301C254 289 183 256 167 198Q165 189 180 192C152 170 133 137 132 110Q132 101 144 107C122 76 111 41 114 19Q115 10 125 17C212 90 320 102 366 184C407 257 365 308 297 332C262 345 222 357 177 389Z"/>
 <path id="letter-s" fill="#fff" transform="translate(222 240) scale(.163 -.163)" d="{pen.getCommands()}"/>
 </g>
</g>
</svg>''')


if __name__ == "__main__":
    make_mark()
