import { glyphs } from "./glyphs.js"
import { transcript } from "./transcript.js"
import { reader, measure } from "./reading.js"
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
const headline = $("headline")
const slider = $("scale")
function range(el) {
  el.style.setProperty("--fill", ((el.value - el.min) / (el.max - el.min)) * 100 + "%")
}
let auto = true
function setSize() {
  const family = $("face").value
  const canvas = document.createElement("canvas").getContext("2d")
  canvas.font = '100px "' + family + '"'
  const units = canvas.measureText("Shearwater").width / 100
  const fit = Math.floor($("type").clientWidth / (units + (family === "Shearwater" ? 0.04 : -0.24)))
  slider.max = Math.max(60, Math.round(fit * 1.38))
  if (auto) slider.value = fit
  $("type").style.setProperty("--px", slider.value + "px")
  $("size").textContent = slider.value + " px"
  range(slider)
}
function setFamily() {
  const family = $("face").value
  const reading = family === "Shearwater"
  for (const el of [$("type"), $("letter"), $("map"), $("inUse"), $("cuts")]) {
    el.style.setProperty("--type", `"${family}", ${reading ? "system-ui" : "monospace"}`)
  }
  headline.style.letterSpacing = reading ? "0em" : "-0.032em"
  auto = true
  setSize()
  document.fonts.load('100px "' + family + '"').then(setSize)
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
  for (const el of [$("type"), $("letter"), $("map"), $("inUse")]) {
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
  $("face").value = "Shearwater"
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
  if (v === "read") {
    if (!$("essay").hidden) history.replaceState(null, "", "#essay")
    measure()
  }
  all(".page").forEach((el) => (el.hidden = el.id !== v))
  if (v === "terminal") (await import("./terminal.js")).mount()
})

glyphs(buttons, notify)

function restorePage() {
  if (location.hash === "#essay") {
    document.querySelector("[data-page=read]").click()
    document.querySelector("[data-doc=essay]").click()
    // WebKit can scroll to the essay itself after the reader opens, hiding
    // the controls for comparing the same page in the system font.
    const showReader = () => {
      if (location.hash === "#essay") $("tabs").scrollIntoView()
    }
    if (document.readyState === "complete") showReader()
    else window.addEventListener("load", () => requestAnimationFrame(showReader), { once: true })
    return
  }
  // Old links to the voice quiz now show the same sentence in all three voices.
  if (location.hash === "#match") {
    document.querySelector("[data-page=voices]").click()
    document.querySelector("[data-view=sideBySide]").click()
    $("tabs").scrollIntoView()
    return
  }
  const choice = all("[data-page]").find((b) => b.dataset.page === location.hash.slice(1))
  if (choice) choice.click()
}
window.addEventListener("hashchange", restorePage)
restorePage()
