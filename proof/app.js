import { transcript } from "./transcript.js"
import { reader, measure, conditions, reports, showReport, reviewMistakes } from "./reading.js"
const $ = (id) => document.getElementById(id)
const all = (s) => Array.from(document.querySelectorAll(s))
const buttons = (attr, fn) => {
  const set = all("[data-" + attr + "]")
  set.forEach(
    (button) =>
      (button.onclick = () => {
        set.forEach((b) => b.setAttribute("aria-pressed", b === button))
        fn(button.dataset[attr])
      }),
  )
}
let toast
function notify(message) {
  $("notice").textContent = message
  clearTimeout(toast)
  toast = setTimeout(() => ($("notice").textContent = ""), 2200)
}
const scheme = window.matchMedia("(prefers-color-scheme: dark)")
function theme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light"
  $("theme")
    .querySelector("use")
    .setAttribute("href", dark ? "#ic-sun" : "#ic-moon")
}
theme(scheme.matches)
scheme.onchange = () => theme(scheme.matches)
$("theme").onclick = () => theme(document.documentElement.dataset.theme !== "dark")
$("notes").onclick = async () => {
  $("journal").showModal()
  $("journal").scrollTop = 0
  if (!$("notesBody").children.length) {
    const res = await fetch("notes.html")
    $("notesBody").innerHTML = await res.text()
    $("notesBody")
      .querySelectorAll("a")
      .forEach((link) => {
        link.target = "_blank"
        link.rel = "noopener"
      })
  }
}
$("gpu").onclick = async () => {
  await $("notes").onclick()
  const heading = $("cost")
  if (heading) $("journal").scrollTop = heading.offsetTop - 78
}
$("dismiss").onclick = () => $("journal").close()
$("journal").onclick = (e) => {
  if (e.target === $("journal")) $("journal").close()
}
const headline = $("headline")
const slider = $("scale")
function range(el) {
  el.style.setProperty("--fill", ((el.value - el.min) / (el.max - el.min)) * 100 + "%")
}
let auto = true
function setSize() {
  const family = "Shearwater " + $("face").value
  const canvas = document.createElement("canvas").getContext("2d")
  canvas.font = '100px "' + family + '"'
  const units = canvas.measureText("Shearwater").width / 100
  const fit = Math.floor($("type").clientWidth / (units + ($("face").value === "Text" ? 0.04 : -0.24)))
  slider.max = Math.max(60, Math.round(fit * 1.38))
  if (auto) slider.value = fit
  $("type").style.setProperty("--px", slider.value + "px")
  $("size").textContent = slider.value + " px"
  range(slider)
}
function setFamily() {
  const face = $("face").value
  for (const el of [$("type"), $("letter"), $("map"), $("cuts")]) {
    el.style.setProperty("--type", '"Shearwater ' + face + '", monospace')
  }
  headline.style.letterSpacing = face === "Text" ? "0em" : "-0.032em"
  auto = true
  setSize()
  document.fonts.load('100px "Shearwater ' + face + '"').then(setSize)
  document.querySelector("#map [aria-pressed=true]")?.click()
}
$("face").onchange = setFamily
setFamily()
new ResizeObserver(setSize).observe($("hero"))
slider.oninput = () => {
  auto = false
  setSize()
}
buttons("cut", (v) => {
  for (const el of [$("type"), $("letter"), $("map")]) {
    el.style.fontStyle = v % 2 ? "italic" : "normal"
    el.style.fontWeight = v >= 2 ? "700" : "400"
  }
})
$("edit").onclick = () => {
  headline.focus()
  headline.select()
}
headline.onkeydown = (e) => {
  if (e.key === "Enter") headline.blur()
}
headline.onblur = () => {
  if (!headline.value) headline.value = "Shearwater"
  headline.scrollLeft = 0
}
$("toggle").onclick = () => {
  $("guides").hidden = !$("guides").hidden
  $("toggle").setAttribute("aria-pressed", !$("guides").hidden)
}
$("reset").onclick = () => {
  auto = true
  $("face").value = "Text"
  setFamily()
  headline.value = "Shearwater"
  headline.scrollLeft = 0
  document.querySelector('[data-cut="0"]').click()
  if ($("guides").hidden) $("toggle").click()
  setSize()
}
transcript(buttons)
reader(buttons, range)
buttons("page", async (v) => {
  if (location.hash.slice(1) !== v) history.replaceState(null, "", "#" + v)
  if (v === "read") measure()
  all(".page").forEach((el) => (el.hidden = el.id !== v))
  if (v === "terminal") (await import("./terminal.js")).mount()
  if (v !== "test" && !$("trial").hidden) stop()
})
const before = $("before"),
  after = $("after")
