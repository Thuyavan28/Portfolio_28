const { chromium } = require('playwright-core'),
  fs = require('node:fs')
;(async () => {
  const report = []
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    // Give each viewport its own fresh browser, then repeat with that browser warmed up.
    const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
    try {
      for (const run of ['fresh', 'repeat']) {
        const p = await b.newPage({
          viewport: { width, height },
          isMobile: width < 500,
          hasTouch: width < 500,
        })
        p.on('pageerror', (err) => console.log('error', err.message))
        await p.goto('http://127.0.0.1:4176/?intro=skip#hero')
        await p.waitForTimeout(2200)
        const cdp = await p.context().newCDPSession(p)
        await cdp.send('Performance.enable')
        const metrics = async () =>
          Object.fromEntries(
            (await cdp.send('Performance.getMetrics')).metrics
              .filter((x) =>
                [
                  'LayoutCount',
                  'RecalcStyleCount',
                  'LayoutDuration',
                  'RecalcStyleDuration',
                  'ScriptDuration',
                  'TaskDuration',
                  'JSHeapUsedSize',
                ].includes(x.name),
              )
              .map((x) => [x.name, x.value]),
          )
        const before = await metrics()
        let results = await p.evaluate(
          () =>
            new Promise((resolve) => {
              const sections = [...document.querySelectorAll('main>section,#flutter')].map((el) => [
                el.id,
                el.getBoundingClientRect().top,
              ])
              const end = document.documentElement.scrollHeight - innerHeight
              let start = 0,
                last = 0,
                lightFrames = 0
              const times = []
              const root = document.querySelector('#app')
              function frame(t) {
                if (root.classList.contains('light-scroll')) lightFrames++
                if (!start) start = t
                if (last)
                  times.push([
                    sections.findLast(([_, y]) => y <= scrollY + innerHeight * 0.45)[0],
                    Math.round((t - last) * 10) / 10,
                  ])
                last = t
                const q = Math.min((t - start) / 12900, 1)
                scrollTo(0, end * q)
                if (q < 1) requestAnimationFrame(frame)
                else resolve({ times, sections, end, lightFrames })
              }
              requestAnimationFrame(frame)
            }),
        )
        const after = await metrics()
        const cost = Object.fromEntries(
          Object.keys(after).map((k) => [k, +(after[k] - before[k]).toFixed(3)]),
        )
        function stats(times) {
          const v = times.map((r) => r[1]).sort((a, b) => a - b)
          return [
            v.length,
            Math.round((10000 * v.length) / v.reduce((a, b) => a + b, 0)) / 10,
            v[Math.floor(v.length * 0.95)],
            v.at(-1),
            v.filter((t) => t > 35).length,
          ]
        }
        const stat = {
          total: stats(results.times),
          ...Object.fromEntries(
            results.sections.map(([key]) => [key, stats(results.times.filter(([s]) => s === key))]),
          ),
        }
        console.log(width, run, stat.total, 'light frames', results.lightFrames)
        report.push({ width, height, run, cost, stat, ...results })
        await p.close()
      }
    } finally {
      await b.close()
    }
  }
  fs.writeFileSync(
    'verification/motion/' + (process.argv[2] || 'after') + '.json',
    JSON.stringify(report),
  )
})()
