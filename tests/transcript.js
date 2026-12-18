async (page) => {
  const assert = (condition, why) => {
    if (!condition) throw Error(why)
  }
  const issues = []
  page.on("pageerror", (e) => issues.push(e.message))
  page.on("response", (res) => {
    if (res.status() >= 400) issues.push(res.url())
  })
  await page.goto(new URL(".", page.url()).href)
  await page.setViewportSize({ width: 1280, height: 960 })
  const click = async (selector) => page.locator(selector).first().click()
  await page.evaluate(() => document.fonts.ready)
  await click("[data-page=voices]")
  for (const [speaker, selector] of [
    ["mira", "#source-lead .citation"],
    ["owen", "#handoff .citation"],
    ["lea", "#handoff .citation"],
  ]) {
    await click("[data-person=" + speaker + "]")
    const sample = await page
      .locator("#voiceQuote")
      .evaluate((el) => [el.textContent, getComputedStyle(el).fontFeatureSettings])
    const source = await page
      .locator(selector + " [data-speaker=" + speaker + "]")
      .evaluate((el) => [el.textContent, getComputedStyle(el).fontFeatureSettings])
    assert(sample[0] === "“" + source[0] + "”" && sample[1] === source[1], "quoted voice " + speaker)
  }
  await click("[data-person=all]")
  const count = await page.evaluate(() => {
    let runs = 0
    const $ = (id) => document.getElementById(id)
    function positions(block) {
      const origin = block.getBoundingClientRect()
      const list = []
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
      const range = new Range()
      while (walker.nextNode()) {
        const node = walker.currentNode
        for (const m of node.data.matchAll(/\S+/gu)) {
          range.setStart(node, m.index)
          range.setEnd(node, m.index + 1)
          const r = range.getBoundingClientRect()
          list.push([m[0], Math.round(r.left - origin.left), Math.round(r.top - origin.top)])
        }
      }
      return JSON.stringify(list)
    }
    for (const view of ["thread", "handoff"]) {
      document.querySelector("[data-view=" + view + "]").click()
      const panel = $("conversation")
      for (const width of [288, 332, 380, 470, 560, 640, 720]) {
        panel.style.width = width + "px"
        for (const size of [14, 18, 24]) {
          $("voicePx").value = size
          $("voicePx").oninput()
          document.querySelector("[data-density=off]").click()
          const base = positions($(view))
          for (const mode of ["initials", "full", "distinct"]) {
            document.querySelector("[data-density=" + mode + "]").click()
            for (const speaker of ["mira", "owen", "lea", "all"]) {
              document.querySelector("[data-person=" + speaker + "]").click()
              if (positions($(view)) !== base) throw Error([view, width, size, mode, speaker].join(" "))
              runs++
            }
          }
        }
      }
      panel.style.width = ""
    }
    $("voicePx").value = 18
    $("voicePx").oninput()
    return runs
  })
  await click("#handoff .citation")
  assert((await page.innerText("#sourcePath")) === "Owen → Lea → Mira", "source path")
  assert(
    (await page.locator("#sourceWords mark").allTextContents()).join("/") ===
      "The gallery is still empty./The gallery is still empty.",
    "source wording",
  )
  assert((await page.innerText("#sourceWords")).includes("36 missing files"), "source context")
  await page.keyboard.press("Escape")
  await click("[data-view=thread]")
  await click("#source-test .byline")
  const tags = await page
    .locator("#thread .citation span")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).fontFeatureSettings))
  assert(tags[0] === "normal" && tags[1].includes("ss09"), "solo voice " + tags)
  assert(
    await page
      .locator("#thread code")
      .evaluate((el) => getComputedStyle(el).fontFeatureSettings === "normal"),
    "technical text",
  )
  await click("#source-test .byline")
  await click("[data-view=sideBySide]")
  await page.fill("#repeat", "Reading three voices in one line.")
  await page.evaluate(() => document.fonts.ready)
  const rows = page.locator(".voiceLine")
  const images = async () =>
    Promise.all([0, 1, 2].map(async (i) => (await rows.nth(i).screenshot()).toString("base64")))
  // With a common integer origin, any pixel changes come from the voice.
  await page.addStyleTag({
    content:
      "#lineList .entry{height:126px;padding:20px 0;border:none}.voiceLine{height:72px;line-height:36px;margin-top:0}#lineList .speaker-line{height:26px}",
  })
  const distinct = await images()
  await click("[data-density=full]")
  const full = await images()
  assert(new Set([...distinct, ...full]).size === 6, "expected all six samples to differ")
  assert(new Set(full).size === 3, "identical voice images")
  await click("[data-density=off]")
  const plain = await images()
  await click("[data-density=initials]")
  const quiet = await images()
  assert(new Set(plain).size === 1, "neutral lines should match")
  assert(
    quiet.every((img, i) => img !== plain[i] && img !== full[i]),
    "word starts setting",
  )
  await page.reload()
  await page.waitForSelector("[data-density=distinct][aria-pressed=true]")
  await page.goto(new URL("#match", page.url()).href)
  await page.waitForSelector("#replies button")
  // These clicks check scoring, not human recognition. Force a deliberate
  // miss in Original for each speaker and a match for every Distinct trial.
  for (let i = 0; i < 6; i++) {
    const info = await page.evaluate(() => {
      const prompt = document.querySelector("#matchPrompt")
      const answers = Array.from(document.querySelectorAll("#replies .spoken"))
      const features = (el) => getComputedStyle(el).fontFeatureSettings
      const target = features(prompt)
      const choices = answers.map(features)
      return {
        different: answers[0].textContent !== prompt.textContent,
        sameText: new Set(answers.map((el) => el.textContent)).size === 1,
        differentVoices: new Set(choices).size === 3,
        selected: choices.indexOf(target),
        distinct: /ss08|ss09|ss10/.test(target),
        isVoiceSize: [prompt, ...answers].every((el) => getComputedStyle(el).fontSize === "18px"),
      }
    })
    assert(
      info.different && info.sameText && info.differentVoices && info.selected >= 0 && info.isVoiceSize,
      "unfair trial " + JSON.stringify(info),
    )
    const answer = (info.selected + (info.distinct ? 0 : 1)) % 3
    await page.locator("#replies button").nth(answer).click()
  }
  assert((await page.innerText("#originalScore")) === "0 / 3", "Original misses")
  assert((await page.innerText("#distinctScore")) === "3 / 3", "Distinct matches")
  await click("#matchAgain")
  await page.waitForSelector("#replies button")
  await page.keyboard.press("Escape")
  await page.waitForSelector("#voiceMatch", { state: "hidden" })
  await page.waitForSelector("#thread")
  for (const width of [320, 375, 390, 430, 600, 780, 820, 980, 1320]) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(() => {
      document.getElementById("voicePx").value = 24
      document.getElementById("voicePx").oninput()
    })
    await click("#matchVoices")
    await page.waitForSelector("#replies button")
    assert(
      await page.evaluate(() => {
        const dialog = document.getElementById("voiceMatch")
        const answer = dialog.querySelector(".spoken")
        return dialog.scrollWidth <= dialog.clientWidth && getComputedStyle(answer).fontSize === "24px"
      }),
      "voice match size or overflow at " + width,
    )
    await click("#closeMatch")
    for (const view of ["thread", "handoff", "sideBySide"]) {
      await click("[data-view=" + view + "]")
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        view + " overflow at " + width,
      )
    }
  }
  assert(!issues.length, issues.join(" "))
  return { stableLayouts: count, voiceSamples: 6, matchTrials: 6, source: "Owen → Lea → Mira", issues }
}