let hash = true,
  on = true
function updateFeature() {
  const active = on && (!hash || [before, after].every((el) => /^[0-9a-f]+$/i.test(el.value)))
  for (const el of [before, after]) {
    el.style.fontFeatureSettings = active && hash ? '"ss02"' : "normal"
    // Some browsers give HarfBuzz a regular space for both code points.
    // Select the font's explicit alternate from the unmodified input.
    const mirror = el.previousElementSibling
    mirror.hidden = !active || hash
    el.classList.toggle("traced", !mirror.hidden)
    mirror.replaceChildren()
    if (!mirror.hidden) {
      for (const part of el.value.split(/(\u00A0)/)) {
        if (part === "\u00A0") {
          const mark = document.createElement("span")
          mark.textContent = "␣"
          mark.style.fontFeatureSettings = '"ss03"'
          mirror.append(mark)
        } else mirror.append(part)
      }
      mirror.scrollLeft = el.scrollLeft
    }
  }
  $("enable").setAttribute("aria-checked", on)
  $("enable").querySelector("strong").textContent = hash ? "Group in fours" : "Show spaces"
  $("tag").textContent = hash ? (on && !active ? "Hex only" : "ss02") : "ss01"
}
function resetAnswer() {
  $("answer").textContent = ""
  $("find").hidden = false
  updateFeature()
}
function resetSample() {
  before.value = hash ? "7f3ac2e109b6ff048e4d" : "git switch -c work"
  after.value = hash ? "7f3ac2e109b8ff048e4d" : "git switch\u00a0-c work"
  if (hash) for (const el of [before, after]) el.value += window.innerWidth >= 820 ? "92804c16be70" : "9280"
  $("first").textContent = hash ? "Reviewed" : "Expected"
  $("second").textContent = hash ? "Deployed" : "Pasted"
  for (const el of [before, after])
    el.setAttribute(
      "aria-label",
      $(el === before ? "first" : "second").textContent + (hash ? " commit" : " command"),
    )
  $("use").textContent = hash ? "Code review" : "Command review"
  $("aim").textContent = hash ? "Same commit?" : "Same command?"
  $("reason").textContent = hash
    ? "One digit can point to an entirely different build. Compare these editable IDs in groups of four. Copy either one and you get the original text."
    : "A nonbreaking space can change how a shell splits a command. A low cup marks an ordinary space. A stem in the cup marks a nonbreaking one."
  on = true
  resetAnswer()
}
buttons("demo", (v) => {
  hash = v === "hash"
  resetSample()
})
$("new").onclick = resetSample
$("enable").onclick = () => {
  on = !on
  updateFeature()
}
for (const el of [before, after]) {
  el.oninput = resetAnswer
  el.onscroll = () => {
    el.previousElementSibling.scrollLeft = el.scrollLeft
    const other = el === before ? after : before
    if (Math.abs(other.scrollLeft - el.scrollLeft) > 1) other.scrollLeft = el.scrollLeft
  }
}
$("find").onclick = () => {
  const [a, b] = [before.value, after.value].map((s) => Array.from(s))
  const fmt = (c) =>
    c === undefined
      ? "end"
      : c === " "
        ? "space (U+0020)"
        : c === "\u00a0"
          ? "nonbreaking space (U+00A0)"
          : JSON.stringify(c)
  const changes = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i).filter(
    (i) => a[i] !== b[i],
  )
  if (!changes.length) $("answer").textContent = "Identical text."
  else {
    const i = changes[0]
    $("answer").textContent =
      `${changes.length > 1 ? "First difference at p" : "P"}osition ${i + 1} · ${fmt(a[i])} → ${fmt(b[i])}`
    const start = b.slice(0, i).join("").length
    after.focus({ preventScroll: true })
    after.setSelectionRange(start, start + (b[i]?.length || 0))
    after.scrollLeft = Math.max(0, ((i - 5) * parseFloat(getComputedStyle(after).fontSize) * 8) / 13)
  }
  $("find").hidden = true
}
for (const b of all("[data-copy]"))
  b.onclick = async () => {
    const el = $(b.dataset.copy)
    try {
      await navigator.clipboard.writeText(el.value)
      notify("Copied original text")
    } catch {
      el.select()
      notify("Text selected. Use Copy to save it.")
    }
  }
