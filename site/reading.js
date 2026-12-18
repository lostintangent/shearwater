import { replay } from "./replay.js"

// Keep the sample text in place while the type and emphasis change.
const $ = (id) => document.getElementById(id)
const passage = $("passage")

// Measure the first character of each word in the actual layout. Compare
// line numbers, not pixels, so differing ascenders do not count as a move.
function lines() {
  const body = passage.querySelector(":scope > div:not([hidden])")
  const range = new Range()
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
  const result = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const block = node.parentElement.closest("p,h3,h4,pre")
    if (!block) continue
    const top = block.getBoundingClientRect().top
    const height = parseFloat(getComputedStyle(block).lineHeight)
    for (const match of node.data.matchAll(/(?:^|\s)(\S+)/g)) {
      if (!/[\p{L}\p{N}]/u.test(match[1])) continue
      const index = match.index + match[0].length - match[1].length
      range.setStart(node, index)
      range.setEnd(node, index + 1)
      const rect = range.getBoundingClientRect()
      result.push(Math.floor((rect.top + rect.height / 2 - top) / height))
    }
  }
  return result
}

let pending
export function measure() {
  cancelAnimationFrame(pending)
  pending = requestAnimationFrame(() => {
    if ($("read").hidden || $("lineChanges").hidden) return
    const mode = passage.dataset.mode
    passage.dataset.mode = "plain"
    const initial = lines()
    passage.dataset.mode = mode
    const changed = lines().filter((line, i) => line !== initial[i]).length
    $("movement").textContent =
      mode === "plain" ? "Original lines" : changed + (changed === 1 ? " word rewrapped" : " words rewrapped")
  })
}

// If a preference changes midway through a page, keep the first visible
// word near its former height. A font change can move it to another line.
function holdPlace(change) {
  const tools = $("readingTools")
  const top = tools.getBoundingClientRect().bottom
  if ($("reader").getBoundingClientRect().top > 0 || passage.getBoundingClientRect().top >= top) {
    change()
    return
  }
  const range = new Range()
  for (const block of passage.querySelectorAll("h3,h4,p,pre")) {
    if (block.getBoundingClientRect().bottom < top) continue
    const cursor = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
    while (cursor.nextNode()) {
      for (const word of cursor.currentNode.data.matchAll(/\S+/gu)) {
        range.setStart(cursor.currentNode, word.index)
        range.setEnd(cursor.currentNode, word.index + 1)
        const y = range.getBoundingClientRect().top
        if (y < top - 1 || y >= innerHeight) continue
        change()
        const shift = tools.getBoundingClientRect().height
        scrollBy(0, Math.round(range.getBoundingClientRect().top - Math.max(y, shift)))
        return
      }
    }
  }
  change()
}

export function reader(buttons, range) {
  const complete = replay($("answer"), $("play"), $("finish"), $("status"))
  const main = document.querySelector("main")
  const phone = matchMedia("(max-width: 780px)")
  const wide = $("wide")
  const tune = $("tune")
  const preferences = $("preferences")
  let doc = "story"
  let customSize = false

  function settings(open) {
    const compact = phone.matches || main.classList.contains("focused")
    tune.hidden = !compact
    tune.setAttribute("aria-expanded", compact && open)
    preferences.hidden = compact && !open
    const parent = compact ? $("readingTools") : $("readingAside")
    if (preferences.parentElement !== parent) parent.append(preferences)
  }
  function focusView(on) {
    const opening =
      passage.getBoundingClientRect().top >= $("readingTools").getBoundingClientRect().bottom - 1
    holdPlace(() => {
      main.classList.toggle("focused", on)
      wide.setAttribute("aria-pressed", on)
      wide.title = on ? "Exit reading view" : "Reading view"
      wide.querySelector("use").setAttribute("href", on ? "#ic-back" : "#ic-wide")
      settings(false)
    })
    if (opening && !$("read").hidden) (on ? $("reader") : $("tabs")).scrollIntoView()
  }
  wide.onclick = () => focusView(!main.classList.contains("focused"))
  tune.onclick = () => holdPlace(() => settings(preferences.hidden))
  phone.onchange = () => settings(false)
  settings(false)
  document.addEventListener("keydown", (e) => {
    if ($("read").hidden || e.key !== "Escape") return
    if (tune.getAttribute("aria-expanded") === "true") {
      tune.click()
      tune.focus({ preventScroll: true })
    } else if (main.classList.contains("focused")) {
      focusView(false)
      wide.focus({ preventScroll: true })
    }
  })

  function size() {
    const px = $("readPx").value + " px"
    passage.style.fontSize = $("readPx").value + "px"
    $("readSize").textContent = px
    range($("readPx"))
    measure()
  }
  function leading() {
    const ratio = ($("leading").value / 100).toFixed(2)
    passage.style.lineHeight = ratio
    $("leadingValue").textContent = ratio
    range($("leading"))
    measure()
  }
  $("readPx").oninput = () => {
    customSize = true
    holdPlace(size)
  }
  $("leading").oninput = () => holdPlace(leading)
  $("stack").onchange = () => {
    holdPlace(() => (passage.dataset.font = $("stack").value))
    measure()
  }
  leading()
  size()

  buttons("doc", (next) => {
    const scrolled = $("reader").getBoundingClientRect().top <= 1
    if (next !== doc) complete()
    doc = next
    history.replaceState(null, "", "#" + doc)
    for (const sample of passage.children) sample.hidden = doc !== sample.id
    const story = doc === "story",
      reply = doc === "reply",
      essay = doc === "essay"
    $("storyClue").hidden = !story
    $("replyClue").hidden = $("replyTools").hidden = !reply
    $("longRead").hidden = !essay
    $("quickRead").hidden = story || reply || essay
    $("chatClue").hidden = doc !== "chat"
    $("reportClue").hidden = doc !== "report"
    $("lineChanges").hidden = story || reply
    $("afterRead").hidden = reply || doc === "report"
    $("nextPage").hidden = !story
    $("continueReading").hidden = !essay && doc !== "chat"
    $("continueReading").querySelector("span").textContent = essay
      ? "Try 54 and 55 columns"
      : "Check the release log"
    if (!customSize) {
      $("readPx").value = story || essay ? "19" : "17"
      size()
    }
    if (essay) document.querySelector('button[data-mode="plain"]').click()
    if (scrolled) $("reader").scrollIntoView()
    measure()
  })
  buttons("mode", (mode) => {
    passage.dataset.mode = mode
    measure()
  })
  buttons("stress", (weight) => {
    $("answer").style.setProperty("--stress", weight)
  })
  $("nextPage").onclick = () => {
    document.querySelector("[data-doc=reply]").click()
    $("reader").scrollIntoView()
    passage.focus({ preventScroll: true })
  }
  $("continueReading").onclick = () => {
    const tab = document.querySelector("[data-page=terminal]")
    tab.click()
    $("scene").value = doc === "essay" ? "tern" : "output"
    $("scene").dispatchEvent(new Event("change"))
    tab.focus({ preventScroll: true })
    $("tabs").scrollIntoView({ block: "start" })
  }

  new ResizeObserver(measure).observe(passage)
  document.fonts.addEventListener("loadingdone", measure)
  return {
    current: () => doc,
    leave() {
      complete()
      if (main.classList.contains("focused")) focusView(false)
      settings(false)
    },
  }
}
