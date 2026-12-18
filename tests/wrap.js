async (page) => {
  await page.goto(new URL(".", page.url()).href)
  await page.setViewportSize({ width: 1320, height: 990 })
  await page.click("[data-page=read]")
  return page.evaluate(async () => {
    const results = []
    for (const name of ["Shearwater", "Shearwater Mono"]) {
      for (const weight of [400, 700]) {
        const loaded = await document.fonts.load(weight + ' 17px "' + name + '"')
        if (!loaded.length) throw Error("Missing " + name)
      }
    }
    const sample = document.getElementById("passage")
    const grid = sample.cloneNode(true)
    grid.setAttribute("aria-hidden", "true")
    Object.assign(grid.style, {
      position: "absolute",
      left: "-2000px",
      top: 0,
      padding: 0,
      visibility: "hidden",
    })
    document.body.append(grid)
    const lines = () => {
      const offsets = []
      const item = grid.querySelector(":scope > div:not([hidden])")
      for (const block of item.querySelectorAll("h3,p,h4")) {
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
        const r = new Range()
        const top = block.getBoundingClientRect().top
        const h = parseFloat(getComputedStyle(block).lineHeight)
        while (walker.nextNode()) {
          const node = walker.currentNode
          for (const m of node.data.matchAll(/\S+/g)) {
            if (!/[\p{L}\p{N}]/u.test(m[0])) continue
            r.setStart(node, m.index)
            r.setEnd(node, m.index + 1)
            const rect = r.getBoundingClientRect()
            offsets.push(Math.round((rect.top + rect.height / 2 - top) / h - 0.5))
          }
        }
      }
      if (!offsets.length || !item.offsetHeight) throw Error("No lines measured in " + item.id)
      return offsets
    }
    for (const font of ["sw", "native"]) {
      grid.dataset.font = font
      for (const doc of ["chat", "report"]) {
        for (const el of grid.children) el.hidden = el.id !== doc
        grid.getBoundingClientRect()
        await document.fonts.ready
        let wraps = 0,
          total = 0,
          max = 0
        for (const px of [15, 17, 20]) {
          grid.style.fontSize = px + "px"
          for (let width = 280; width <= 720; width += 10) {
            grid.style.width = width + "px"
            grid.dataset.mode = "plain"
            const base = lines()
            for (const mode of ["claim", "facts"]) {
              grid.dataset.mode = mode
              const changes = lines().filter((n, i) => n !== base[i]).length
              total++
              if (changes) wraps++
              max = Math.max(max, changes)
            }
          }
        }
        results.push({ font, doc, wraps, total, max })
      }
    }
    for (const row of results) {
      if (row.font === "sw" && row.wraps) throw Error("Emphasis changed lines in " + row.doc)
    }
    grid.remove()
    return { browser: navigator.userAgent, results }
  })
}
