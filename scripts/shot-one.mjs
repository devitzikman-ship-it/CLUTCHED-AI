// One quick screenshot. Usage: node scripts/shot-one.mjs <url> <out.png> [w] [h] [scheme] [x,y,w,h clip]
import puppeteer from 'puppeteer-core'

const [url, out, w = '1440', h = '900', scheme = 'light', clip] = process.argv.slice(2)
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
await page.setViewport({ width: Number(w), height: Number(h), deviceScaleFactor: 2 })
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }])
await page.goto(url, { waitUntil: 'load', timeout: 90000 })
await page.evaluate(() => document.fonts.ready)
await new Promise((r) => setTimeout(r, 2500))
const opts = { path: out }
if (clip) {
  const [x, y, cw, ch] = clip.split(',').map(Number)
  opts.clip = { x, y, width: cw, height: ch }
}
await page.screenshot(opts)
await browser.close()
console.log('saved', out)
