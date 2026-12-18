async (page) => {
  await page.setViewportSize({ width: 1300, height: 920 })
  await page.goto(new URL("./#reply", page.url()).href)
  await page.waitForSelector("#reply h3")
  return page.evaluate(async () => {
    const $ = (id) => document.getElementById(id)
    const answer = $("answer")
    for (const style of ["400", "550", "italic 400", "700"]) {
      const faces = await document.fonts.load(style + ' 17px "Shearwater"')
      if (!faces.length) throw Error("Missing " + style)
    }
    const selection = () => {
      const range = new Range()
      range.selectNodeContents(answer)
      const sel = getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      const text = sel.toString()
      sel.removeAllRanges()
      return text
    }
    // Store positions relative to the first paragraph. The visible toolbar
    // and the body of the document can be at different scroll positions.
    const positions = () => {
      const result = []
      const top = answer.getBoundingClientRect().top
      const cursor = document.createTreeWalker(answer, NodeFilter.SHOW_TEXT)
      const range = new Range()
      while (cursor.nextNode()) {
        const node = cursor.currentNode
        for (const word of node.data.matchAll(/[\p{L}\p{N}]+/gu)) {
          range.setStart(node, word.index)
          range.setEnd(node, word.index + 1)
          const pos = range.getBoundingClientRect()
          if (!pos.height) throw Error("Hidden word " + word[0])
          result.push({ text: word[0], x: pos.left, y: pos.top - top })
        }
      }
      return result
    }
    const original = answer.textContent
    const copy = selection()
    const results = []
    if (!copy.includes("45°.") || !copy.includes("switch eyes.")) throw Error("Incomplete sample")
    const schedule = window.setTimeout
    for (const [width, size] of [
      [280, 14],
      [320, 17],
      [346, 17],
      [370, 18],
      [400, 20],
      [550, 16],
      [576, 18],
      [640, 20],
      [700, 22],
    ]) {
      Object.assign($("reply").style, { width: width + "px", maxWidth: "none", fontSize: size + "px" })
      const final = positions()
      if (final.length < 280) throw Error("Short sample")
      let tick = 0,
        compared = 0,
        delayed = 0
      let next
      try {
        // Advance the real replay one timer at a time, measuring every paintable state.
        window.setTimeout = (fn) => {
          next = fn
          return -1
        }
        $("play").click()
        for (;;) {
          if (++tick > 400) throw Error("Replay did not finish")
          const words = positions()
          if (words.length < 1 || words.length > final.length) throw Error("Unexpected word count")
          if (answer.querySelector("strong.pending:not(:empty)")) delayed++
          for (let i = 0; i < words.length; i++) {
            const a = words[i],
              b = final[i]
            if (a.text !== b.text || Math.abs(a.y - b.y) > 0.1 || Math.abs(a.x - b.x) > 0.1) {
              throw Error(JSON.stringify({ width, size, tick, i, a, b }))
            }
            compared++
          }
          if (!next) break
          const write = next
          next = null
          write()
        }
      } finally {
        window.setTimeout = schedule
      }
      if (original !== answer.textContent || selection() !== copy) throw Error("Reply text differs")
      if (
        tick < 100 ||
        !delayed ||
        answer.getAttribute("aria-busy") !== "false" ||
        answer.querySelector(".pending,[hidden]") ||
        !$("finish").hidden
      )
        throw Error("Replay state")
      results.push({ width, size, tick, words: final.length, compared })
    }
    $("reply").removeAttribute("style")
    return results
  })
}
