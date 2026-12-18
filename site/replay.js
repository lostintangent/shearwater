// Replay the sample in its original text nodes. A word and its punctuation
// may span several nodes, as in <strong>45°</strong>. Keep them together.
function scriptFor(answer) {
  const nodes = new Map()
  const words = []
  const cursor = document.createTreeWalker(answer, NodeFilter.SHOW_TEXT)
  while (cursor.nextNode()) {
    const node = cursor.currentNode
    const block = node.parentElement.closest("h4,p")
    if (!block) continue
    nodes.set(node, node.data)
    for (const text of node.data.match(/\s*\S+|\s+$/gu) || []) {
      const last = words.at(-1)
      if (!last || last.block !== block || /^\s/u.test(text) || /\s$/u.test(last.end)) {
        words.push({ block, parts: [], marks: [], end: "" })
      }
      const word = words.at(-1)
      word.parts.push({ node, text })
      word.end = text
    }
    const mark = node.parentElement.closest("strong,em")
    if (mark && node === mark.lastChild) words.at(-1).marks.push(mark)
  }
  return { nodes, words }
}

export function replay(answer, play, finish, status) {
  const { nodes, words } = scriptFor(answer)
  const marks = answer.querySelectorAll("strong,em")
  let index = 0
  let state = "complete"
  let timer
  let waiting = []

  function update(next) {
    state = next
    finish.hidden = state === "complete"
    play.textContent = state === "complete" ? "Replay reply" : state === "playing" ? "Pause" : "Resume"
    play.classList.toggle("playing", state === "playing")
    answer.setAttribute("aria-busy", state === "playing")
    status.textContent =
      state === "complete" ? "Full reply" : state === "playing" ? "Writing the reply" : "Reply paused"
  }
  function complete() {
    if (state === "complete") return
    clearTimeout(timer)
    if (document.activeElement === finish) play.focus({ preventScroll: true })
    for (const [node, value] of nodes) {
      if (node.length < value.length) node.appendData(value.slice(node.length))
    }
    for (const block of answer.children) block.hidden = false
    for (const mark of marks) mark.classList.remove("pending")
    update("complete")
  }
  function write() {
    if (state !== "playing") return
    if (index === words.length) return complete()
    let delay = 115
    for (let n = 0; n < 2; n++) {
      const { block, parts, marks, end } = words[index++]
      block.hidden = false
      for (const { node, text } of parts) node.appendData(text)
      // Let an already visible phrase acquire its stress a few words later.
      for (const mark of marks) waiting.push({ mark, at: index + 7 })
      while (waiting[0]?.at <= index) waiting.shift().mark.classList.remove("pending")
      if (words[index]?.block !== block) {
        delay = 420
        break
      }
      if (/[.!?]$/u.test(end)) {
        delay = 230
        break
      }
    }
    timer = setTimeout(write, delay)
  }
  function pause() {
    clearTimeout(timer)
    update("paused")
  }
  play.onclick = () => {
    if (state === "playing") return pause()
    if (state === "complete") {
      const reader = answer.closest("#reader")
      if (reader.getBoundingClientRect().top < 0) reader.scrollIntoView()
      for (const node of nodes.keys()) node.data = ""
      for (const block of answer.children) block.hidden = true
      for (const mark of marks) mark.classList.add("pending")
      waiting = []
      index = 0
    }
    update("playing")
    write()
  }
  finish.onclick = complete
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") pause()
  })
  return complete
}
