const { chromium } = require('playwright-core'),
  fs = require('fs'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' }),
    dir = 'verification/chapters/',
    report = { errors: [], runs: [] }
  fs.mkdirSync(dir, { recursive: true })
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: width < 500,
        hasTouch: width < 500,
      })
      p.on('pageerror', (e) => report.errors.push(e.message))
      p.on('response', (r) => {
        if (r.status() >= 400) report.errors.push(r.url())
      })
      await p.addInitScript(() => {
        window.titles = []
        document.addEventListener('animationstart', (e) => {
          if (
            !['type-arrive', 'fill-type', 'clear-print', 'fan-prints', 'draw-ink'].includes(
              e.animationName,
            )
          )
            return
          window.titles.push([e.target.closest('section').id, e.animationName])
        })
      })
      await p.goto('http://127.0.0.1:4176/?intro=skip#hero')
      await p.evaluate(() => document.fonts.ready)
      assert.equal(await p.locator('.play-intro').count(), 0)
      const jump = async (selector) =>
        p.locator(selector).evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'start' }))
      const shot = async (label) =>
        p.screenshot({ path: dir + width + '-' + label + '.jpg', quality: 90 })
      for (const [label, sel] of Object.entries({
        experience: '#experience',
        elevance: '#role-1',
        security: '#role-2',
        ivw: '#role-3',
        projects: '#projects',
        recognition: '#achievements',
        kings: '.prize-1',
        saveetha: '.prize-2',
        odoo: '.prize-0',
      })) {
        await jump(sel)
        if (sel.startsWith('.'))
          await p.evaluate(() => scrollBy(0, -document.querySelector('.mast').offsetHeight))
        if (['projects', 'experience', 'recognition'].includes(label)) {
          await p.waitForFunction(
            (id) => window.titles.some(([key, animation]) => key === id && animation === 'type-arrive'),
            sel.slice(1),
          )
        }
        await p.waitForTimeout(230)
        const active = await p.locator(sel).evaluate((e) =>
          e
            .getAnimations({ subtree: true })
            .map((a) => a.animationName)
            .filter(Boolean),
        )
        await p.waitForTimeout(sel.startsWith('#role') || sel.startsWith('.') ? 900 : 1400)
        await shot(label)
        const started = await p.evaluate(
          (id) => window.titles.filter(([key]) => key === id).map(([, name]) => name),
          sel.slice(1),
        )
        active.push(...started)
        const bounds = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
        const x = { width, label, bounds, active: [...new Set(active)] }
        report.runs.push(x)
        if (['projects', 'experience', 'recognition'].includes(label))
          assert.ok(active.includes('type-arrive'), label)
        if (label === 'projects') assert.ok(active.includes('draw-ink'))
        console.log(width, label, x.active.join(','), bounds)
        assert.equal(bounds[0], bounds[1])
        if (label === 'kings') {
          await p.click('.prize-1 [data-proof="1"]')
          await p.waitForTimeout(560)
          assert.match(await p.locator('.prize-1 img.on').getAttribute('src'), /kings-prize/)
          await shot('trophies')
          await p.click('.prize-1 .photos')
          await p.waitForSelector('#detail[open]')
          assert.equal(await p.locator('#detail .record img').count(), 2)
          await p.keyboard.press('Escape')
          await p.waitForSelector('#detail', { state: 'hidden' })
        }
      }
      const count = await p.evaluate(
        () => window.titles.filter(([key, n]) => key === 'projects' && n === 'type-arrive').length,
      )
      await jump('#projects')
      await p.waitForFunction(
        (n) =>
          window.titles.filter(([key, name]) => key === 'projects' && name === 'type-arrive').length >
          n,
        count,
      )
      await p.close()
    }
    assert.deepEqual(report.errors, [])
    report.passed = true
  } finally {
    fs.writeFileSync(dir + 'checks.json', JSON.stringify(report, null, 2))
    await browser.close()
  }
})()
