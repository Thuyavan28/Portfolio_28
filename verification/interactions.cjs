const { chromium } = require('playwright-core'),
  fs = require('fs'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const results = { eventMs: [], errors: [], projects: [], filters: [], awards: {}, technologies: 0 }
  try {
    for (const mode of ['desktop', 'touch', 'reduced']) {
      const mobile = mode === 'touch'
      const p = await b.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        permissions: ['clipboard-read', 'clipboard-write'],
        hasTouch: mobile,
        isMobile: mobile,
        reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
      })
      const loc = (s) => p.locator(s).first(),
        wait = (n) => p.waitForTimeout(n),
        click = (s) => loc(s).click(),
        text = (s) => loc(s).innerText(),
        scroll = async (s) => {
          await loc(s).evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }))
          await wait(210)
        }
      const shot = async (id) =>
        p.screenshot({
          type: 'jpeg',
          quality: 90,
          path: 'verification/scenery/' + (mobile ? 390 : 1440) + '-' + id + '.jpg',
        })
      p.on('pageerror', (e) => results.errors.push(e.message))
      p.on('console', (m) => {
        if (['error', 'warning'].includes(m.type())) results.errors.push(m.text().slice(0, 160))
      })
      p.on('response', (r) => {
        if (r.status() >= 400) results.errors.push(r.status() + r.url())
      })
      p.setDefaultTimeout(7600)
      await p.addInitScript(() => {
        window.durations = new Map()
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) {
            if (e.interactionId)
              durations.set(e.interactionId, Math.max(e.duration, durations.get(e.interactionId) || 0))
          }
        }).observe({ type: 'event', durationThreshold: 16, buffered: true })
      })
      const url = 'http://127.0.0.1:4176/'
      await p.goto(url + (mode === 'reduced' ? '' : '?intro=skip#hero'))
      await wait(580)
      await p.waitForSelector('h1')
      assert.equal(await p.locator('.intro').count(), 0)
      assert.equal((await loc('h1').textContent()).replace(/\s/g, ' '), 'THUYAVAN M')
      if (mode === 'desktop') {
        console.log('start')
        await click('.menu')
        await wait(1020)
        await click('nav [href="#experience"]')
        await wait(1650)
        assert.ok(p.url().endsWith('#experience'))
        for (let i of [2, 3, 1]) {
          await click('.reel a[href="#role-' + i + '"]')
          await wait(900)
          assert.ok(await loc('.job' + (i - 1) + ' h3').isVisible())
          assert.equal(await loc('.reel a.current').getAttribute('href'), '#role-' + i)
        }
        await click('.quick [href="#projects"]')
        await wait(1400)
        const dialog = async (id, sel) => {
          await click(sel)
          await p.waitForSelector('#detail[open]')
          assert.ok(p.url().endsWith('#project/' + id))
          const name = await text('#detail-title')
          console.log(name)
          results.projects.push([id, name])
          assert.ok(name.length > 2)
          await loc('.enlarged img').evaluate((e) => e.decode())
          if (id === 'truth' || id === 'velora' || id === 'ledger') {
            await wait(750)
            await shot('file-' + id)
          }
          if (id === 'truth') {
            await p.goBack()
            await p.waitForSelector('#detail[open]', { state: 'detached' })
            await p.goForward()
            await p.waitForSelector('#detail[open]')
            assert.equal(await text('#detail-title'), name)
          }
          await p.keyboard.press('Escape')
          await p.waitForSelector('#detail[open]', { state: 'detached' })
        }
        await scroll('.filter')
        for (let i = 0; i < 10; i++) {
          await click('[data-web="' + i + '"]')
          const id = await loc('.hero-work article').getAttribute('data-key')
          await dialog(id, '.work-actions button')
        }
        await click('[data-web-step="1"]')
        assert.equal(await loc('.hero-work article').getAttribute('data-key'), 'truth')
        await click('[data-web-step="-1"]')
        assert.equal(await loc('.hero-work article').getAttribute('data-key'), 'weather')
        await scroll('.filter')
        for (let i = 0; i < 6; i++) {
          await click('[data-filter="' + i + '"]')
          await wait(170)
          const count = parseInt(await text('output'), 10)
          results.filters.push(count)
          console.log('filter', i, count)
          assert.equal(count, [15, 6, 5, 4, 4, 2][i])
          const list = await p.locator('[data-app]:visible').allInnerTexts()
          assert.equal(list.length, i === 0 || i === 2 ? 5 : i === 3 ? 4 : 0)
          assert.equal(list.includes('VELORA'), i === 0 || i === 2)
          if (i === 2 || i === 3) {
            await scroll('.filter')
            await wait(920)
            await shot(i === 2 ? 'apps-filter' : 'flutter-filter')
            if (i === 2) {
              for (let j = 0; j < 5; j++) {
                await click('[data-app="' + j + '"]')
                const id = await loc('.app-label button').getAttribute('data-project')
                assert.equal(id, ['velora', 'aqua', 'aurum', 'ledger', 'calc'][j])
                assert.ok(
                  (await text('.app-label .meta'))
                    .toLowerCase()
                    .includes(j ? 'flutter' : 'react native'),
                )
                await dialog(id, '.app-label button')
              }
            }
          }
        }
        await click('[data-filter="0"]')
        await wait(330)
        await scroll('#flutter')
        await click('[data-app="2"]')
        await wait(880)
        assert.equal(await loc('.app-phone.center').getAttribute('data-project'), 'aurum')
        await shot('aurum')
        await p.evaluate(() => window.scrollBy(0, innerHeight * 0.6))
        await wait(800)
        assert.equal(await loc('.app-phone.center').getAttribute('data-project'), 'calc')
        results.scrollPhones = true
        for (let id of ['odoo', 'kings', 'saveetha', 'events', 'hacks', 'certs']) {
          await click('[data-award="' + id + '"]')
          await p.waitForSelector('#detail[open]')
          const imgs = await p
            .locator('#detail .record img')
            .evaluateAll((a) => a.map((i) => i.getAttribute('src')))
          console.log(id, imgs)
          results.awards[id] = imgs
          if (id === 'kings' || id === 'saveetha') {
            await p
              .locator('#detail .record img')
              .evaluateAll((els) => Promise.all(els.map((el) => el.decode())))
            await wait(650)
            await shot('photo-' + id)
          }
          await click('#detail .close')
          await p.waitForSelector('#detail[open]', { state: 'detached' })
        }
        assert.deepEqual(results.awards.kings, ['/work/kings.webp', '/work/kings-prize.webp'])
        assert.deepEqual(results.awards.saveetha, ['/work/saveetha.webp'])
        await scroll('#skills')
        await p.waitForSelector('#skills.running')
        await click('#pause-orbit')
        assert.ok(await loc('#skills.paused').isVisible())
        await click('#pause-orbit')
        await p.waitForSelector('#skills.running')
        for (let i = 0; i < 7; i++) {
          await click('[data-stage="' + i + '"]')
          for (const btn of await p.locator('[data-tech]').all()) {
            await btn.click()
            assert.equal(
              (await text('.tech-note h3')).toLowerCase(),
              (await btn.innerText()).toLowerCase(),
            )
            results.technologies++
          }
        }
        await click('#copy')
        assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'thuyavan855@gmail.com')
        const [resume] = await Promise.all([p.waitForEvent('download'), click('#contact a[download]')])
        assert.equal(resume.suggestedFilename(), 'Thuyavan_Resume.pdf')
        results.resume = resume.suggestedFilename()
        await click('.menu')
        await wait(960)
        await click('.pause')
        assert.ok(await loc('body.still').isVisible())
        await p.keyboard.press('Escape')
        await scroll('#skills')
        assert.ok(!(await loc('#skills.running').count()))
        await click('.menu')
        await click('.pause')
        await wait(200)
        await click('#index .close')
        await wait(690)
        await p.waitForSelector('#skills.running')
        results.pause = true
      }
      if (mobile) {
        const cdp = await p.context().newCDPSession(p)
        async function swipe(y) {
          for (const [i, x] of [295, 275, 230, 180, 120, 75].entries()) {
            await cdp.send('Input.dispatchTouchEvent', {
              type: i ? 'touchMove' : 'touchStart',
              touchPoints: [{ x, y }],
            })
            await wait(26)
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
          await wait(880)
        }
        await scroll('.hero-work')
        await swipe(180)
        assert.equal(await loc('.hero-work article').getAttribute('data-key'), 'bus')
        await scroll('#flutter')
        await swipe(320)
        assert.equal(await loc('.app-phone.center').getAttribute('data-project'), 'aqua')
        await shot('swipe')
        await loc('.app-phone.center').tap()
        await wait(740)
        assert.equal(await text('#detail-title'), 'AquaTrack')
        await shot('file-aqua')
        await click('#detail .close')
        await scroll('#projects')
        await click('[data-filter="2"]')
        await wait(440)
        await shot('apps-filter')
        await click('.menu')
        await wait(1200)
        await shot('menu')
        await click('nav [href="#skills"]')
        await wait(1850)
        await p.waitForSelector('#skills.running')
        results.touch = true
      }
      if (mode === 'reduced') {
        assert.ok(await loc('.still').count())
        assert.equal(await p.locator('canvas').count(), 1)
        await scroll('#skills')
        assert.equal(await p.locator('#skills.running').count(), 0)
        assert.equal(
          await p.evaluate(
            () => document.getAnimations().filter((a) => a.playState === 'running').length,
          ),
          0,
        )
        await shot('still')
        await p.goto(url + '#project/velora')
        await p.waitForSelector('#detail[open]')
        assert.equal(await text('#detail-title'), 'VELORA')
        await click('#detail .close')
        results.reduced = true
      }
      results.eventMs.push(...(await p.evaluate(() => Array.from(durations.values()))))
      await p.close()
    }
    console.log(results)
    assert.deepEqual(results.errors, [])
    results.passed = true
  } finally {
    await b.close()
    fs.writeFileSync('verification/scenery/check.json', JSON.stringify(results, null, 2))
  }
})()