resetSample()

const explanations = {
  0: ["Zero", "A feather inside the counter separates zero from the open capital O."],
  O: ["Capital O", "Straight sides keep the outline calm beside a marked zero."],
  l: ["Lowercase l", "A high flag and a sweeping foot keep it separate from a pipe."],
  I: ["Capital I", "Full slabs at the cap and baseline identify this as a letter."],
  1: ["One", "A sloping flag and a broad foot distinguish the digit."],
  i: ["Lowercase i", "A wide foot and a square-rounded dot hold the center of the cell."],
  a: ["Lowercase a", "Two storeys in the upright, a single bowl in Italic. Try the styles above."],
  s: ["Lowercase s", "This is the letter on the wing, drawn there in Bold."],
  "-": ["Hyphen", "Shorter and a little lower than the mathematical minus."],
  "−": ["Minus", "The horizontal stroke has the same center and weight as plus."],
}
const chars = {
  base: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  sign: "!@#$%^&*()_+-=<>?/\\|{}[]:;.,~\u0060\"'−×÷±≠≈≤≥∞→←↑↓↵✓✗⑂⌘⌃⊤▌▸▾│┼",
  latin: "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïñòóôõöøùúûüýÿþčĎĞłŁňŒœřŞšŽ",
}
function map(set) {
  $("map").replaceChildren()
  for (const ch of chars[set]) {
    const b = document.createElement("button")
    b.textContent = ch
    b.onclick = () => {
      all("#map button").forEach((el) => el.setAttribute("aria-pressed", el === b))
      $("letter").textContent = ch
      $("code").textContent = "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")
      $("uname").textContent = explanations[ch]?.[0] || "Character " + ch
      $("why").textContent =
        $("face").value === "Text" && "ilI".includes(ch)
          ? "Shorter strokes let narrow letters sit closer together in running text."
          : explanations[ch]?.[1] ||
            "The advance stays the same in every style. Compare the outlines above."
    }
    $("map").append(b)
  }
  $("map").firstChild.click()
}
map("base")
buttons("set", map)

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
let trials,
  active,
  startTime,
  pending,
  outcomes = true
