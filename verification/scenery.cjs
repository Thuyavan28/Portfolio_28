const { chromium } = require('playwright-core'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const report = { checks: [], errors: [] }
  try {
    for (const [width, height, reduce] of [
      [1440, 900],
      [390, 844],
      [1165, 770],
      [820, 880],
      [1024, 768],
      [981, 735],
      [320, 568, true],
    ]) {
      const touch = width <= 820,
        p = await b.newPage({
          viewport: { width, height },
          isMobile: touch,
          hasTouch: touch,
          reducedMotion: reduce ? 'reduce' : 'no-preference',
        })
      const press = (sel) => (touch ? p.tap(sel) : p.click(sel)),
        wait = (ms) => p.waitForTimeout(ms),
        box = '.lightbox[open]',
        closed = () => p.waitForSelector('#detail[open]', { state: 'detached' })
      p.setDefaultTimeout(6700)
      p.on('pageerror', (e) => report.errors.push(e.message))
      p.on('response', (r) => {
        if (r.status() >= 400) report.errors.push(r.url())
      })
      p.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning') report.errors.push(m.text().slice(0, 188))
      })
      await p.goto('http://127.0.0.1:4176/#projects')
      await wait(550)
      await p
        .locator('.hero-work')
        .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await wait(360)
      const animations = await p.evaluate(() =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === 'running' &&
              a.effect.target?.closest('.viewport:not(.active),.still .backdrop,.still .weather'),
          )
          .map((a) => a.animationName),
      )
      assert.deepEqual(animations, [])
      const projects = await p.evaluate(async () => {
        const projects = []
        for (const t of [...document.querySelectorAll('[data-web]')].reverse()) {
          t.click()
          const area = document.querySelector('.hero-work article'),
            el = area.querySelector('.display'),
            img = el.querySelector('.shot')
          await img.decode()
          const isGrid = getComputedStyle(area).display === 'grid'
          const fills =
            el.offsetWidth === img.offsetWidth &&
            el.offsetHeight === img.offsetHeight &&
            (isGrid ? area.offsetHeight === el.offsetHeight : area.offsetWidth === el.offsetWidth)
          const ratio = img.offsetWidth / img.offsetHeight / (img.naturalWidth / img.naturalHeight)
          projects.push([
            el.dataset.image,
            fills,
            Math.round(Math.min(ratio, 1 / ratio) * 100),
            area.scrollWidth - area.clientWidth,
          ])
        }
        return projects
      })
      console.log(width, JSON.stringify(projects))
      assert.equal(projects.length, 10)
      assert.ok(projects.every((v) => v[1] && v[2] >= 99 && v[3] === 0))
      const before = await p.evaluate(() => scrollY)
      await press('.display')
      await p.waitForSelector(box)
      await p.locator(box + ' img').evaluate((e) => e.decode())
      await wait(600)
      const size = await p.evaluate(() =>
        ['#detail', '#detail .body', '#detail img'].map((s) => {
          const e = document.querySelector(s)
          return [e.offsetWidth, e.offsetHeight]
        }),
      )
      console.log('viewer', width, size)
      assert.ok(p.url().endsWith('#image/truth'))
      await p.screenshot({
        type: 'jpeg',
        quality: 92,
        path: 'verification/scenery/' + width + '-full.jpg',
      })
      assert.ok(size.every(([w, h]) => w === width && h === height))
      await p.goBack()
      await closed()
      await wait(160)
      assert.equal(await p.evaluate(() => document.activeElement.classList.contains('display')), true)
      const after = await p.evaluate(() => scrollY)
      console.log('scroll', before, after)
      assert.ok(Math.abs(before - after) < 2)
      await p.goForward()
      await p.waitForSelector(box)
      await p.keyboard.press('Escape')
      await closed()
      await press('.display')
      await press('#detail .close')
      await closed()
      await press('.display')
      await press('#detail img')
      await closed()
      await press('.work-actions button')
      await p.waitForSelector('#detail[open] .casefile')
      assert.ok(p.url().endsWith('#project/truth'))
      await p.keyboard.press('Escape')
      await closed()
      report.checks.push({ width, height, reduce: !!reduce, projects, size, animations })
      await p.close()
    }
    assert.deepEqual(report.errors, [])
  } finally {
    console.log(report.errors)
    fs.writeFileSync('verification/scenery/viewer.json', JSON.stringify(report, null, 2))
    await b.close()
  }
})()
