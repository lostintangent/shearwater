async (page) => {
  const fail = []
  page.on("pageerror", (e) => fail.push(e.message))
  await page.goto(new URL(".", page.url()).href)
  const results = []
  await page.click("[data-page=glyphs]")
  for (const width of [320, 375, 390, 680, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: width < 500 ? "dark" : "light" })
    const count = await page.evaluate(async () => {
      const $ = (s) => document.querySelector(s)
      const check = (key) => {
        if (document.documentElement.scrollWidth > innerWidth + 1) throw Error(key + " at " + innerWidth)
      }
      const ids = new Set()
      for (const tab of document.querySelectorAll("[data-set]")) {
        tab.click()
        check(tab.textContent)
        await document.fonts.ready
        for (const b of document.querySelectorAll("#map button")) {
          const hex = b.dataset.code
          if (ids.has(hex)) throw Error("Duplicate " + hex)
          ids.add(hex)
          if (innerWidth !== 390 && innerWidth !== 1280) continue
          b.click()
          const c = String.fromCodePoint(parseInt(hex, 16))
          if (
            $("#code").textContent !== "U+" + hex ||
            !$("#inUse").textContent.includes(c) ||
            !$("#why").textContent ||
            !$("#uname").textContent
          )
            throw Error("Missing guide for " + hex)
          check(hex)
        }
      }
      if (ids.size !== 713) throw Error("Missing glyphs")
      return ids.size
    })
    results.push([width, count])
    for (const q of ["U+2325", "⌥", "option"]) {
      await page.fill("#search", q)
      if ((await page.innerText("#code")) !== "U+2325") throw Error(q)
    }
    await page.fill("#search", "no match in this set")
    if (!(await page.isVisible("#noMatch"))) throw Error("no results")
    await page.click("[data-set=dev]")
    await page.click("[data-page=read]")
    await page.click("[data-doc=essay]")
    await page.evaluate(() => {
      const input = document.getElementById("leading")
      input.value = 180
      input.oninput()
      if (document.getElementById("leadingValue").textContent !== "1.80") throw Error("leading")
      const bar = document.querySelector("#reader .bar")
      if (bar.scrollWidth > bar.clientWidth + 1) throw Error("reading controls " + innerWidth)
      if (document.documentElement.scrollWidth > innerWidth + 1) throw Error("essay overflow " + innerWidth)
      document.querySelector("[data-page=glyphs]").click()
    })
  }
  if (fail.length) throw Error(fail.join(" "))
  return results
}
