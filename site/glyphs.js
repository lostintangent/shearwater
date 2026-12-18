// Each entry pairs a place to look with a design intention. Derived forms
// inherit the note for their base letter and get their own mark description.
import { unicode } from "../dist/codepoints.js"
const developer = "❯⎿⑂✓✔✗✘⚠✻✦↺↳↗⏺▶⚑✎❐⌘⇧⌥⌃⌫⌦⏎⎋⇥⇪↵⊤▸▾▴◂◐◷◧◨▤⌁⁂❦"
function groupOf(c) {
  if (developer.includes(c)) return "Developer"
  if (/[a-zA-Z0-9]/.test(c)) return "Letters"
  if (/[\u2500-\u259f]/.test(c)) return "Boxes"
  if (/[\u0300-\u036f]/.test(c) || "ˆˇ˚˜¨´¯¸".includes(c)) return "Marks"
  if (/[\u00C0-\u017f]/.test(c) && c !== "×" && c !== "÷") return "More Latin"
  return "Symbols"
}
const inventory = unicode.map(([c, name]) => [c, name, groupOf(c)])
for (let i = 0; i < 256; i++) {
  const positions = Array.from({ length: 8 }, (_, bit) => (i & (1 << bit) ? bit + 1 : "")).join("")
  inventory.push([
    String.fromCodePoint(0x2800 + i),
    positions ? "BRAILLE DOTS " + positions : "BRAILLE BLANK",
    "Braille",
  ])
}
const notes = new Map()
function add(chars, sample, text) {
  for (const char of chars) notes.set(char, [sample.replaceAll("~", () => char), text])
}
function alphabet(first, lines) {
  lines
    .trim()
    .split("\n")
    .forEach((line, i) => {
      const [word, note] = line.split(" / ")
      add(String.fromCharCode(first.charCodeAt(0) + i), word, note)
    })
}
alphabet(
  "a",
  `
again / Two storeys in Regular and a single bowl in Italic give the same word two rhythms. The width stays fixed.
backup / The tall stroke arrives first. The bowl rejoins it low enough to leave a pocket of light at the bottom.
cache / The two ends stop short of closing. A little more ink here and cache starts filling up with o’s.
edited / The upright on the right outgrows the bowl. Look for it just before the full stop in a sentence.
evidence / In Shearwater the bar rises gently to the right. In Mono it runs level. Both leave an opening below the tip.
fifth / In Shearwater the first f leaves room for the dot of the i. The second stops short of the crossbar of the t.
evening / Upright Shearwater gives g a small bowl and an open loop below the line. Switch to italic and the tail flows from the right side of a larger bowl.
history / A tall stem rises above the familiar shoulder of n. Its height breaks up a row of arches.
minimum / The dot in upright Shearwater is a soft diamond with a little air below it. In Mono a wide foot centers the slim stem within its cell.
join / A low hook distinguishes j from i. Both dots rise to the same height.
keyboard / Two diagonals meet at a small joint. Too much ink there would close the little white notch.
little / Look for a small turn at the foot. In the terminal faces a flag at the top adds another clue beside 1 and I.
minimum / Each arch takes less room than an n. Check that the two spaces still look even in a word full of stems.
never / This ordinary shoulder sets the pace for h and m. The white space under it is a unit of rhythm for the whole page.
open / A round letter rises a little higher than a flat one. The extra height lets the two look level in a word.
paper / The bowl sits at reading height. The downstroke carries on alone, a low landmark for finding the word again.
queue / The long stroke is on the far side of the bowl. The following u needs a sliver of air there.
ever. / The shoulder stops early. The patch of white underneath helps the full stop stand out.
status / The spine has to turn twice in very little room. The lower curve has enough weight to steady the upper one.
return / The tip rises above an ordinary lowercase letter and stops well short of l. Look at the turn where it meets the cross stroke.
until / A round floor interrupts the repeated shoulders of n. The last stem gives the curve somewhere to stop.
verify / Two diagonals end together on the line. Compare that sharp junction with the rounded floor of u.
water / Two valleys share a low peak. Shearwater widens the letter so those two spaces can stay open.
exact / Two strokes cross in the middle of a very small space. Look for four distinct wedges of paper around the crossing.
yesterday / The left stroke stops at the line. The right one keeps going and turns back, a quiet flourish in an ordinary word.
zero / A single long diagonal joins two firm horizontals. Straight ends keep z distinct from the curved top of 2.
`,
)
alphabet(
  "A",
  `
Archive / A low bar leaves light above it. Compare the wedge inside the capital with the one between A and V.
Backup / The lower bowl reaches farther out. That extra width keeps the letter from looking top heavy.
Code / The opening faces the next letter. The lower tip is the place to compare C with G.
Diff / One large counter spans the cap height. The long straight back is what separates D from O.
Error / The middle arm stops early. Even in a tight label there should be two visible slots of light.
Files / The lower right stays empty. A following round letter can tuck into that space.
Git / A short horizontal stroke turns inward. Keep an eye on that little shelf when the type gets small.
History / Two verticals and a bridge. This is a good place to judge the weight of the capitals against the lowercase.
Il1 | ID / A bar at each end gives I a different top from l and a different entrance from 1.
JSON / A long curve turns left at the foot. Leave the air beside it open so the hook survives a run of capitals.
Keep / The diagonals spring from a straight back. A small join keeps the letter from acquiring a dark knot halfway up.
Log / The short foot draws a clear corner. The empty space above it can take part of a neighboring T.
Merge / Two long uprights frame a pair of diagonals. In Shearwater they spread wider to keep the middle open.
Notes / A single diagonal crosses the entire height. Two long white triangles keep it distinct from H.
O0 / Compare the broad capital O with the narrower oval of zero. Both keep an open centre in prose.
Pull / The empty space beneath the bowl is where the leg of R would go.
Queue / The stroke slips out below the round body and points toward u. This is one place to let the hand linger.
Review / The leg kicks out from the bowl. Its angle should show up even beside a wide neighbor.
Status / The lower curve carries more of the letter. Look for daylight at both ends of the spine.
Tern / The upper bar runs long in both directions. A short t beside it has a different height and a curved foot.
Undo / The long sides give way to a round floor. Compare the bottom with the point of V.
Version / Two steep strokes meet at the baseline. The narrow join needs to stay open right down to the point.
Write / Four long strokes can make a very dark patch. Two open valleys let the surrounding paper back in.
XML / The arms cross almost in the center. The crossing has to hold together without becoming a spot.
Yesterday / A fork reaches down to a single upright. The shorter lowercase y has a tail that runs below the line.
Zoom / The diagonal spans the whole height between two ledges. The base has enough reach to steady the capital.
`,
)
alphabet(
  "0",
  `
0O 100 / In prose the oval is narrow beside O. Switch to Shearwater Mono to see the feather that marks a zero in code.
1Il 101 / A sloping flag and a wide foot give the thinnest digit a full place in a column of figures.
2026 / A curve turns into a long slope and a flat foot. Compare it with Z at the end of a line.
3 of 38 / The short horizontal at the waist separates the two curves. The lower curve reaches a little farther out.
404 / Follow the diagonal down to the crossbar. In Shearwater the three strokes enclose a triangle. Look for it in the two fours of 404.
55 files / A straight top bends into a round belly. The abrupt turn on the left distinguishes it from S.
6 of 9 / Follow the outer curve to the small eye below. Rotate the drawing to find its companion in 9.
7 days / The top bar reaches out beyond a steep diagonal. The silhouette leaves a very different gap from 1.
8 of 88 / Two white islands share a narrow waist. The one below gets a little more room.
9 of 96 / An eye at the top, a long turn underneath. The shape reuses the curve of 6 upside down.
`,
)
add(
  "¹²³",
  "x~",
  "The figure rises clear of the baseline. Its small footprint leaves room for the letter it qualifies.",
)
add(
  "¼½¾",
  "~ hour",
  "Two small figures share a sloping cut. Leave a breath of white beside the diagonal so the numbers stay separate.",
)
add(
  "❦",
  "The end  ❦",
  "Two leaves curl inward around a suspended seed. Printers used an ornament like this to mark the end of a chapter.",
)
add(
  "⁂",
  "Part one  ⁂  Part two",
  "Three tiny stars make a triangular pause between scenes. They share their six tips with the larger floret.",
)
add(
  "✦",
  "✦ New draft",
  "A little light drawn with four concave edges. The two longer tips give the spark a direction.",
)
add(
  "✻",
  "✻ Thinking",
  "Six strokes turn around a single point. Each tip opens like the cut end of a pen stroke.",
)
add(
  "❯",
  "❯ git diff",
  "Two bold strokes point to the start of a command. Compare their weight with the thin angle of >.",
)
add("⌘", "⇧⌘P", "Four open loops leave room for light to pass through the knot, even in a small shortcut.")
add(
  "⇧",
  "⇧⌘P",
  "A broad hollow arrow gives Shift a different silhouette from the thin arrow used for navigation.",
)
add(
  "⌃",
  "⌃O",
  "A small roof sits high enough to leave room under it. Look at the height beside a full capital.",
)
add(
  "⌥",
  "⌥←",
  "The long diagonal changes levels. The short bar above it marks the path you could have taken.",
)
add(
  "⌫⌦",
  "⌫   ⌦",
  "A point on the side names the direction of deletion. The same small cross sits inside each outline.",
)
add(
  "⇥",
  "⇥ Next field",
  "The arrow stops just short of the vertical rule. The gap is what gives Tab its destination.",
)
add(
  "⇪",
  "⇪ Caps Lock",
  "A short bar anchors the hollow arrow. Leave a line of daylight above that bar to distinguish it from Shift.",
)
add(
  "⎋",
  "⎋ Dismiss",
  "The arrow escapes through a break at the top left of a circle. A complete circle would lose the gesture.",
)
add("⏎↵", "Run ~", "A vertical stroke turns left, following the path back to the start of a line.")
add(
  "⎿",
  "⎿ 3 files",
  "One open elbow tucks a result underneath its command. It stops inside the cell, unlike a box corner.",
)
add(
  "⑂",
  "⑂ main",
  "Two round tips split from one stem. You can follow the branch all the way back to its root.",
)
add(
  "⚑",
  "⚑ Review",
  "Two matching curves carry a flag away from a firm post. The small notch gives the free end a flick.",
)
add(
  "⚠",
  "⚠ Missing file",
  "A tiny exclamation point needs its own margin inside the triangle. Keep the warning in words beside it.",
)
add(
  "✓✔",
  "~ Saved",
  "The short stroke dips before the long one rises. Compare ✓ and ✔ to see how much more ink a tiny success mark can take.",
)
add(
  "✗✘",
  "~ Failed",
  "Two crossing strokes disagree with the rising tick even in a monochrome log. Compare the cut ends of ✘ with ✗.",
)
add(
  "✎",
  "✎ Edit",
  "A sliver of light along the shaft gives the pencil a flat side. One end narrows to a point.",
)
add(
  "❐",
  "❐ Copy",
  "One full square hides the corner of another. Only two edges of the sheet behind it need ink.",
)
add(
  "⌁",
  "⌁ Signal",
  "A tight zigzag interrupts the wave. The small change of direction in the middle is the part to watch.",
)
add(
  "↺",
  "↺ Retry",
  "The circle stays open beside the arrowhead. That notch turns a ring into a repeatable action.",
)
add(
  "↗",
  "Open ↗",
  "The stem runs toward the upper corner. The tip fits just inside its own width beside a link.",
)
add("↳", "↳ From Lea", "A softened elbow turns a downward stroke into an indented reply.")
add(
  "←→↑↓",
  "~ Next",
  "A stem and two equal arms mark direction. The tip stops inside the space reserved for the sign.",
)
add(
  "⏺",
  "⏺ Record",
  "A full disc puts a heavy point next to the label. The label carries the meaning when the color disappears.",
)
add(
  "▶",
  "▶ Run",
  "A large wedge points forward. It takes more space than the small triangle for a folded row.",
)
add(
  "▴▾▸◂",
  "~ Sources",
  "A small solid wedge leaves air above and below it. Rotating the point can signal a change of state.",
)
add(
  "◐◧◨",
  "~ Split",
  "The boundary between light and dark sits halfway across the outline. The two halves are easy to compare without color.",
)
add(
  "◷",
  "◷ Waiting",
  "Two hands meet at a right angle inside a light ring. The square corner keeps the clock distinct from a pie chart.",
)
add(
  "◉○●",
  "○ ◉ ●",
  "An empty ring, a center dot and a full disc give three densities in the same area. Keep the label beside the state.",
)
add(
  "◆■□▤",
  "~ Draft",
  "A compact geometric shape can lead a line without touching the next. Compare the amount of ink with the small bullet.",
)
add(
  "␣",
  "two␣words",
  "Short uprights bracket the empty space between words. The sign itself is visible and has its own code point.",
)
add(
  "⊤",
  "⊤  True",
  "A high bar balances on a centered stem. The width distinguishes the symbol from a letter in running text.",
)
add(
  "∞",
  "0 → ∞",
  "Two loops cross in the middle. Keep an open pocket of white on either side of the crossing.",
)
add("≥≤", "x ~ 12", "A separate bar below the angle adds equality. At small sizes the gap has to survive.")
add("≈", "x ≈ 12", "Two waves rise together. The space between them should read as clearly as the strokes.")
add(
  "≠",
  "x ≠ y",
  "The slash passes through both rules and emerges on either side. The original ASCII pair != stays two characters.",
)

