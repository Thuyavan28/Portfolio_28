const { chromium } = require('playwright-core')
;(async () => {
  let b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    await p.addInitScript(() => {
      window.stats = { cls: 0, long: 0, worst: 0 }
      for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            if (type.startsWith('largest')) stats.lcp = e.startTime
            else if (type.startsWith('layout') && !e.hadRecentInput) stats.cls += e.value
            else if (type === 'longtask') {
              stats.long++
              stats.worst = Math.max(stats.worst, e.duration)
            }
          }),
        ).observe({ type, buffered: true })
      }
    })
    await p.goto('http://127.0.0.1:4176/?intro=skip#hero')
    await p.waitForTimeout(2500)
    console.log(
      await p.evaluate(
        () =>
          new Promise((resolve) => {
            let frames = 0,
              start = performance.now()
            function tick() {
              frames++
              const dt = performance.now() - start
              if (dt < 3000) requestAnimationFrame(tick)
              else
                resolve({
                  ...stats,
                  frames,
                  dt,
                  heap: performance.memory.usedJSHeapSize,
                  requests: performance.getEntriesByType('resource').length,
                  canvases: document.querySelectorAll('canvas').length,
                })
            }
            requestAnimationFrame(tick)
          }),
      ),
    )
  } finally {
    await b.close()
  }
})()
