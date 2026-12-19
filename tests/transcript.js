async (page) => {
  const assert = (condition, why) => {
    if (!condition) throw Error(why)
  }
  const issues = []
  page.setDefaultTimeout(3500)
  page.on("pageerror", (e) => issues.push(e.message))
  page.on("response", (res) => {
    if (res.status() >= 400) issues.push(res.url())
  })
  const root = new URL(".", page.url()).href
  const ready = () =>
    page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
  const open = async (hash) => {
    await page.goto(root + hash)
    await page.reload()
    await page.locator("#conversation").waitFor()
    await ready()
  }
  await page.setViewportSize({ width: 1280, height: 920 })
  await open("")
  const turn = (id, i) => page.locator("#" + id + " article").nth(i)
  const choose = (id) => page.selectOption("#exchange", id)
  const selectType = async (font) => {
    const button = page.locator("[data-replies=" + font + "]")
    await button.focus()
    await page.keyboard.press("Space")
    await ready()
    assert((await button.getAttribute("aria-pressed")) === "true", "switch " + font)
  }
  const set = (id, value) =>
    page.locator(id).evaluate((el, n) => {
      el.value = n
      el.dispatchEvent(new Event("input"))
    }, value)

  // Compare bodies within each sender. Check labels and quotations separately.
  const cases = [
    ["requests", ["You", "Lea to Ada", "Lea to you", "Ada to Lea", "Ada to you"]],
    ["photos", ["You", "Mira to Lea", "Owen to Lea", "Lea to you", "Mira to Lea", "Mira to you"]],
  ]
  for (const [id, labels] of cases) {
    await choose(id)
    const topic = page.locator("#" + id)
    const text = await topic.textContent()
    const names = await topic.locator("h3").allTextContents()
    assert(names.join("|") === labels.join("|"), id + " recipients")
    for (const mode of ["shearwater", "system", "shearwater"]) {
      await selectType(mode)
      assert((await topic.textContent()) === text, "type changed the text")
      const rows = await topic.locator("article").evaluateAll((turns) => {
        const family = (node) => getComputedStyle(node).fontFamily.split(",")[0].replaceAll('"', "")
        return turns.map((item) => ({
          name: family(item.querySelector("h3")),
          prose: [...item.querySelectorAll("p,em,strong,a")].map(family),
          code: [...item.querySelectorAll("code,pre")].map(family),
          size: getComputedStyle(item.querySelector("p")).fontSize,
        }))
      })
      for (const [i, row] of rows.entries()) {
        const addressed = mode === "shearwater" && labels[i].endsWith(" to you")
        assert(!row.name.includes("Shearwater"), "name changed " + labels[i])
        assert(
          row.prose.every((f) => (f === "Shearwater") === addressed),
          "body " + labels[i],
        )
        assert(
          row.code.every((f) => (f === "Shearwater Mono") === addressed),
          "code " + labels[i],
        )
        assert(row.size === "17px", "different type sizes " + labels[i])
      }
    }
  }
  await choose("requests")
  const inline = (i) => turn("requests", i).locator("p code").textContent()
  assert(
    (await inline(1)) === (await inline(4)) && (await inline(2)) === (await inline(3)),
    "filenames changed",
  )
  assert(
    (await page
      .locator("#requests strong")
      .first()
      .evaluate((n) => getComputedStyle(n).fontWeight)) === "550",
    "emphasis",
  )
  assert(
    (await page.locator("#requests em").evaluate((n) => getComputedStyle(n).fontStyle)) === "italic",
    "italic",
  )
  const sample = "id,timed_out_utc\nO17,14:06:11\n017,14:06:29"
  const selection = await page.locator("#requests pre code").evaluate((node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    const selected = getSelection()
    selected.removeAllRanges()
    selected.addRange(range)
    return selected.toString()
  })
  assert(selection === sample, "selected CSV differs")
  await page.evaluate(() => getSelection().removeAllRanges())

  let checks = 0
  for (const width of [320, 375, 390, 550, 780, 781, 900, 1320]) {
    await page.setViewportSize({ width, height: 840 })
    await page.emulateMedia({ colorScheme: width % 2 ? "dark" : "light" })
    for (const [id] of cases) {
      await choose(id)
      for (const [size, space] of [
        [14, 130],
        [17, 150],
        [32, 200],
      ]) {
        await set("#messagePx", size)
        await set("#messageLeading", space)
        await ready()
        const info = await page.locator("#" + id).evaluate((el) => {
          const css = getComputedStyle(el.querySelector(".shearwater-reply p"))
          return [
            parseFloat(css.fontSize),
            parseFloat(css.lineHeight),
            document.documentElement.scrollWidth <= innerWidth,
            [...el.querySelectorAll("article, p, h3")].every((e) => e.scrollWidth <= e.clientWidth + 1),
            [...document.querySelectorAll("#conversation .bar, #tabs")].every(
              (e) => e.scrollWidth <= e.clientWidth + 1,
            ),
          ]
        })
        assert(info[0] === size && Math.abs(info[1] - (size * space) / 100) < 0.01, "type controls " + info)
        assert(info.slice(2).every(Boolean), [id, width, size, info].join(" "))
        if (id === "requests" && width === 320 && size === 32) {
          const csv = page.getByRole("region", { name: "First two rows of retry.csv" })
          assert(await csv.evaluate((el) => el.scrollWidth > el.clientWidth), "expected wide CSV")
          await csv.scrollIntoViewIfNeeded()
          await csv.focus()
          // WebKit finishes the vertical scroll before routing arrow keys to the nested scroller.
          await page.waitForTimeout(160)
          await page.keyboard.press("ArrowRight")
          await page.waitForFunction(() => document.querySelector("#requests pre").scrollLeft > 0)
        }
        checks++
      }
    }
  }

  await open("#photos")
  for (const mode of ["system", "shearwater"]) {
    await selectType(mode)
    const quote = page.locator("#source-note .citation")
    const words = await quote.textContent()
    assert(words === "The gallery is still empty.", "quote text")
    await quote.focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Original by Owen" })
    await dialog.waitFor()
    assert((await dialog.locator("#sourcePath").textContent()) === "Owen → Lea → Mira", "citation path")
    const copies = await dialog.locator("mark").allTextContents()
    assert(copies.length === 2 && copies.every((s) => s === words), "source range")
    const faces = await dialog
      .locator("mark")
      .evaluateAll((marks) => marks.map((m) => getComputedStyle(m).fontFamily))
    assert(
      !faces[0].includes("Shearwater") && faces[1].includes("Shearwater") === (mode === "shearwater"),
      "audience in quote history",
    )
    await page.keyboard.press("Escape")
    assert(await quote.evaluate((link) => document.activeElement === link), "return focus to source link")
  }
  await page.locator("#source-lead .citation").first().click()
  await page.getByRole("dialog", { name: "Original by Mira" }).waitFor()
  await page.getByRole("button", { name: "Close original" }).click()
  for (const hash of ["#voices", "#match", "#source-test", "#replies"]) {
    await open(hash)
    assert(await page.isVisible(hash === "#replies" ? "#requests" : "#source-test"), "deep link " + hash)
  }
  assert(!issues.length, issues.join("\n"))
  return { checks, issues }
}