add(
  " ",
  "two words",
  "A narrow gap in Shearwater and a full cell in Mono. This ordinary space gives the line permission to break.",
)
add(
  " ",
  "12 px",
  "The same blank interval as a space in each drawing. The nonbreaking character asks the renderer to keep the number and its unit together.",
)
add(
  ".",
  "file.md",
  "A full, low dot. The tiny mark that separates a name from an extension should survive a dim screen.",
)
add(",", "One, two", "The tail dips below the line so a list keeps its brief pause even at small sizes.")
add(
  ":",
  "12:07",
  "Two points carry the same weight. Their alignment leaves a narrow, visible channel between numbers.",
)
add(";", "end;", "A high dot sits over a tail. Look below the line for the small difference from a colon.")
add(
  "¿?",
  "¿Ready?",
  "The curve turns away from a free dot. Turning the sign over moves the question to the start of the line.",
)
add(
  "!¡",
  "¡Hola!",
  "Separate the stroke and the point. A request for attention should never look like another l.",
)
add(
  "'",
  "'name'",
  "A straight single quote has a different job from a curved apostrophe. Leave it straight when the text is code.",
)
add('"', '"name"', "Two separate uprights hold the edge of a string. You should be able to count both marks.")
add(
  "`",
  "`name`",
  "A short slope high above the line marks the edge of inline code. The curve of a smart quote would change the source.",
)
add(
  "‘’“”",
  "“It’s ‘safe’ now.”",
  "The heavy end of each curved mark shows which way it turns. Look at how the pairs nest beside the apostrophe.",
)
add(
  "‚„",
  "„Wort“   ‚Wort‘",
  "The opening mark drops to the line. Keep the tail of each stroke distinct beside a lowercase letter.",
)
add(
  "‹›«»",
  "«Une ‹page›»",
  "Two angles nest without touching. A single point occupies less space inside the double pair.",
)
add(
  "-",
  "--dry-run",
  "Short enough to leave a visible gap when doubled. Both hyphens in a flag must remain countable.",
)
add(
  "‐‑",
  "re~read",
  "A short link sits inside a word. U+2011 asks the renderer to keep the word on one line.",
)
add(
  "–",
  "12–14",
  "A range gets a longer stroke than the hyphen inside a word. Leave a little air next to both numbers.",
)
add("—", "one~two", "The longest horizontal pause in Shearwater. Mono fits it into one cell.")
add(
  "−+",
  " +3  −2  -x",
  "The two signs share a center so the eye can follow one level across both columns of a diff.",
)
add(
  "±",
  "±2",
  "The lower stroke stays clear of the plus. Its extra line is the entire difference between a value and a tolerance.",
)
add(
  "=",
  "a == b",
  "The light between the two bars is part of the drawing. Look for two gaps when the comparison repeats.",
)
add(
  "×÷",
  "8 ~ 2",
  "The operator sits between values. Its center belongs on the same horizontal as the plus and minus.",
)
add("/", "src/lib/", "A straight cut separates directories. The slant must be clear beside lowercase l.")
add(
  "\\",
  "C:\\src",
  "A descending stroke changes the direction of the ordinary slash. The angle is a clue to the kind of path you’re reading.",
)
add(
  "()",
  "call(x)",
  "Two bowed sides enclose a phrase. Their extra depth lets a descending letter fit inside.",
)
add(
  "[]",
  "list[i]",
  "Square ends reach in toward the index. Even at small sizes they should stand apart from parentheses.",
)
add(
  "{}",
  "{ key }",
  "The sharp change of direction halfway down marks a boundary in nested code. It needs space on both sides.",
)
add(
  "<>",
  "<html>",
  "Two straight slopes meet at a point. There is no arrow shaft here, just the edges of a tag.",
)
add(
  "@",
  "@reader",
  "A small letter tucked into an open spiral. The outer exit must stay separate from the inner bowl.",
)
add(
  "&",
  "Ink & light",
  "Two turns and a crossing gather a pair of words. Watch for a closed pocket above the diagonal.",
)
add("#", "#123", "Parallel cuts leave a tiny window between the strokes, an anchor for a long issue number.")
add("_", "file_name", "A low line joins two pieces of a name. It needs clearance beneath descending letters.")
add(
  "|¦",
  "l I 1 | ¦",
  "A vertical rule stands apart from the letters. The interrupted version leaves a gap at the center.",
)
add("^", "a^b", "The point sits high beside a base letter. Compare its angle with the Control sign.")
add("~", "~/src", "A small wave stands above the line. Its two bends need to survive where a path begins.")
add(
  "*",
  "*.md",
  "The small radiating strokes sit above the middle of the line. Compare this wildcard with the larger flower ✻.",
)
add(
  "%",
  "99%",
  "Two small rings flank a diagonal. A little air around the slash stops the three parts running together.",
)
add(
  "$£€¥¤¢",
  "~42",
  "A stroke through the main shape marks a unit of value. The neighboring digits keep their own space.",
)
add("©®", "~ 2026", "The circle closes around a small capital. Check the white moat between the two forms.")
add(
  "™",
  "Name™",
  "Two capitals shrink to share one space above the line. Their gap keeps them from turning into a single mark.",
)
add("°", "21°", "A small hollow ring rides high. The light in its center separates a degree from a point.")
add("¬", "¬p", "The short return at the right edge is the difference between negation and a minus.")
add(
  "µ",
  "12 µs",
  "The upright on the left continues below the line, a small but consequential distinction from u.",
)
add(
  "¶",
  "End ¶",
  "Two long uprights hold a filled bowl. An editor can show a paragraph break without adding another letter.",
)
add(
  "\u00a7",
  "\u00a7 3",
  "Two overlapping turns flag a section reference. They need a clear middle opening to stay distinct from S.",
)
add(
  "·•",
  "one ~ two",
  "A centered dot can separate two small thoughts. The heavier bullet has enough ink to lead a line.",
)
add(
  "…",
  "Loading…",
  "Three points share one advance. They keep their spacing and stay together across a line break.",
)
add(
  "†‡",
  "Source~",
  "A small horizontal interrupts a long stem. A second bar gives another note its own reference.",
)
add(
  "ªº",
  "1~",
  "A small letter over a short horizontal. The bar keeps the ordinal separate from the degree sign.",
)
add(
  "ÆæŒœ",
  "~   æther   œuvre",
  "Two bodies share an edge. The cramped place to check is the first white space to the right of the join.",
)
add("Ĳĳ", "Ĳ   ĳ", "Two letters share one character here. The hook of the second still needs its own space.")
add("ß", "Straße", "The lower turn stops before the upright. That open seam distinguishes the shape from B.")
add(
  "Þþ",
  "Þ   þing",
  "Thorn carries the bowl midway along a tall stem. Its length above the join distinguishes it from P.",
)
add(
  "ðÐ",
  "Ð   við",
  "A short cross stroke interrupts the familiar body of the letter. Keep the extra stroke visible without closing the counter.",
)
add("ı", "ı i  ışık", "Leave clear air above the stem. The absence of a dot changes the letter.")
add(
  "Ŋŋ",
  "Ŋ   ŋ",
  "A familiar shoulder ends in a low hook. Leave space below the baseline for the last turn.",
)
add(
  "ĸ",
  "k ĸ",
  "A short back brings this form down to the height of an ordinary lowercase letter. Compare it with the tall k.",
)
add(
  "ſ",
  "ſ f s",
  "The long form gives s an upright silhouette. Compare the length of the cross stroke with f.",
)
add("ƒ", "f ƒ", "The hook trails below the baseline. It needs as much space below the word as a descender.")
add(
  "ŉ",
  "ŉ n",
  "The raised mark takes the first part of the space. The two parts of the letter have to stay visibly separate.",
)
add(
  "ŁłØøĐđŦŧĦħ",
  "a~a",
  "The stroke crosses the familiar outline and emerges into clear space. It must survive reduction as part of the letter.",
)
add(
  "Ŀŀ",
  "~l",
  "The dot sits off to one side. It needs a margin of white on both sides, even beside another upright.",
)

