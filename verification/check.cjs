const { chromium } = require('playwright-core'),
  fs = require('fs')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const targets = {
    hero: '#hero',
    about: '#about',
    experience: '#experience',
    career: '.job0',
    security: '.job1',
    ivw: '.job2',
    projects: '#projects',
    gallery: '.hero-work',
    mobile: '#flutter',
    awards: '#achievements',
    kings: '.prize-1',
    saveetha: '.prize-2',
    skills: '#skills',
    school: '#education',
    end: '#contact',
  }
  const result = []
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [320, 568],
      [1165, 770],
      [768, 1024],
      [1024, 768],
      [1920, 930],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: width < 800,
        hasTouch: width < 800,
      })
      p.on('pageerror', (err) => console.log('ERROR', err.message.substring(0, 220)))
      p.on('console', (m) => {
        if (m.type() === 'warning' || m.type() === 'error') console.log('WARN', m.text().slice(0, 185))
      })
      p.on('response', (r) => {
        if (r.status() >= 400) console.log('404', r.url())
      })
      await p.goto('http://127.0.0.1:4176/?intro=skip#hero')
      await p.waitForTimeout(710)
      const info = await p.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect()
        return [
          innerWidth,
          document.documentElement.scrollWidth,
          document.body.className,
          rect('h1 span').left,
          rect('h1 span:last-child').right,
          rect('.role').top,
        ]
      })
      console.log(info)
      if (info[0] !== info[1] || info[3] < 0 || info[4] > info[0]) throw Error(JSON.stringify(info))
      result.push(info)
      for (const [id, selector] of Object.entries(targets)) {
        if (![390, 1440].includes(width) && !['hero', 'gallery', 'end'].includes(id)) continue
        await p.evaluate(
          ([s, k]) => {
            const e = document.querySelector(s)
            e.scrollIntoView({
              block: ['kings', 'saveetha', 'gallery'].includes(k) ? 'center' : 'start',
              behavior: 'instant',
            })
          },
          [selector, id],
        )
        await p.waitForTimeout(1100)
        await p.screenshot({
          type: 'jpeg',
          quality: 90,
          path: 'verification/scenery/' + width + '-' + id + '.jpg',
        })
      }
      await p.close()
    }
  } finally {
    fs.writeFileSync('verification/scenery/widths.json', JSON.stringify(result))
    await browser.close()
  }
})()
