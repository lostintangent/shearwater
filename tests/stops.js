async (page) => {
  await page.goto(new URL(".", page.url()).href)
  return page.evaluate(async () => {
    // Test both *Wednesday.* and *Wednesday*. The browser can break
    // the shaping run at the period, but the next word must stay put.
    const styles = ["400", "550", "700", "italic 400", "italic 550", "italic 700"]
    const font = (style, size) => style + " " + size + 'px/1.6 "Shearwater"'
    for (const style of styles) {
      const faces = await document.fonts.load(font(style, 16))
      if (faces.length !== 1) throw Error("Missing reading style " + style)
    }
    const box = document.createElement("div")
    box.setAttribute("aria-hidden", "true")
    Object.assign(box.style, {
      position: "absolute",
      left: "-2000px",
      top: 0,
      textAlign: "left",
      visibility: "hidden",
      fontKerning: "normal",
      fontSynthesis: "none",
    })
    document.body.append(box)
    const sample =
      "Of the three files, one was a WAV. We tried the other, a PDF, on Wednesday. We found a new ID, a URL and a response type. Your first five requests timed out. We sent one more."
    const cases = /WAV\.|other,|PDF,|Wednesday\.|ID,|type\.|out\./g
    function mark(size, include) {
      box.style.font = font("400", size)
      let start = 0
      box.replaceChildren()
      for (const m of sample.matchAll(cases)) {
        box.append(sample.slice(start, m.index))
        const span = document.createElement("span")
        span.style.font = font("400", size)
        start = m.index + m[0].length - (include ? 0 : 1)
        span.textContent = sample.slice(m.index, start)
        box.append(span)
      }
      box.append(sample.slice(start))
      if (box.textContent !== sample) throw Error("Text changed")
    }
    const range = new Range()
    function starts() {
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
      const points = []
      while (walker.nextNode()) {
        const node = walker.currentNode
        for (const word of node.data.matchAll(/[A-Za-z]+/g)) {
          range.setStart(node, word.index)
          range.setEnd(node, word.index + 1)
          const p = range.getBoundingClientRect()
          if (!p.width) throw Error("Invisible word")
          points.push([p.x, p.y])
        }
      }
      return points
    }
    let compared = 0
    let drift = 0
    let markupDrift = 0
    for (const size of [13, 14, 16, 19, 21]) {
      for (const width of [229, 280, 339, 397, 470, 578]) {
        box.style.width = width + "px"
        box.style.font = font("400", size)
        box.textContent = sample
        const plain = starts()
        for (const include of [false, true]) {
          mark(size, include)
          const ref = starts()
          if (plain.length !== ref.length) throw Error("Markup changed word count")
          // Splitting a text node can round a caret to the adjacent pixel,
          // even with unchanged type. Isolate that from changing its style.
          for (let i = 0; i < ref.length; i++) {
            const dx = Math.abs(plain[i][0] - ref[i][0])
            if (dx > 1 || Math.abs(plain[i][1] - ref[i][1]) > 0.1) throw Error("Markup changed the line")
            markupDrift = Math.max(markupDrift, dx)
          }
          for (const style of styles) {
            for (const span of box.children) span.style.font = font(style, size)
            const next = starts()
            if (next.length !== ref.length) throw Error("Word count")
            for (let i = 0; i < ref.length; i++) {
              const [x, y] = next[i]
              const [a, b] = ref[i]
              drift = Math.max(drift, Math.abs(a - x), Math.abs(b - y))
              if (drift > 0.1) throw Error(JSON.stringify({ size, width, style, include, i, x, y, a, b }))
            }
            compared++
          }
        }
      }
    }
    box.remove()
    return { compared, drift, markupDrift, scale: devicePixelRatio }
  })
}
