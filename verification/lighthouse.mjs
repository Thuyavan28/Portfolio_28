import lighthouse from 'lighthouse'
import { launch } from 'chrome-launcher'
import { preview } from 'vite'
import fs from 'node:fs'
const s = await preview({ preview: { host: '127.0.0.1', port: 4220 } })
const chrome = await launch({ chromeFlags: ['--headless', '--enable-unsafe-swiftshader'] })
try {
  const { lhr } = await lighthouse(s.resolvedUrls.local[0], {
    port: chrome.port,
    onlyCategories: ['performance', 'accessibility', 'seo'],
    logLevel: 'error',
  })
  fs.writeFileSync('verification/scenery/lh.json', JSON.stringify(lhr))
  for (const [key, val] of Object.entries(lhr.categories)) console.log(key, val.score)
  for (const [key, val] of Object.entries(lhr.audits))
    if (val.score !== null && val.score < 0.9) console.log(key, val.displayValue || '')
} finally {
  await chrome.kill()
  s.httpServer.close()
}