buttons("kind", (v) => {
  outcomes = v === "outcome"
  $("testTitle").textContent = outcomes
    ? "Does the evidence support the claim?"
    : "Can you catch one changed digit?"
  $("testPrompt").textContent = outcomes
    ? "Read each short report. Choose Yes if the claim is accurate and No if it contradicts the evidence. The font names stay hidden until the end."
    : "Decide if the two IDs match. You’ll see the names of the styles at the end."
  $("testIntro").textContent = outcomes
    ? "Compare Shearwater and system type, each with and without bold evidence. Each setting gets two true claims and two false ones in random order."
    : "Each style gets two matches and two mismatches in random order. The clock starts when the pair appears."
  $("rounds").textContent = outcomes ? "16" : "12"
})
function restorePage() {
  if (location.hash === "#match") {
    // Let the browser finish fragment navigation before moving focus.
    if (document.readyState !== "complete") {
      window.addEventListener("load", () => requestAnimationFrame(restorePage), { once: true })
      return
    }
    document.querySelector("[data-page=voices]").click()
    $("tabs").scrollIntoView()
    $("matchVoices").click()
    return
  }
  const choice = all("[data-page]").find((b) => b.dataset.page === location.hash.slice(1))
  if (choice) choice.click()
}
window.addEventListener("hashchange", restorePage)
const clock = () => performance.now()
function stop() {
  clearTimeout(pending)
  active = null
  $("trial").hidden = $("results").hidden = true
  $("ready").hidden = false
}
function show() {
  const t = trials.find((t) => !t.ms)
  if (!t) return finish()
  $("count").textContent = `Trial ${trials.indexOf(t) + 1} of ${trials.length}`
  $("story").hidden = !outcomes
  $("pair").hidden = outcomes
  const pair = $(outcomes ? "story" : "pair")
  if (outcomes) showReport(t)
  else {
    pair.style.fontFamily = t.style === 0 ? "var(--sys)" : "var(--type)"
    pair.style.fontFeatureSettings = t.style === 2 ? '"ss02"' : "normal"
    pair.firstElementChild.textContent = t.a
    pair.lastElementChild.textContent = t.b
  }
  pair.style.visibility = "visible"
  $("same").disabled = $("different").disabled = false
  requestAnimationFrame(() => {
    if (!$("trial").hidden) {
      active = t
      startTime = clock()
    }
  })
}
function record(answer) {
  if (!active) return
  active.ms = Math.max(1, clock() - startTime)
  active.correct = answer === active.match
  active = null
  $("same").disabled = $("different").disabled = true
  $(outcomes ? "story" : "pair").style.visibility = "hidden"
  pending = setTimeout(show, 220)
}
async function start() {
  $("start").disabled = true
  try {
    await Promise.all(
      ["Text", "Mono"].flatMap((name) =>
        [400, 700].map((weight) => document.fonts.load(weight + ' 17px "Shearwater ' + name + '"')),
      ),
    )
  } catch {
    notify("Fonts did not load. Check your connection and retry.")
    return
  } finally {
    $("start").disabled = false
  }
  if ($("test").hidden) return
  const digits = "0123456789abcdef"
  const rand = () => digits[Math.floor(Math.random() * 16)]
  const slots = [2 + Math.floor(Math.random() * 6), 11 + Math.floor(Math.random() * 5)]
  $("yes").textContent = outcomes ? "Yes" : "Same"
  $("no").textContent = outcomes ? "No" : "Different"
  $("yesKey").textContent = outcomes ? "Y" : "S"
  $("noKey").textContent = outcomes ? "N" : "D"
  trials = outcomes
    ? reports(shuffle)
    : shuffle(
        [0, 1, 2].flatMap((style) =>
          [-1, -1, ...slots].map((idx) => {
            const a = Array.from({ length: 18 }, rand).join("")
            let b = a
            if (idx !== -1) {
              let d = rand()
              while (d === a[idx]) d = rand()
              b = a.slice(0, idx) + d + a.slice(idx + 1)
            }
            return { style, match: idx === -1, a, b }
          }),
        ),
      )
  $("ready").hidden = $("results").hidden = true
  $("trial").hidden = false
  show()
}
function finish() {
  $("trial").hidden = true
  $("results").hidden = false
  const scores = $("scores")
  scores.innerHTML = "<div><span>Style</span><span>Correct</span><span>Median</span></div>"
  reviewMistakes(outcomes ? trials : [])
  const labels = outcomes ? conditions : ["System", "Shearwater", "Grouped"]
  labels.forEach((name, i) => {
    const rr = trials.filter((t) => t.style === i)
    const ts = rr.map((t) => t.ms).sort((a, b) => a - b)
    scores.insertAdjacentHTML(
      "beforeend",
      `<div><span>${name}</span><span>${rr.filter((t) => t.correct).length} / 4</span><span>${((ts[1] + ts[2]) / 2000).toFixed(2)} s</span></div>`,
    )
  })
}
$("start").onclick = start
$("again").onclick = stop
$("same").onclick = () => record(true)
$("different").onclick = () => record(false)
$("abandon").onclick = stop
document.addEventListener("keydown", (e) => {
  if (
    !active ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.repeat ||
    $("journal").open ||
    $("sourceDialog").open ||
    e.target.tagName === "INPUT"
  )
    return
  const key = e.key.toUpperCase()
  if (key === $("yesKey").textContent || key === $("noKey").textContent)
    record(key === $("yesKey").textContent)
})

restorePage()
