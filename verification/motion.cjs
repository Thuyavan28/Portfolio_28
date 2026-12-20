const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  fs = require('fs')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const dir = 'verification/motion/',
    base = 'http://127.0.0.1:4176/?preview=cinema',
    report = { errors: [], checked: [] }
  try {
    for (const width of [1440, 390]) {
      const p = await b.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        isMobile: width === 390,
        hasTouch: width === 390,
      })
      const wait = (t) => p.waitForTimeout(t)
      const shot = (name) =>
        p.screenshot({ type: 'jpeg', path: dir + width + '-' + name + '.jpg', quality: 92 })
      p.setDefaultTimeout(19000)
      p.on('pageerror', (e) => report.errors.push(e.message))
      p.on('console', (m) => {
        if (['error', 'warning'].includes(m.type())) report.errors.push(m.text().slice(0, 150))
      })
      p.on('response', (r) => {
        if (r.status() >= 400) report.errors.push(r.url())
      })
      await p.goto(base + (width === 390 ? '#intro' : '#hero'))
      await p.waitForSelector('.intro')
      if (width === 1440) {
        await p.waitForSelector('.intro canvas,.flat-title')
        await p.waitForFunction(() => {
          const n = document.querySelector('.intro-progress')
          if (!n) return false
          return new DOMMatrix(getComputedStyle(n).transform).a > 0.505
        })
        await shot('intro')
        await p.waitForSelector('.intro', { state: 'detached' })
      } else await p.tap('.intro button')
      await p.waitForSelector('.menu')
      assert.equal(await p.locator('.play-intro').count(), 0)
      await p.waitForFunction(() =>
        ['.role p em', '.work', '.mast', '.baseline'].every(
          (s) => getComputedStyle(document.querySelector(s)).opacity > 0.999,
        ),
      )
      await wait(440)
      assert.ok(await p.locator('h1').isVisible())
      await shot('hero')
      await p.reload()
      await p.waitForSelector('.intro')
      await p.click('.intro button')
      await p.waitForSelector('.intro', { state: 'detached' })
      await wait(1300)
      await p.click('.menu')
      await p.click('.replay')
      await p.waitForSelector('.intro')
      await p.keyboard.press('Escape')
      await p.waitForSelector('.intro', { state: 'detached' })
      await wait(1480)
      console.log('intro, skip and repeat passed', width)
      const entries = {
        about: '#about',
        experience: '#experience',
        projects: '#projects',
        gallery: '.hero-work',
        mobile: '#flutter',
        awards: '#achievements',
        skills: '#skills',
        school: '#education',
        end: '#contact',
      }
      for (const [name, selector] of Object.entries(entries)) {
        await p
          .locator(selector)
          .evaluate(
            (e, block) => e.scrollIntoView({ block, behavior: 'instant' }),
            name === 'gallery' ? 'center' : 'start',
          )
        await p.waitForFunction((s) => {
          const box = document.querySelector(s),
            el = box.querySelector('h2') || box.querySelector('h3')
          return [el, ...el.querySelectorAll('.reveal-word, .mask > span')].every(
            (x) => getComputedStyle(x).opacity > 0.99,
          )
        }, selector)
        await wait(860)
        const data = await p.evaluate((s) => {
          const box = document.querySelector(s),
            el = box.querySelector('h2') || box.querySelector('h3')
          const rect = el.getBoundingClientRect()
          return {
            y: scrollY,
            heading: el.textContent.trim(),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            unreadable: [el, ...el.querySelectorAll('.reveal-word, .mask > span')].some(
              (x) => getComputedStyle(x).opacity < 0.98,
            ),
            animations: box
              .getAnimations({ subtree: true })
              .filter((a) => a.playState === 'running' && a.effect.target.closest('.backdrop')).length,
          }
        }, selector)
        console.log(name, data.heading, data.unreadable, data.animations)
        assert.ok(!data.unreadable, JSON.stringify(data))
        assert.ok(data.left >= -1 && data.right <= width + 3, JSON.stringify(data))
        if (name !== 'gallery') assert.ok(data.animations > 0, JSON.stringify(data))
        report.checked.push({ width, name, ...data })
        await shot(name)
      }
      console.log('headings, ambient layers and capture passed', width)
      await p.goto(base + '#intro')
      await p.waitForSelector('.intro')
      await p.click('.intro button')
      await p.waitForSelector('.intro', { state: 'detached' })
      await wait(1100)
      assert.equal(await p.evaluate(() => scrollY), 0)
      await p.close()
    }
    const q = await b.newPage({ reducedMotion: 'reduce' })
    await q.goto(base + '#intro')
    await q.waitForSelector('body.still')
    await q.waitForTimeout(490)
    assert.equal(await q.locator('.intro').count(), 0)
    assert.equal(
      await q.evaluate(
        () =>
          document
            .getAnimations()
            .filter((a) => a.playState === 'running')
            .map((a) => a.animationName).length,
      ),
      0,
    )
    assert.deepEqual(report.errors, [])
    report.passed = true
    console.log('Motion suite passed')
  } finally {
    fs.writeFileSync(dir + 'checks.json', JSON.stringify(report, null, 2))
    await b.close()
  }
})()
