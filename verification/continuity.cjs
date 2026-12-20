const { chromium } = require('playwright-core'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
;(async () => {
  const base = 'http://127.0.0.1:4176/',
    path = 'verification/continuity/',
    report = { errors: [], seams: [], intros: [] }
  fs.mkdirSync(path, { recursive: true })
  const b = await chromium.launch({
    channel: 'chrome',
    args: process.argv.includes('--software') ? ['--disable-gpu'] : ['--enable-unsafe-swiftshader'],
  })
  try {
    if (!process.argv.includes('--intro'))
      for (const [width, height] of [
        [1440, 900],
        [390, 844],
      ]) {
        const p = await b.newPage({
          viewport: { width, height },
          isMobile: width < 600,
          hasTouch: width < 600,
        })
        p.on('pageerror', (e) => report.errors.push(e.message))
        p.on('response', (r) => {
          if (r.status() >= 400) report.errors.push(r.url())
        })
        await p.goto(base + '?intro=skip&view=chapters#hero')
        await p.waitForSelector('h1')
        await p.evaluate(() => document.fonts.ready)
        const wait = (ms) => p.waitForTimeout(ms)
        const capture = async (label, selector) => {
          const y = await p.locator(selector).evaluate((el) => {
            const { height, top } = el.getBoundingClientRect()
            const y = top + scrollY + (el.classList.contains('project-strip') ? height / 2 : 0)
            scrollTo({ top: y - innerHeight * 0.54, behavior: 'instant' })
            return y - scrollY
          })
          await wait(1350)
          const bounds = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
          assert.equal(...bounds)
          report.seams.push({ width, label, y })
          const clipHeight = label.includes('strip') ? 430 : 330
          console.log(width, label)
          await p.screenshot({
            timeout: 60000,
            path: path + width + '-' + label + '.jpg',
            type: 'jpeg',
            quality: 93,
            clip: { x: 0, y: Math.round(y - clipHeight / 2), width, height: clipHeight },
          })
        }
        for (const [label, selector] of Object.entries({
          summit: '#about',
          city: '#experience',
          glacier: '#projects',
          work: '.filter',
          water: '#flutter',
          strip: '.project-strip',
          orbit: '#skills',
          snow: '#education',
          lighthouse: '#contact',
        })) {
          await capture(label, selector)
          if (label === 'strip') {
            const c = p.locator('.project-compass')
            assert.equal(await c.getAttribute('href'), 'https://github.com/Thuyavan28?tab=repositories')
            assert.equal(await c.getAttribute('target'), '_blank')
            assert.equal(await c.getAttribute('aria-label'), 'View all projects on GitHub')
            assert.ok(await p.locator('.project-strip.active').count())
            const moving = await p.locator('.project-strip').evaluate((x) =>
              x
                .getAnimations({ subtree: true })
                .filter((a) => a.playState === 'running')
                .map((a) => a.animationName),
            )
            assert.ok(moving.includes('project-turn') && moving.includes('carry-topics'), moving)
            await c.focus()
            assert.ok(await c.evaluate((e) => e.matches(':focus')))
          }
        }
        console.log(width, 'boundaries, ring and marquee passed')
        await p.locator('#projects').evaluate((e) => e.scrollIntoView())
        await p.locator('[data-filter="1"]').click()
        await capture('strip-web', '.project-strip')
        await p.locator('[data-filter="2"]').click()
        await capture('water-filter', '#flutter')
        await p.emulateMedia({ reducedMotion: 'reduce' })
        await p.waitForSelector('body.still')
        await p.locator('.project-strip').evaluate((el) => el.scrollIntoView({ block: 'center' }))
        await wait(420)
        assert.ok(
          await p
            .locator('.project-strip')
            .evaluate(
              (el) => !el.getAnimations({ subtree: true }).some((a) => a.playState === 'running'),
            ),
        )
        await p.close()
      }
    if (!process.argv.includes('--edges')) {
      const p = await b.newPage()
      p.on('pageerror', (e) => report.errors.push(e.message))
      const skip = async (label, selector) => {
        await p.waitForSelector('.intro')
        if (label === 'detail') await p.waitForTimeout(2500)
        assert.equal(await p.locator('dialog[open]').count(), 0)
        if (label === 'manual') await p.keyboard.press('Escape')
        else await p.locator('.intro button').click()
        await p.waitForSelector('.intro', { state: 'detached' })
        await p.waitForSelector(selector)
        await p.waitForTimeout(550)
        if (selector !== '#detail[open]')
          assert.ok(Math.abs((await p.locator(selector).boundingBox()).y) < 5, label)
        report.intros.push(label)
      }
      await p.goto(base)
      await p.waitForSelector('.intro')
      await p.waitForSelector('.intro', { state: 'detached', timeout: 22000 })
      await p.waitForSelector('h1')
      report.intros.push('natural')
      await p.reload()
      await skip('manual', '#hero')
      await p.reload()
      await skip('second', '#hero')
      await p.goto(base + '?intro=skip&view=chapters#hero')
      await p.waitForSelector('h1')
      await p.reload()
      await skip('preview', '#hero')
      await p.goto(base + '?section#all-projects')
      await p.waitForSelector('#all-projects.active')
      await p.goto(base + '?section2#projects')
      await p.waitForSelector('.gallery-head')
      assert.equal(await p.locator('.intro').count(), 0)
      await p.reload()
      await skip('projects', '#projects')
      await p.goto(base + '?detail#project/truth')
      await p.waitForSelector('#detail[open]')
      await p.reload()
      await skip('detail', '#detail[open]')
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await p.goto(base + '?reduced')
      await p.reload()
      await p.waitForSelector('body.still')
      assert.equal(await p.locator('.intro').count(), 0)
      console.log(report.intros, 'and reduced motion passed')
    }
    assert.deepEqual(report.errors, [])
    report.passed = true
  } finally {
    fs.writeFileSync(
      path +
        (process.argv.includes('--edges')
          ? 'edges'
          : process.argv.includes('--intro')
            ? 'intro'
            : 'checks') +
        '.json',
      JSON.stringify(report, null, 2),
    )
    await b.close()
  }
})()
