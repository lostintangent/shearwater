const $ = (id) => document.getElementById(id)
const el = $("tty")
const families = {
  custom: '"Shearwater Mono", monospace',
  micro: '"Shearwater Micro", monospace',
  system: 'ui-monospace, "SF Mono", Menlo, monospace',
}
const scene = $("scene"),
  family = $("family")
let view,
  driver,
  lib,
  light = false,
  cols = 54,
  px = 13,
  typed = "",
  started = false,
  grid = 0
const encoder = new TextEncoder(),
  decoder = new TextDecoder()
const paint = (text) => driver?.write(encoder.encode(text))
const step = (s, style) => "\x1b[" + style + "m" + s + "\x1b[0m"
const reset = "\x1b[0m\x1b[2J\x1b[H"
function editor(width) {
  const gutter = (s) => step(s, 90) + " │ "
  if (width < 48)
    return [
      step(" NORMAL ", "1;30;46") + step("\ue0b0", "36") + "  Review.swift",
      "",
      gutter(" 7") + step("// Check the build.", 3),
      gutter(" 8") + step("func", "1;36") + " matches() -> Bool {",
      gutter(" 9") + "  " + step("let", 36) + " id = " + step('"O1l-01I"', "33"),
      gutter("10") + "  " + step("return", "1;36") + " id == " + step("ref", "4;1"),
      gutter("11") + "}",
      "",
      " │ l1I|i │ 0Oo │ []{} │ _-−+",
      " │ café  │ cafe\u0301│ 雪   │ 🪽",
      " │ " + step("Bold", 1) + "  │ " + step("Italic", 3) + " │ " + step("Both", "1;3"),
      "",
      step("  Review.swift", "1") + "   " + step("10:18", "7"),
    ].join("\r\n")
  return [
    step(" NORMAL ", "1;30;46") + step("\ue0b0", "36") + "  Sources/Review.swift   " + step("⑂ main", "32"),
    "",
    gutter("  7") + step("// Compare what actually shipped.", 3),
    gutter("  8") + step("func", "1;36") + " matches(_ id: String) -> Bool {",
    gutter("  9") + "    " + step("let", 36) + " ref = " + step('"O1l-01I"', "33"),
    gutter(" 10") + "    " + step("return", "1;36") + " id == " + step("ref", "4;1"),
    gutter(" 11") + "}",
    "",
    "  │ l1I|i │ 0Oo │ []{} │ _-−+ │ != == =>",
    "  │ café  │ cafe\u0301 │ 雪   │ 🪽   │ " +
      step("Bold", 1) +
      " " +
      step("Italic", 3) +
      " " +
      step("Both", "1;3"),
    "",
    step("  Review.swift", "1") + "   " + step("10:18", "7") + (width > 55 ? "    UTF-8   LF   Swift" : ""),
  ].join("\r\n")
}
function tern() {
  // Reproduce Tern's two available widths and word wrap. The terminal itself
  // resolves cluster widths, fallback, bold, underline and selection.
  const two = cols === 55,
    n = two ? 43 : 46
  const row = (add) => {
    const prefix =
      (add ? step("▌", "1;36") : " ") +
      (two ? (add ? "     99 " : " 99     ") : " 99 ") +
      step(add ? "+" : "−", add ? 32 : 31) +
      " "
    const id = add ? step("01I", "1;4;7") : "O1l"
    const md =
      "- [x] **" +
      (add ? "cafe\u0301" : "café") +
      "** · 雪 [" +
      id +
      "](a_b.md) " +
      String.fromCharCode(96) +
      "id" +
      String.fromCharCode(96) +
      " · "
    return prefix + md + (two ? "\r\n" + " ".repeat(11) : "") + "end"
  }
  const comment = document.querySelector("#essay .excerpt").textContent
  const last = comment.lastIndexOf(" ")
  const lineBreak = comment.length > n ? "\r\n" + " ".repeat(cols - n - 1) : " "
  return [
    step(" README.md ", "1;7") + "  " + step("−1", 31) + "  " + step("+1", 32),
    "",
    row(false),
    row(true),
    (two ? " 100 100   " : " 100   ") +
      comment.slice(0, last) +
      lineBreak +
      step(comment.slice(last + 1), "1;33"),
    "",
    " ".repeat(cols - n - 1) + "─".repeat(n),
    "",
    step("  ▾ Review   ▸ Editor   ⌃O Open", "3"),
    "",
    step("  " + cols + " columns  /  " + n + " source cells", 36),
  ].join("\r\n")
}
function output() {
  return [
    step("$ ", 36) + "release status v2.4.1",
    "",
    step("  Staging", "1"),
    "  build      v2.4.1",
    "  tests      " + step("128 passed", 32),
    "  sign-in    " + step("verified", 32),
    "",
    step("  Production", "1"),
    "  build      v2.4.0",
    "  traffic    100%",
    "  v2.4.1     " + step("pending approval", 33),
    "",
    step("  No production changes.", 3),
  ].join("\r\n")
}
function draw() {
  let value =
    scene.value === "tern"
      ? tern()
      : scene.value === "type"
        ? typed
        : scene.value === "output"
          ? output()
          : editor(grid)
  if (driver) {
    paint(reset + (scene.value === "type" ? "\x1b[?25h" : "\x1b[?25l") + value)
  } else if (!lib) {
    el.textContent = value.replace(/\x1b\[[0-9;]*m/g, "").replace("\ue0b0", "▸")
  }
}
function palette() {
  const background = light ? "#f3f6ef" : "#102833",
    foreground = light ? "#102833" : "#f4faf6"
  el.parentElement.style.setProperty("--tty", background)
  el.style.setProperty("--type-color", foreground)
  $("invert")
    .querySelector("use")
    .setAttribute("href", light ? "#ic-moon" : "#ic-sun")
  return lib && { ...(light ? lib.TerminalTheme.light : lib.TerminalTheme.dark), background, foreground }
}
function showOverflow() {
  const screen = el.parentElement
  screen.classList.toggle("moreLeft", screen.scrollLeft > 1)
  screen.classList.toggle("moreRight", screen.scrollWidth - screen.clientWidth - screen.scrollLeft > 1)
}
function resize() {
  const width = scene.value === "tern" ? cols : null
  const m = document.createElement("canvas").getContext("2d")
  m.font = px + "px " + families[family.value]
  const advance = m.measureText("0").width
  el.style.width = width
    ? Math.ceil(advance * width) + parseFloat(getComputedStyle(el).paddingInlineStart) * 2 + "px"
    : "100%"
  // Keep the final word in view when a phone cannot fit the full diff.
  el.parentElement.scrollLeft = width === 54 ? el.scrollWidth : 0
  showOverflow()
  if (!driver) $("metrics").textContent = advance.toFixed(2) + " px per cell"
}
function configure() {
  const gap = $("gap"),
    ratio = gap.value === "1.29" ? 18 / 14 : Number(gap.value)
  gap.style.setProperty("--fill", ((ratio - 1.17) / 0.68) * 100 + "%")
  $("pt").textContent = px + " px"
  $("ratio").textContent = ratio.toFixed(2) + "×"
  if (view) {
    view.fontFamily = families[family.value]
    view.fontSize = px
    view.lineHeight = ratio
    view.theme = palette()
  } else {
    palette()
    el.style.fontFamily = families[family.value]
    el.style.fontSize = px + "px"
    el.style.lineHeight = ratio
  }
  const diff = scene.value === "tern",
    free = scene.value === "type"
  $("widths").hidden = !diff
  $("clear").hidden = !free
  $("swapCut").hidden = diff || free || !view
  $("swapCut").textContent = family.value === "micro" ? "Try Mono at 13 px" : "Try Micro at 12 px"
  $("gapLabel").hidden = diff
  document
    .querySelectorAll("[data-cols]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.cols == cols))
  const [heading, detail] = {
    output: [
      "Which build is live?",
      "Compare the last digit on the two build lines. Now switch between Mono at 13 px and Micro at 12 px. The lowercase letters stay 7 px tall. How many columns fit?",
    ],
    editor: [
      "Is that a zero or an O?",
      "On line 9, look inside the zero for a feather. The one has a flag and the lowercase l curls at the foot. Try the same line in System mono.",
    ],
    tern: [
      "Watch the last word",
      "Switch from 54 to 55 columns. Tern adds a second set of line numbers, leaving 43 spaces for 44 characters. The last word drops to the next line.",
    ],
    type: [
      "Try a line of your own.",
      "Click in the terminal to type or paste. This scratchpad echoes text locally and never executes commands.",
    ],
  }[scene.value]
  $("case").textContent = heading
  $("explain").textContent = detail
  resize()
  draw()
}
// Compare only grids Thrush has actually drawn at this width.
let lastGrid, previousCut
function report(t) {
  grid = t.columns
  const width = el.getBoundingClientRect().width
  const standard = (family.value === "custom" && px === 13) || (family.value === "micro" && px === 12)
  const compare = standard && ["editor", "output"].includes(scene.value)
  // A single change of cut can resize the grid twice, once for the
  // family and once for the size. Keep the reading before both changes.
  if (!compare || lastGrid?.width !== width) previousCut = null
  else if (lastGrid.family !== family.value) previousCut = lastGrid
  $("metrics").textContent = previousCut
    ? previousCut.columns + " → " + grid + " columns"
    : grid + " × " + t.rows + " cells"
  lastGrid = compare ? { width, columns: grid, family: family.value } : null
}
function echo(bytes) {
  if (scene.value !== "type") return
  const t = decoder.decode(bytes, { stream: true })
  if (t === "\x7f" || t === "\b") {
    const a = Array.from(typed)
    if (a.pop() === "\n") a.pop()
    typed = a.join("")
  } else if (!t.startsWith("\x1b"))
    typed = (
      typed +
      t
        .replace(/\r\n?/g, "\n")
        .replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g, "")
        .replace(/\n/g, "\r\n")
    ).slice(-5000)
  draw()
}
export async function mount() {
  if (started) {
    resize()
    return
  }
  started = true
  el.parentElement.addEventListener("scroll", showOverflow)
  scene.onchange = () => {
    configure()
    if (scene.value === "type") view?.focus()
  }
  family.onchange = () => {
    if (family.value !== "system") px = family.value === "micro" ? 12 : 13
    configure()
  }
  $("swapCut").onclick = () => {
    family.value = family.value === "micro" ? "custom" : "micro"
    family.onchange()
  }
  $("gap").oninput = configure
  $("minus").onclick = () => {
    px = Math.max(9, px - 1)
    configure()
  }
  $("plus").onclick = () => {
    px = Math.min(24, px + 1)
    configure()
  }
  $("invert").onclick = () => {
    light = !light
    configure()
  }
  $("clear").onclick = () => {
    typed = ""
    draw()
    view?.focus()
  }
  for (const b of document.querySelectorAll("[data-cols]"))
    b.onclick = () => {
      cols = Number(b.dataset.cols)
      configure()
    }
  await Promise.all(
    Object.values(families)
      .slice(0, 2)
      .flatMap((name) =>
        ["", "bold", "italic", "bold italic"].map((style) => document.fonts.load(style + " 13px " + name)),
      ),
  )
  try {
    lib = await import("./thrush.js")
    const client = new lib.TerminalClient({
      pty(t) {
        driver = t
        report(t)
        draw()
        return {
          write: echo,
          resize(c, r) {
            t.resize(c, r)
            report({ columns: c, rows: r })
            draw()
          },
          close() {},
        }
      },
    })
    view = new lib.TerminalView({
      element: el,
      client,
      fontFamily: families[family.value],
      fontSize: px,
      theme: palette(),
      lineHeight: 18 / 14,
      cursorBlinks: false,
      showsKeyRow: false,
    })
    $("engine").textContent = "Thrush · WebGL 2"
  } catch {
    driver = lib = null
    el.classList.add("fallback")
    $("engine").textContent = "Text preview · WebGL unavailable"
    scene.querySelector("[value=type]").disabled = true
    if (scene.value === "type") scene.value = "output"
  }
  window.addEventListener("resize", resize)
  configure()
}
