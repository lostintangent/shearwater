async (page) => {
  const failures = []
  page.setDefaultTimeout(3000)
  page.on("pageerror", (e) => failures.push(e.message))
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.url())
  })
  const assert = (condition, detail) => {
    if (!condition) throw Error(detail)
  }
  const click = (s) => page.locator(s).click()
  const tab = (key) => click("[data-page=" + key + "]")
  const viewport = async (w, h) => {
    await page.setViewportSize({ width: w, height: h })
    await page.waitForTimeout(90)
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "horizontal overflow at " + w,
    )
  }
  await page.goto(new URL(".", page.url()).href)
  await viewport(1320, 950)
  await page.evaluate(() => document.fonts.ready)
  assert((await page.title()) === "Shearwater", "page title")
  const repo = page.getByRole("link", { name: "View Shearwater on GitHub" })
  assert((await repo.getAttribute("href")) === "https://github.com/lostintangent/shearwater", "repository")
  assert((await page.locator("footer").count()) === 0, "no footer")
  const downloadLink = page.getByRole("link", { name: "Download fonts", exact: true })
  assert(
    (await downloadLink.innerText()).trim() === "" && (await downloadLink.locator("svg").isVisible()),
    "icon download",
  )
  const order = ["read", "terminal", "glyphs", "voices"]
  const tabs = page.locator("#tabs button")
  const keys = await tabs.evaluateAll((buttons) => buttons.map((b) => b.dataset.page))
  assert(keys.join() === order.join(), "tab order " + keys)
  const panels = await page.locator(".page").evaluateAll((els) => els.map((el) => el.id))
  assert(panels.join() === order.join(), "sample panels " + panels)
  assert((await page.isVisible("#read")) && (await page.isVisible("#chat")), "opens in Reading")
  assert((await page.locator("[data-page=read]").getAttribute("aria-pressed")) === "true", "Reading selected")
  assert((await page.locator(".page:visible").count()) === 1, "one visible sample")
  await tab("voices")
  assert(await page.isVisible("#voiceQuote"), "voice sample")
  for (const face of ["Mono", "Micro", "Text"]) {
    await page.selectOption("#face", face)
    await page.evaluate(() => document.fonts.ready)
    assert(
      await page
        .locator("#headline")
        .evaluate((e, face) => getComputedStyle(e).fontFamily.includes("Shearwater " + face), face),
      face,
    )
  }
  await click("#edit")
  await page.keyboard.type("O0l1Ii")
  assert((await page.inputValue("#headline")) === "O0l1Ii", "edit")
  await click('[data-cut="3"]')
  await page.evaluate(() => document.fonts.ready)
  assert(
    await page
      .locator("#headline")
      .evaluate(
        (el) => getComputedStyle(el).fontWeight === "700" && getComputedStyle(el).fontStyle === "italic",
      ),
    "traits",
  )
  await click("#toggle")
  await click("#reset")
  assert((await page.inputValue("#headline")) === "Shearwater", "reset")
  await tab("read")
  const stacks = await page.locator("#stack option").allTextContents()
  assert(stacks.join("|") === "Shearwater|System", "reading options")
  const compare = {}
  for (const doc of ["chat", "report", "essay"]) {
    await click("[data-doc=" + doc + "]")
    for (const family of ["native", "sw"]) {
      await page.selectOption("#stack", family)
      for (const mode of ["plain", "claim", "facts"]) {
        await click("[data-mode=" + mode + "]:is(button)")
        await page.evaluate(() => document.fonts.ready)
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        )
        const movement = await page.innerText("#movement")
        compare[[doc, family, mode]] = movement
        if (family === "sw" && mode !== "plain") assert(movement.startsWith("0 "), movement)
      }
    }
  }
  await click("#continueReading")
  await page.waitForSelector("#tty canvas", { timeout: 5000 })
  assert((await page.inputValue("#scene")) === "tern", "the essay should open the Tern diff")
  await tab("read")
  await click("[data-doc=report]")
  assert(await page.isHidden("#continueReading"), "the report stands on its own")
  await click("[data-doc=chat]")
  await click('button[data-mode="facts"]')
  await click("#continueReading")
  assert((await page.inputValue("#scene")) === "output", "release log")
  for (const w of [1320, 390, 320]) {
    await viewport(w, 900)
    await page.waitForFunction(() => document.querySelector("#metrics").textContent.includes("×"))
    const mono = parseInt(await page.innerText("#metrics"))
    await click("#swapCut")
    await page.waitForFunction(
      (n) => document.querySelector("#metrics").textContent.startsWith(n + " → "),
      mono,
    )
    const micro = parseInt((await page.innerText("#metrics")).split(" → ")[1])
    assert(micro > mono && (await page.innerText("#pt")) === "12 px", "extra columns at " + w)
    assert(
      await page.locator("#termPanel .foot").evaluate((el) => el.scrollWidth <= el.clientWidth),
      "comparison overflow",
    )
    await click("#swapCut")
    await page.waitForFunction(
      (result) => document.querySelector("#metrics").textContent === result,
      micro + " → " + mono + " columns",
    )
    assert((await page.innerText("#pt")) === "13 px", "restore mono")
  }
  await viewport(1320, 950)
  await tab("terminal")
  await page.waitForSelector("#tty canvas", { timeout: 5000 })
  await page.selectOption("#scene", "tern")
  for (const f of ["micro", "custom", "system"]) {
    await page.selectOption("#family", f)
    for (const w of [55, 54]) {
      await click('[data-cols="' + w + '"]')
      await page.waitForFunction(
        (w) => document.querySelector("#metrics").textContent.startsWith(w + " "),
        w,
        { timeout: 1800 },
      )
    }
  }
  await click("#invert")
  await click("#plus")
  await click("#minus")
  await page.selectOption("#scene", "editor")
  assert((await page.innerText("#explain")).includes("line 9"), "editor sample")
  await tab("glyphs")
  await click("[data-set=sign]")
  await click('[data-code="2212"]')
  assert((await page.innerText("#code")) === "U+2212", "minus")
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 3000 }),
    downloadLink.click(),
  ])
  assert(!(await download.failure()), "font download")
  await viewport(390, 844)
  await page.reload()
  for (const w of [320, 375, 390, 430, 600, 720, 768, 800, 820, 900, 1070, 1366]) {
    await tab("read")
    await viewport(w, 844)
    await click("[data-doc=report]")
    await page.waitForTimeout(45)
    assert((await page.innerText("#movement")).startsWith("0 "), "width " + w)
    await click("[data-doc=chat]")
    assert(
      await page.locator("#tabs").evaluate((el) => el.scrollWidth <= el.clientWidth),
      "tabs overflow at " + w,
    )
    assert((await repo.isVisible()) && (await downloadLink.isVisible()), "header links at " + w)
  }
  assert(!failures.length, failures.join(", "))
  return { download: download.suggestedFilename(), failures, compare }
}
