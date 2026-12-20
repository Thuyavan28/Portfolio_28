const { chromium } = require('playwright-core')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const titles = {
  about: ['#about h2', 'type-arrive'],
  city: ['.experience-head h2', 'fill-type'],
  projects: ['.gallery-head h2', 'clear-print'],
  apps: ['.flutter-head h3', 'type-arrive'],
  recognition: ['.hall-head h2', 'fan-prints'],
  skills: ['.section-head h2', 'fill-type'],
  education: ['#education h2', 'clear-print'],
  contact: ['#contact h2', 'draw-ink'],
}
const path = 'verification/headings/'
const report = { widths: [], captures: [], errors: [] }
fs.mkdirSync(path, { recursive: true })
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: width < 500,
        hasTouch: width < 500,
      })
      page.on('pageerror', (e) => report.errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) report.errors.push(r.url())
      })
      await page.goto('http://127.0.0.1:4176/?intro=skip&view=type#hero')
      await page.waitForSelector('#about h2.queued')
      await page.evaluate(() => document.fonts.ready)
      const jump = async (selector) => {
        await page
          .locator(selector)
          .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
        await page.waitForSelector(selector + '.entered')
      }
      // Hold the title animations to review exact intermediate frames and final ink.
      const hold = await page.addStyleTag({
        content:
          'main :is(h2,.flutter-head h3) *, main h2 ::before {animation-play-state:paused!important}',
      })
      for (const [name, [selector, expected]] of Object.entries(titles)) {
        await jump(selector)
        const el = page.locator(selector)
        const state = await el.evaluate(async (el) => {
          await Promise.all([...el.querySelectorAll('img')].map((i) => i.decode()))
          const { top, bottom } = el.getBoundingClientRect()
          const y = Math.max(0, Math.floor(top) - 55)
          const animations = el.getAnimations({ subtree: true })
          return {
            names: animations.map((a) => a.animationName),
            clip: {
              x: 0,
              y,
              width: innerWidth,
              height: Math.min(innerHeight, Math.ceil(bottom) + 60) - y,
            },
          }
        })
        console.log(width, name, state.names.join(','))
        assert.ok(state.names.includes(expected), name)
        for (const [frame, time] of [
          ['enter', name === 'contact' ? 710 : 365],
          ['final', 1700],
        ]) {
          await el.evaluate((el, time) => {
            for (const a of el.getAnimations({ subtree: true })) a.currentTime = time
          }, time)
          await page.screenshot({
            path: path + width + '-' + name + '-' + frame + '.jpg',
            clip: state.clip,
            quality: 92,
          })
        }
        report.captures.push({ width, name, ...state })
      }
      await hold.evaluate((el) => el.remove())
      // Go back up and verify that each entrance rearms once per visit.
      await page.evaluate(() => {
        window.replays = []
        document.addEventListener('animationstart', (e) => {
          if (e.animationName === 'type-arrive') window.replays.push(e.target.closest('h2,h3'))
        })
      })
      for (const [selector] of Object.values(titles).reverse().slice(1)) {
        await jump(selector)
        await page.waitForFunction((s) => window.replays.includes(document.querySelector(s)), selector)
      }
      await jump('#contact h2')
      await page.waitForFunction(() => window.replays.includes(document.querySelector('#contact h2')))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForSelector('body.still')
      const quiet = await page.evaluate(() =>
        [...document.querySelectorAll('main h2,.flutter-head h3')].every(
          (el) => getComputedStyle(el).opacity === '1' && !el.getAnimations({ subtree: true }).length,
        ),
      )
      assert.ok(quiet)
      for (const w of width === 1440 ? [1920, 1440, 1024, 768] : [740, 560, 390, 375, 360, 320]) {
        await page.setViewportSize({ width: w, height })
        const issues = await page.evaluate(() => {
          const issues = []
          if (document.documentElement.scrollWidth > innerWidth) issues.push('document overflow')
          for (const line of document.querySelectorAll('main .mask')) {
            if (line.offsetHeight > parseFloat(getComputedStyle(line).lineHeight) * 1.55)
              issues.push(['wrapped', line.textContent])
          }
          for (const el of document.querySelectorAll('main h2,.flutter-head h3')) {
            for (const part of el.querySelectorAll('.mask,.reveal-word,img,.signature svg')) {
              const box = part.getBoundingClientRect()
              if (box.left < 0 || box.right > innerWidth) issues.push([el.innerText, box.x, box.width])
            }
          }
          return issues
        })
        report.widths.push({ w, issues })
        assert.deepEqual(issues, [], w + 'px')
      }
      await page.close()
      console.log(width, 'replays, reduced motion and widths passed')
    }
    assert.deepEqual(report.errors, [])
    report.passed = true
  } finally {
    fs.writeFileSync(path + 'checks.json', JSON.stringify(report, null, 2))
    await browser.close()
  }
})()
