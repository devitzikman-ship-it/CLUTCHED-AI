// Screenshot after scrolling a section into view. Usage:
//   node scripts/shot-scroll.mjs <url> <out.png> <css selector> [scheme] [w] [h] [offset]
import puppeteer from 'puppeteer-core'

const [url, out, selector, scheme = 'light', w = '1440', h = '900', offset = '-40'] = process.argv.slice(2)
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
await page.setViewport({ width: Number(w), height: Number(h), deviceScaleFactor: 1.5 })
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }])
await page.goto(url, { waitUntil: 'load', timeout: 90000 })
await page.evaluate(() => document.fonts.ready)
await page
  .waitForFunction(() => {
    const el = document.querySelector('#main h1')
    return Boolean(el) && Object.keys(el).some((k) => k.startsWith('__react'))
  }, { timeout: 30000 })
  .catch(() => undefined)
await new Promise((r) => setTimeout(r, 1200))
await page.evaluate(
  (sel, off) => {
    const el = document.querySelector(sel)
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + Number(off))
  },
  selector,
  offset,
)
await new Promise((r) => setTimeout(r, 2500))
await page.screenshot({ path: out })
await browser.close()
console.log('saved', out)