const accents = [
  ["́´", "An acute climbs to the right."],
  ["̀", "A grave falls to the right."],
  ["̂ˆ", "Two strokes meet in a high peak."],
  ["̌ˇ", "The opening of the caron faces up."],
  ["̈¨", "Two points stay separate above the letter."],
  ["̇", "A single dot sits over the center."],
  ["̄¯", "The long horizontal needs a clear gap beneath it."],
  ["̃˜", "A shallow wave rises and falls above the letter."],
  ["̊˚", "The small ring needs an open center."],
  ["̆", "A short curve cradles an open space."],
  ["̋", "Two parallel cuts travel together without touching."],
  ["̧¸", "A small turn hangs under the letter."],
  ["̨", "A small hook turns back under the right side."],
]
const accent = (c) => accents.find(([chars]) => chars.includes(c))[1]
for (const [c, title, group] of inventory) {
  if (notes.has(c)) continue
  if (group === "Marks") {
    const combining = title.startsWith("COMBINING")
    add(
      c,
      combining ? "a~  e~  o~" : "~",
      accent(c) +
        (combining
          ? " This mark has zero advance. The letter before it supplies the width."
          : " This spacing form has room of its own."),
    )
  } else if (group === "Boxes") {
    const shape = title.startsWith("BOX")
    const block = "▁▂▃▄▅▆▇█".indexOf(c) + 1
    const edge = "▏▎▍▌▋▊▉".indexOf(c) + 1
    const word = shape
      ? (title.includes("HEAVY") ? "The heavy rule" : "The light rule") +
        " reaches the cell boundary. Its neighbors continue the stroke at the same height or along the same vertical."
      : block
        ? "Ink rises from the bottom through " +
          block +
          " of eight equal steps. Every level has the same width."
        : edge
          ? "The solid part starts at the left edge and fills " +
            edge +
            " of eight equal strips. Adjacent cells need no padding."
          : c === "░"
            ? "Evenly spaced dots create a pale surface with a repeatable edge."
            : "Half the cell carries solid ink. Its edge meets the next block without a side margin."
    const corner = { "╭": "╭────╮", "╮": "╭────╮", "╰": "╰────╯", "╯": "╰────╯" }
    const beside = title.includes("HEAVY") ? "━" : "─"
    const sample = title.endsWith("VERTICAL")
      ? "~ 1 l I ~"
      : title.endsWith("RIGHT")
        ? "~" + beside + beside
        : title.endsWith("LEFT")
          ? beside + beside + "~"
          : beside + "~" + beside
    add(c, corner[c] || (shape ? sample : "█~~█"), word)
  } else if (group === "Braille") {
    const mask = c.codePointAt(0) - 0x2800
    const dots = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => mask & (1 << (n - 1)))
    add(
      c,
      "⣿ ~ ⣿",
      mask
        ? "Raised positions " +
            dots.join(", ") +
            ". All 256 patterns use the same grid. A spinner can change shape without shifting the label beside it."
        : "The blank pattern still takes a full position. This is a Braille character, distinct from a space.",
    )
  } else if (group === "More Latin") {
    const [base, mark] = c.normalize("NFD")
    const markNote = "ďťľ".includes(c) ? "The caron moves beside the tall stem." : accent(mark)
    add(c, base + "  ~  " + base, markNote + " " + notes.get(base)[1])
  } else throw Error("Missing character note for " + c)
}

