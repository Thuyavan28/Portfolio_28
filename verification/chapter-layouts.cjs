const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const summary = { errors: [], widths: [], anchors: [] }
  try {
    const p = await b.newPage({ reducedMotion: 'reduce' })
    p.on('pageerror', (err) => summary.errors.push(err.message))
    for (const hash of ['experience', 'projects', 'achievements']) {
      await p.goto('http://127.0.0.1:4176/?check=' + hash + '#' + hash)
      await p.waitForSelector('body.still')
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(420)
      const head = await p.locator('#' + hash + ' h2').boundingBox()
      assert.ok(head.y >= 0 && head.y < 540, JSON.stringify(head))
      summary.anchors.push([hash, head.y])
    }
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [600, 790],
      [740, 960],
      [768, 960],
      [820, 940],
      [912, 780],
      [981, 755],
      [1165, 770],
      [1440, 900],
      [1920, 960],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(120)
      const over = await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            '.scene-heading h2, .scene-heading .reveal-word,.credit,.credit h3,.award-story h3,.stack-list li,.reel a,.proofs button,.data-route,.gallery-head a',
          ),
        ]
          .filter((el) => {
            const { left, right } = el.getBoundingClientRect()
            return left < -1 || right > innerWidth + 1 || el.scrollWidth > el.offsetWidth + 5
          })
          .map((x) => [
            x.tagName,
            x.className,
            Math.round(x.getBoundingClientRect().left),
            Math.round(x.getBoundingClientRect().right),
            x.scrollWidth,
            x.offsetWidth,
          ]),
      )
      summary.widths.push([width, over])
      if (over.length) console.log(width, JSON.stringify(over).slice(0, 260))
    }
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.evaluate(() => document.getElementById('flutter').scrollIntoView({ behavior: 'instant' }))
    await p.waitForTimeout(550)
    const before = await p.evaluate(() => scrollY)
    await p.locator('[data-app="2"]').click()
    await p.waitForTimeout(380)
    summary.selectionJump = (await p.evaluate(() => scrollY)) - before
    assert.equal(summary.selectionJump, 0)
    await p.mouse.move(600, 430)
    await p.mouse.wheel(0, 420)
    await p.waitForTimeout(440)
    summary.wheelMovement = (await p.evaluate(() => scrollY)) - before
    assert.ok(summary.wheelMovement > 390)
    await p.evaluate(() => document.getElementById('projects').scrollIntoView({ behavior: 'instant' }))
    await p.waitForSelector('.gallery-head h2.entered')
    await p.waitForTimeout(1800)
    const count = await p.evaluate(async () => {
      const h = document.querySelector('.gallery-head h2')
      const y = h.getBoundingClientRect().bottom + scrollY
      scrollTo(0, y + 2)
      await new Promise((r) => setTimeout(r, 200))
      let count = 0
      const mo = new MutationObserver(() => count++)
      mo.observe(h, { attributes: true })
      await new Promise((r) => setTimeout(r, 420))
      mo.disconnect()
      return count
    })
    assert.equal(count, 0)
    assert.deepEqual(summary.errors, [])
    assert.deepEqual(summary.widths.filter(([, over]) => over.length), [])
    console.log(
      'Deep links, wheel, manual app selection and headings checked',
      summary.anchors,
      summary.wheelMovement,
    )
  } finally {
    fs.writeFileSync('verification/chapters/layouts.json', JSON.stringify(summary, null, 2))
    await b.close()
  }
})()
