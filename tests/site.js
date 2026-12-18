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
  assert((await page.locator("header nav").innerText()).trim() === "Download fonts", "header actions")
  assert(
    (await page.locator("#voiceQuote").textContent()).includes(
      await page.locator("#source-lead .citation").last().textContent(),
    ),
    "opening quote",
  )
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
  await click("#continueReading")
  assert(await page.isVisible("#testTitle"), "report reading test")
  await tab("read")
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
  await tab("review")
  await click("#find")
  assert((await page.innerText("#answer")).includes("12"), "first differing digit")
  await click('[data-demo="space"]')
  const text = await page.inputValue("#after")
  assert(text.charCodeAt(10) === 160, "nonbreaking space")
  await click("#enable")
  assert(text === (await page.inputValue("#after")), "original changed")
  await click("#enable")
  await click("#find")
  assert((await page.innerText("#answer")).includes("U+00A0"), "space description")
  if (page.context().browser().browserType().name() === "chromium") {
    // Stub writes so the test never changes the user's clipboard.
    await page.evaluate(() =>
      Object.defineProperty(navigator.clipboard, "writeText", {
        value: async (value) => (window.captured = value),
      }),
    )
    await click("[data-copy=after]")
    assert((await page.evaluate(() => window.captured)) === text, "clipboard")
  }
  await page.fill("#before", "same")
  await page.fill("#after", "same")
  await click("#find")
  assert((await page.innerText("#answer")).includes("Identical"), "identical")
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
  await tab("test")
  await click("#start")
  for (let i = 0; i < 16; i++) {
    await page.waitForFunction(() => document.querySelector("#same").disabled === false)
    await page.waitForTimeout(48)
    assert((await page.innerText("#detail")).length > 40, "report")
    await click("#same")
  }
  await page.waitForSelector("#scores div")
  assert((await page.innerText("#scores")).match(/2 \/ 4/g)?.length === 4, "report balance")
  assert((await page.locator("#mistakes details").count()) === 8, "review answers")
  await click("#again")
  await click("[data-kind=digits]")
  await click("#start")
  for (let i = 0; i < 12; i++) {
    await page.waitForFunction(() => document.querySelector("#same").disabled === false)
    await page.waitForTimeout(48)
    const [a, b] = await page.locator("#pair div").allTextContents()
    assert(a.length === 18 && b.length === 18, "IDs must render on separate lines")
    await click(a === b ? "#same" : "#different")
  }
  await page.waitForSelector("#scores div", { timeout: 1700 })
  assert((await page.innerText("#scores")).match(/4 \/ 4/g)?.length === 3, "score")
  await click("#again")
  await click("#start")
  await click("#abandon")
  await tab("review")
  await click("[data-demo=hash]")
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 3000 }),
    click("a[download]"),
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
    await tab("review")
    if (w < 768)
      assert(
        await page.locator("#after").evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        "sample overflow at " + w,
      )
  }
  assert(!failures.length, failures.join(", "))
  return { download: download.suggestedFilename(), failures, compare }
}
