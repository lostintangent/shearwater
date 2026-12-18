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
    if ($("read").hidden) return
    const mode = passage.dataset.mode
    passage.dataset.mode = "plain"
    const initial = lines()
    passage.dataset.mode = mode
    const changed = lines().filter((line, i) => line !== initial[i]).length
    $("movement").textContent =
      mode === "plain" ? "Original lines" : changed + (changed === 1 ? " word rewrapped" : " words rewrapped")
  })
}

export function reader(buttons, range) {
  buttons("doc", (v) => {
    history.replaceState(null, "", v === "essay" ? "#essay" : "#read")
    for (const doc of passage.children) doc.hidden = v !== doc.id
    $("longRead").hidden = v !== "essay"
    $("quickRead").hidden = v === "essay"
    $("chatClue").hidden = v !== "chat"
    $("reportClue").hidden = v !== "report"
    $("continueReading").hidden = v === "report"
    $("continueReading").querySelector("span").textContent =
      v === "essay" ? "Try 54 and 55 columns" : "Check the release log"
    // A first read of the essay should have an even texture.
    if (v === "essay") document.querySelector('button[data-mode="plain"]').click()
    measure()
  })
  buttons("mode", (v) => {
    passage.dataset.mode = v
    measure()
  })
  $("stack").onchange = () => {
    passage.dataset.font = $("stack").value
    measure()
  }
  $("readPx").oninput = () => {
    const size = $("readPx").value + "px"
    passage.style.fontSize = size
    $("readSize").textContent = $("readPx").value + " px"
    range($("readPx"))
    measure()
  }
  $("leading").oninput = () => {
    const ratio = ($("leading").value / 100).toFixed(2)
    passage.style.lineHeight = ratio
    $("leadingValue").textContent = ratio
    range($("leading"))
    measure()
  }
  $("leading").oninput()
  $("readPx").oninput()
  $("continueReading").onclick = () => {
    const tab = document.querySelector("[data-page=terminal]")
    tab.click()
    $("scene").value = $("essay").hidden ? "output" : "tern"
    $("scene").dispatchEvent(new Event("change"))
    tab.focus({ preventScroll: true })
    $("tabs").scrollIntoView({ block: "start" })
  }
  new ResizeObserver(measure).observe(passage)
  document.fonts.addEventListener("loadingdone", measure)
}
