const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  fs = require('fs')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const report = []
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        isMobile: width < 400,
        hasTouch: width < 400,
      })
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      p.setDefaultTimeout(5500)
      await p.goto('http://127.0.0.1:4176/?preview=atmosphere#image/truth')
      await p.locator('dialog.lightbox[open] img').evaluate((e) => e.decode())
      await p.click('#detail .close')
      await p.waitForURL(/\#projects$/)
      await p.waitForTimeout(530)
      const images = await p.evaluate(async () => {
        const out = []
        const wait = (ms) => new Promise((r) => setTimeout(r, ms))
        for (const scene of document.querySelectorAll('.backdrop')) {
          const im = scene.querySelector('img'),
            view = scene.querySelector('.viewport')
          scene.parentElement.scrollIntoView({ behavior: 'instant', block: 'start' })
          await wait(225)
          await im.decode()
          const rect = im.getBoundingClientRect()
          const expected = im.currentSrc.includes('-sm.webp') ? im.previousElementSibling : im
          out.push({
            scene: scene.className,
            lazy: im.loading,
            src: im.currentSrc.split('/').pop(),
            active: view.classList.contains('active'),
            sized:
              im.naturalWidth === Number(expected.getAttribute('width')) &&
              im.naturalHeight === Number(expected.getAttribute('height')),
            visible: rect.top < innerHeight && rect.bottom > 0,
            animating: scene.getAnimations({ subtree: true }).some((a) => a.playState === 'running'),
          })
        }
        return out
      })
      console.log(
        width,
        images.filter((i) => !i.visible || !i.sized || !i.active || !i.animating),
        images.map((i) => i.src),
        errors,
      )
      report.push({ width, height, images, errors })
      assert.deepEqual(errors, [])
      assert.ok(
        images.length === 7 && images.every((i) => i.visible && i.active && i.sized && i.animating),
      )
      await p.close()
    }
  } finally {
    await b.close()
    fs.writeFileSync('verification/scenery/scene-test.json', JSON.stringify(report, null, 2))
  }
})()
