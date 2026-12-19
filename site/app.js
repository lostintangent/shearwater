import { glyphs } from "./glyphs.js"
import { transcript } from "./transcript.js"
import { reader, measure } from "./reading.js"
const $ = (id) => document.getElementById(id)
const all = (s) => Array.from(document.querySelectorAll(s))
const buttons = (attr, fn) => {
  const set = all("button[data-" + attr + "]")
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
  document.querySelector('[data-weight="550"]').hidden = !reading
  if (!reading && weight === "550") document.querySelector('[data-weight="400"]').click()
  $("type").style.setProperty("--cap", reading ? "-0.396em" : "-0.355em")
  headline.style.letterSpacing = reading ? "0em" : "-0.032em"
  auto = true
  setSize()
  document.fonts.load('100px "' + family + '"').then(setSize)
  document.querySelector("#map [aria-pressed=true]")?.click()
}
let weight = "400"
let italic = false
function traits() {
  $("italic").setAttribute("aria-pressed", italic)
  for (const el of [$("type"), $("letter"), $("map"), $("inUse")]) {
    el.style.fontWeight = weight
    el.style.fontStyle = italic ? "italic" : "normal"
  }
}
buttons("weight", (value) => {
  weight = value
  traits()
})
$("italic").onclick = () => {
  italic = !italic
  traits()
}
$("face").onchange = setFamily
setFamily()
new ResizeObserver(setSize).observe($("hero"))
slider.oninput = () => {
  auto = false
  setSize()
}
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
  italic = false
  document.querySelector('[data-weight="400"]').click()
  if ($("guides").hidden) $("toggle").click()
  setSize()
}
const replies = transcript(buttons, range)
const reading = reader(buttons, range)
buttons("page", async (v) => {
  if (v !== "read") reading.leave()
  const hash = v === "read" ? reading.current() : v === "replies" ? replies.current() : v
  if (location.hash.slice(1) !== hash) history.replaceState(null, "", "#" + hash)
  all(".page").forEach((el) => (el.hidden = el.id !== v))
  if (v === "read") measure()
  if (v === "terminal") (await import("./terminal.js")).mount()
})

glyphs(buttons, notify)

// Keep the sample switcher visible when following a deep link to a passage.
function showSample(id) {
  const target = $(id)
  const show = () => {
    if (target.getClientRects().length) $("tabs").scrollIntoView()
  }
  if (document.readyState === "complete") show()
  else window.addEventListener("load", () => requestAnimationFrame(show), { once: true })
}
function restorePage() {
  const sample = all("[data-doc]").find((b) => b.dataset.doc === location.hash.slice(1))
  if (sample || location.hash === "#read") {
    document.querySelector("[data-page=read]").click()
    const selected = sample || document.querySelector("[data-doc=story]")
    selected.click()
    showSample(selected.dataset.doc)
    return
  }
  // Preserve old links to the photo conversation.
  const source = $(location.hash.slice(1))
  const original = source?.matches("#photos article")
  if (original || ["#replies", "#photos", "#voices", "#match"].includes(location.hash)) {
    replies.choose(location.hash === "#replies" ? "requests" : "photos")
    document.querySelector("[data-page=replies]").click()
    if (original) {
      history.replaceState(null, "", "#" + source.id)
      source.scrollIntoView({ block: "center" })
    } else {
      showSample("replies")
    }
    return
  }
  const choice = all("[data-page]").find((b) => b.dataset.page === location.hash.slice(1))
  if (choice) choice.click()
}
window.addEventListener("hashchange", restorePage)
restorePage()
