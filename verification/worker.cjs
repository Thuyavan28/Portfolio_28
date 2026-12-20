const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    for (const worker of [true, false]) {
      const errors = []
      const p = await b.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      })
      if (!worker)
        await p.addInitScript(() => {
          delete HTMLCanvasElement.prototype.transferControlToOffscreen
        })
      p.on('pageerror', (err) => errors.push(err.message))
      p.on('console', (msg) => {
        if (['error', 'warning'].includes(msg.type())) errors.push(msg.text().slice(0, 144))
      })
      await p.goto('http://127.0.0.1:4176/')
      await p.waitForSelector('.intro canvas', { timeout: 5500 })
      assert.equal(p.workers().length, Number(worker))
      await p.waitForTimeout(5190)
      await p.screenshot({
        path: 'verification/scenery/390-' + (worker ? 'worker' : 'fallback') + '.jpg',
        type: 'jpeg',
        quality: 92,
      })
      console.log(worker ? 'Offscreen' : 'On page', p.workers().length)
      if (worker) {
        await p.waitForTimeout(3250)
        await p.screenshot({ path: 'verification/scenery/390-title.jpg', type: 'jpeg', quality: 94 })
      }
      await p.keyboard.press('Escape')
      await p.waitForTimeout(2480)
      await p.waitForSelector('h1')
      assert.equal(p.workers().length, 0)
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await b.close()
  }
})()
