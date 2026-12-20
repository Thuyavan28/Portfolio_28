const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
    p.on('pageerror', (e) => console.log(e.message))
    p.on('console', (m) => {
      if (m.type() === 'warning' || m.type() === 'error') console.log(m.text().slice(0, 200))
    })
    const shot = async (id) => {
      await p.screenshot({
        path: 'verification/scenery/1440-' + id + '.jpg',
        type: 'jpeg',
        quality: 91,
      })
    }
    p.setDefaultTimeout(20000)
    const t = Date.now()
    await p.goto('http://127.0.0.1:4176/')
    await p.waitForSelector('.intro')
    await p.waitForTimeout(5500)
    await shot('intro')
    await p.waitForSelector('.intro', { state: 'detached' })
    console.log('intro ms', Date.now() - t)
    const verify = async () => {
      await p.waitForFunction(
        () =>
          document.querySelector('.baseline') &&
          getComputedStyle(document.querySelector('.baseline')).opacity > 0.999 &&
          getComputedStyle(document.querySelector('.opening')).visibility === 'visible',
      )
      await p.waitForTimeout(1500)
      console.log(
        'hero',
        await p.evaluate(() =>
          ['.opening', '.baseline', '.lower', 'h1 span', '.mast'].map((s) => {
            let e = document.querySelector(s)
            return [
              s,
              getComputedStyle(e).opacity,
              getComputedStyle(e).visibility,
              e.getBoundingClientRect().top,
            ]
          }),
        ),
      )
    }
    await verify()
    await shot('after')
    await p.click('.quick a[href="#about"]')
    await p.waitForTimeout(1050)
    await p.click('.wordmark')
    await p.waitForTimeout(1070)
    await shot('back')
    await verify()
    await p.click('.menu')
    await p.waitForTimeout(1250)
    await shot('menu')
    await p.click('.replay')
    await p.waitForSelector('.intro')
    await p.waitForTimeout(23)
    await p.keyboard.press('Escape')
    await verify()
    await shot('skipped')
    await p.reload()
    await p.waitForSelector('.intro')
    await p.keyboard.press('Escape')
    await verify()
    for (const y of [130, 300, 490]) {
      await p.evaluate((y) => scrollTo(0, y), y)
      await p.waitForTimeout(200)
      await shot('scroll-' + y)
    }
    const flat = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl'] })
    try {
      const q = await flat.newPage({ viewport: { width: 390, height: 844 }, isMobile: true })
      // Chrome's --disable-webgl leaves OffscreenCanvas workers enabled. Exercise the no-WebGL path explicitly.
      await q.addInitScript(() => {
        delete HTMLCanvasElement.prototype.transferControlToOffscreen
      })
      q.on('pageerror', (e) => console.log('Static error', e.message))
      await q.goto('http://127.0.0.1:4176/')
      await q.waitForSelector('.flat-title')
      await q.click('.intro button')
      await q.waitForSelector('.baseline')
      await q.waitForTimeout(2700)
      assert.ok(await q.locator('h1').isVisible())
      console.log('WebGL fallback and Skip passed')
    } finally {
      await flat.close()
    }
  } finally {
    await b.close()
  }
})()