const sets = {
  dev: ["Developer"],
  base: ["Letters"],
  sign: ["Symbols"],
  latin: ["More Latin", "Marks"],
  grid: ["Boxes"],
  braille: ["Braille"],
}
const value = (c) => c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")
const label = (c) => ({ " ": "SP", " ": "NBSP", "⠀": "Blank" })[c]
const display = (c) => label(c) || (/\p{Mark}/u.test(c) ? "o" + c : c)
const nameOf = (c, title) => {
  if (/[A-Z]/.test(c)) return "Capital " + c
  if (/[a-z]/.test(c)) return "Lowercase " + c
  if (title.startsWith("LATIN ")) return (c.toUpperCase() === c ? "Capital " : "Lowercase ") + c
  const words = title
    .toLowerCase()
    .replace(/^latin (small|capital) letter /, "")
    .replace(/^digit /, "")
  return words[0].toUpperCase() + words.slice(1)
}
const commonNames = {
  "❯": "Prompt",
  "⌘": "Command",
  "⌥": "Option",
  "⎋": "Escape",
  "⌃": "Control",
  "⇧": "Shift",
  "⇥": "Tab",
  "⇪": "Caps Lock",
  "⌫": "Delete",
  "⌦": "Forward delete",
  "⏎": "Return",
  "⑂": "Branch",
  "✻": "Floret",
  "⎿": "Result",
  "✎": "Pencil",
  "❦": "Floral heart",
  "↺": "Retry",
  "◷": "Clock",
  "❐": "Copy",
  "⚠": "Warning",
  "⏺": "Record",
  "✔": "Heavy check",
  "✘": "Heavy cross",
  "✓": "Check",
  "✗": "Cross",
  "−": "Minus",
}
export const entries = inventory.map(([c, title, group]) => {
  const [sample, why] = notes.get(c)
  return { c, title, group, sample, why, name: commonNames[c] || nameOf(c, title), hex: value(c) }
})
export function glyphs(buttons, notify) {
  const $ = (id) => document.getElementById(id)
  const map = $("map")
  let selected,
    selection,
    group = "dev"
  function inspect(row, b) {
    selection?.setAttribute("aria-pressed", "false")
    b.setAttribute("aria-pressed", "true")
    selection = b
    selected = row.c
    $("letter").textContent = display(selected)
    $("letter").classList.toggle("blank", !!label(selected))
    $("code").textContent = "U+" + row.hex
    $("uname").textContent = row.name
    $("why").textContent =
      $("face").value === "Shearwater Mono" && "O0".includes(selected)
        ? "A small feather marks zero. The capital O stays empty, even at the same width."
        : row.why
    $("inUse").textContent = row.sample
  }
  function render() {
    const query = $("search").value
    const search = query.trim().toUpperCase().replace(/^U\+/, "")
    const cells = entries.filter(({ c, title, name, group: g, hex }) =>
      !query
        ? sets[group].includes(g)
        : query.length === 1
          ? c === query
          : !!search && (title.includes(search) || name.toUpperCase().includes(search) || hex === search),
    )
    if (!query && group === "dev") cells.sort((a, b) => developer.indexOf(a.c) - developer.indexOf(b.c))
    map.replaceChildren()
    map.scrollTop = 0
    $("noMatch").hidden = !!cells.length
    $("inspect").hidden = !cells.length
    for (const row of cells) {
      const b = document.createElement("button")
      b.textContent = display(row.c)
      b.title = row.title.toLowerCase() + " · U+" + row.hex
      b.setAttribute("aria-label", row.name + " · U+" + row.hex)
      b.dataset.code = row.hex
      if (label(row.c)) b.className = "blank"
      b.onclick = () => inspect(row, b)
      map.append(b)
    }
    map.firstChild?.click()
  }
  $("copyChar").onclick = async () => {
    try {
      await navigator.clipboard.writeText(selected)
      notify("Copied U+" + value(selected))
    } catch {
      const field = document.createElement("input")
      field.readOnly = true
      field.value = selected
      $("inspect").append(field)
      field.focus()
      field.select()
      field.onblur = () => field.remove()
      notify("Character selected. Use Copy to save it.")
    }
  }
  buttons("set", (v) => {
    group = v
    $("search").value = ""
    render()
  })
  $("search").oninput = () => {
    for (const b of $("sets").children)
      b.setAttribute("aria-pressed", String(!$("search").value && group === b.dataset.set))
    render()
  }
  render()
}
