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
  const order = ["replies", "read", "terminal", "glyphs"]
  const tabs = page.locator("#tabs button")
  const keys = await tabs.evaluateAll((buttons) => buttons.map((b) => b.dataset.page))
  assert(keys.join() === order.join(), "tab order " + keys)
  const panels = await page.locator(".page").evaluateAll((els) => els.map((el) => el.id))
  assert(panels.join() === order.join(), "sample panels " + panels)
  assert((await page.isVisible("#replies")) && (await page.isVisible("#requests")), "opens with replies")
  assert(
    (await page.locator("[data-page=replies]").getAttribute("aria-pressed")) === "true",
    "Replies selected",
  )
  assert((await page.locator(".page:visible").count()) === 1, "one visible sample")
  await tab("read")
  assert(await page.isVisible("#story"), "Reading opens on the story")
  const available = (selector) => page.locator(selector + " option").allTextContents()
  assert((await available("#face")).join("|") === "Shearwater|Shearwater Mono", "family names")
  assert((await available("#family")).join("|") === "Shearwater Mono|System mono", "terminal fonts")
  for (const face of ["Shearwater Mono", "Shearwater"]) {
    await page.selectOption("#face", face)
    await page.evaluate(() => document.fonts.ready)
    assert(
      await page
        .locator("#headline")
        .evaluate(
          (e, face) => getComputedStyle(e).fontFamily.split(",")[0].replaceAll('"', "") === face,
          face,
        ),
      face,
    )
  }
  await click("#edit")
  await page.keyboard.type("O0l1Ii")
  assert((await page.inputValue("#headline")) === "O0l1Ii", "edit")
  for (const weight of ["400", "550", "700"]) {
    await click('[data-weight="' + weight + '"]')
    for (const style of ["italic", "normal"]) {
      await click("#italic")
      await page.evaluate(() => document.fonts.ready)
      const traits = await page.locator("#headline").evaluate((el) => {
        const css = getComputedStyle(el)
        return [css.fontWeight, css.fontStyle].join(" ")
      })
      assert(traits === weight + " " + style, "style picker " + traits)
    }
  }
  await click('[data-weight="550"]')
  await click("#italic")
  await page.selectOption("#face", "Shearwater Mono")
  assert(await page.isHidden('[data-weight="550"]'), "Emphasis stays with the reading family")
  assert(await page.isVisible('[data-weight="400"][aria-pressed=true]'), "Mono uses Regular")
  assert(await page.isVisible("#italic[aria-pressed=true]"), "preserve the chosen slant")
  await click("#toggle")
  await click("#reset")
  assert((await page.inputValue("#headline")) === "Shearwater", "reset")
  assert((await page.inputValue("#face")) === "Shearwater", "reset family")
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
    const columns = parseInt(await page.innerText("#metrics"))
    assert(columns > 0, "terminal width")
    await click("#plus")
    await page.waitForFunction((n) => parseInt(document.querySelector("#metrics").textContent) < n, columns)
    await page.selectOption("#family", "system")
    assert((await page.innerText("#pt")) === "14 px", "system font keeps the selected size")
    await page.selectOption("#family", "custom")
    assert((await page.innerText("#pt")) === "14 px", "Mono keeps the selected size")
    await click("#minus")
    await page.waitForFunction((n) => parseInt(document.querySelector("#metrics").textContent) === n, columns)
    assert((await page.innerText("#pt")) === "13 px", "restore terminal size")
    assert(
      await page.locator("#termPanel .foot").evaluate((el) => el.scrollWidth <= el.clientWidth),
      "terminal metrics overflow",
    )
  }
  await viewport(1320, 950)
  await tab("terminal")
  await page.waitForSelector("#tty canvas", { timeout: 5000 })
  await page.selectOption("#scene", "tern")
  for (const f of ["custom", "system"]) {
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
    for (const name of ["Shearwater Mono", "Shearwater"]) {
      await page.selectOption("#face", name)
      await page.evaluate(() => document.fonts.ready)
      assert(
        await page.evaluate(() => {
          const family = document.querySelector("#facePicker")
          const styles = document.querySelector("#cuts")
          return (
            family.offsetTop === styles.offsetTop &&
            styles.scrollWidth <= styles.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth
          )
        }),
        "style picker at " + w + " in " + name,
      )
    }
  }
  assert(!failures.length, failures.join(", "))
  return { download: download.suggestedFilename(), failures, compare }
}
