const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  const widths = []
  try {
    const page = await browser.newPage()
    await page.goto('http://127.0.0.1:4176/?intro=skip#hero')
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [768, 1024],
      [981, 745],
      [1024, 768],
      [1121, 760],
      [1165, 740],
      [1440, 900],
      [1920, 930],
    ]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(450)
      const data = await page.evaluate(() => {
        const box = (selector) => {
          const { top, left, bottom, right, width } = document
            .querySelector(selector)
            .getBoundingClientRect()
          return { selector, top, left, bottom, right, width }
        }
        const mast = ['.wordmark', '.quick', '.talk', '.menu'].map(box).filter((r) => r.width)
        return {
          width: innerWidth,
          height: innerHeight,
          scrollWidth: document.documentElement.scrollWidth,
          mast,
          first: box('h1 span:first-child'),
          last: box('h1 span:last-child'),
          role: box('.role p em'),
        }
      })
      widths.push(data)
      assert.equal(data.scrollWidth, width)
      assert.equal(await page.locator('.play-intro').count(), 0)
      data.mast.forEach((e, i) => {
        if (i) assert.ok(e.left >= data.mast[i - 1].right - 1, JSON.stringify(data))
      })
      for (const r of [...data.mast, data.first, data.last, data.role]) {
        assert.ok(
          r.top >= -1 && r.bottom <= height + 1 && r.left >= -1 && r.right <= width + 1,
          JSON.stringify(data),
        )
      }
      if ([320, 768, 1024, 1165, 1920].includes(width))
        await page.screenshot({ path: 'verification/motion/' + width + '-hero.jpg', quality: 91 })
    }
    console.log(
      'Responsive header and copy passed for',
      widths.map((w) => w.width),
    )
    await page.setViewportSize({ width: 1120, height: 800 })
    await page.waitForTimeout(650)
    const adaptive = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let frames = 0
          function slowFrame() {
            scrollBy(0, 70)
            const start = performance.now()
            // Deliberately hold the test page for a few frames to trigger the fallback.
            while (performance.now() - start < 49) {}
            if (++frames < 9) requestAnimationFrame(slowFrame)
            else
              resolve(
                document.getElementById('app').classList.contains('light-scroll') &&
                  getComputedStyle(document.querySelector('#about .aerostat')).animationPlayState ===
                    'paused',
              )
          }
          requestAnimationFrame(slowFrame)
        }),
    )
    assert.equal(adaptive, true)
    await page.waitForFunction(() => !document.querySelector('#app.light-scroll,#app.travelling'))
    await page.waitForFunction(() =>
      [...document.querySelectorAll('#about h2 .mask > span')].every(
        (el) => getComputedStyle(el).opacity > 0.99,
      ),
    )
    assert.ok(
      await page
        .locator('#about .aerostat')
        .first()
        .evaluate((e) => getComputedStyle(e).animationPlayState === 'running'),
    )
    console.log('Secondary motion paused under load and resumed after scroll')
    fs.writeFileSync('verification/motion/widths.json', JSON.stringify(widths, null, 2))
  } finally {
    await browser.close()
  }
})()
