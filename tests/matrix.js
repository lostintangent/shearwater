async (page) => {
  const results = []
  for (const scale of [await page.evaluate(() => devicePixelRatio)]) {
    const ctx = await page
      .context()
      .browser()
      .newContext({ viewport: { width: 1160, height: 760 }, deviceScaleFactor: scale })
    const t = await ctx.newPage()
    for (const px of [13, 12, 14])
      for (const font of ["custom", "system", "micro"]) {
        await t.goto("http://127.0.0.1:4833/atlas.html?px=" + px + "&font=" + font)
        await t.waitForFunction(() => window.result?.cold?.bytes > 0)
        const x = await t.evaluate(() => window.result)
        if (
          x.lines !== 4 ||
          x.warm.bytes !== 0 ||
          x.cold.uploads[0][1] !== Math.round((px * scale * 18) / 14)
        )
          throw Error(JSON.stringify(x))
        results.push(
          [
            x.size,
            scale,
            font,
            x.advance,
            x.cold.uploads[0][1],
            x.cold.uploads.length,
            x.cold.bytes,
            x.warm.bytes,
            x.lines,
          ].join(" "),
        )
      }
    await ctx.close()
  }
  return results
}
