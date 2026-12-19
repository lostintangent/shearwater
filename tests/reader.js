async (page) => {
  const failures = []
  page.on("pageerror", (e) => failures.push(e.message))
  page.setDefaultTimeout(3000)
  const check = (ok, why) => {
    if (!ok) throw Error(why)
  }
  const host = new URL(".", page.url()).href
  const sizes = [1320, 780, 390, 320]
  const click = (sel) => page.locator(sel).click()
  const input = (sel, value) =>
    page.locator(sel).evaluate((el, value) => {
      el.value = value
      el.dispatchEvent(new Event("input"))
    }, value)
  const wait = () =>
    page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
  let pass = 0
  const heading = () =>
    page.evaluate((pass) => {
      const title = document.querySelector("#reply h3").getBoundingClientRect()
      const tools = document.querySelector("#readingTools").getBoundingClientRect()
      if (title.top < tools.bottom || title.bottom > innerHeight)
        throw Error(
          "Hidden question " +
            JSON.stringify([
              pass,
              innerWidth,
              scrollY,
              title.top,
              tools.bottom,
              document.activeElement.id,
              location.hash,
            ]),
        )
      return title.top
    }, ++pass)
  // A page break before this paragraph gives the first word a clear line.
  const firstWord = (place) =>
    page.evaluate((place) => {
      const node = document.querySelector("#story hr + p").firstChild
      const r = new Range()
      r.setStart(node, 0)
      r.setEnd(node, 1)
      const y = () => r.getBoundingClientRect().top
      const edge = document.getElementById("readingTools").getBoundingClientRect().bottom
      if (place) scrollBy(0, y() - edge - 10)
      return y()
    }, place)
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: width < 500 ? "dark" : "light" })
    await page.goto(host)
    await page.reload()
    await wait()
    check(await page.isVisible("#requests"), "default replies")
    await click('[data-page="read"]')
    check(await page.isVisible("#story"), "default reading sample")
    const story = await page.innerText("#story")
    check(story.includes("a town become an island") && story.includes("out of her way."), "story text")
    await page.evaluate(() => document.getElementById("reader").scrollIntoView())
    await click('[data-doc="reply"]')
    await wait()
    check((await page.inputValue("#readPx")) === "17", "reply size")
    const origin = await heading()
    const whole = await page.innerText("#answer")
    for (const weight of [700, 400, 550]) {
      await click('[data-stress="' + weight + '"]')
      const actual = await page
        .locator("#answer strong")
        .first()
        .evaluate((e) => getComputedStyle(e).fontWeight)
      check(actual === String(weight), "stress " + weight)
    }
    await click("#play")
    await click("#play")
    check((await page.innerText("#play")) === "Resume", "pause")
    const partial = await page.innerText("#answer")
    await page.waitForTimeout(180)
    check(
      partial.length > 0 && partial !== whole && partial === (await page.innerText("#answer")),
      "pause text",
    )
    check(Math.abs((await heading()) - origin) < 1, "scroll on replay")
    await click("#play")
    await click("#finish")
    check(Math.abs((await heading()) - origin) < 1, "scroll on finish")
    check(whole === (await page.innerText("#answer")), "restore answer")
    await click("#play")
    await click('[data-doc="story"]')
    await click('[data-doc="reply"]')
    check(whole === (await page.innerText("#answer")) && (await page.isHidden("#finish")), "cancel on leave")
    await click('[data-doc="story"]')
    await click("#wide")
    await click("#tune")
    check((await page.isVisible("#preferences")) && (await page.isHidden("#specimen")), "reading view")
    await wait()
    const y = await firstWord(true)
    for (const [control, value] of [
      ["#readPx", "23"],
      ["#leading", "180"],
      ["#stack", "native"],
      ["#stack", "sw"],
    ]) {
      if (control === "#stack") await page.selectOption(control, value)
      else await input(control, value)
      await wait()
      const now = await firstWord(false)
      check(Math.abs(now - y) <= 2, width + " " + control + " moved the first word from " + y + " to " + now)
    }
    check(story === (await page.innerText("#story")), "settings changed story")
    await page.keyboard.press("Escape")
    check((await page.isHidden("#preferences")) && (await page.isVisible(".focused")), "dismiss settings")
    await page.keyboard.press("Escape")
    check((await page.isVisible("#specimen")) && (await page.isHidden(".focused")), "leave reading view")
    await click("#nextPage")
    await heading()
    check(
      (await page.inputValue("#readPx")) === "23" && (await page.inputValue("#leading")) === "180",
      "preferences",
    )
    check(await page.evaluate(() => document.activeElement.id === "passage"), "focus on the next page")
    check(await page.evaluate(() => location.hash === "#reply"), "permalink")
    await page.reload()
    await wait()
    await heading()
    check((await page.isVisible("#reply")) && (await page.isHidden("#story")), "restore reply")
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow " + width)
  }
  check(!failures.length, failures.join(" "))
  return { sizes, failures }
}
