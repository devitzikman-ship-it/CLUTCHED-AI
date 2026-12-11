// Captures the reference screenshots in design/reference.
// Usage: node scripts/screenshots.mjs [baseUrl] [--only=home,pricing]
// Needs Chrome. Set CHROME_PATH if it is not in the usual place.

import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'design/reference')
fs.mkdirSync(out, { recursive: true })

const base = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:3100'
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',')

const chrome =
  process.env.CHROME_PATH ??
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) =>
    fs.existsSync(p),
  )
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.')

const D = { w: 1440, h: 900 }
const T = { w: 768, h: 1024 }
const M = { w: 375, h: 812 }

const session = { id: 'mock_15551234567', phone: '+15551234567' }
const day = 86_400_000
const license = () => ({
  key: 'MNTH-DEMO-0000-0001',
  planId: 'month',
  activatedAt: new Date(Date.now() - 3 * day).toISOString(),
  expiresAt: new Date(Date.now() + 27 * day + 5 * 3_600_000).toISOString(),
})
const devices = () => [
  { id: 'dev_this', name: 'This Mac', kind: 'laptop', lastSeen: new Date().toISOString(), current: true },
  { id: 'dev_imac', name: 'Studio iMac', kind: 'desktop', lastSeen: new Date(Date.now() - 2 * day).toISOString(), current: false },
]

/** name, route, viewport, scheme, full page, optional prepare(page) */
const SHOTS = [
  { name: 'home', path: '/', vp: D, full: false },
  { name: 'home', path: '/', vp: D, full: true },
  { name: 'home', path: '/', vp: T, full: false },
  { name: 'home', path: '/', vp: M, full: false },
  { name: 'home', path: '/', vp: M, full: true },
  { name: 'home', path: '/', vp: D, full: false, scheme: 'dark' },
  { name: 'home-dark', path: '/', vp: D, full: true, scheme: 'dark' },
  { name: 'pricing', path: '/pricing', vp: D, full: true },
  { name: 'pricing', path: '/pricing', vp: M, full: true },
  { name: 'download', path: '/download', vp: D, full: true, ua: 'mac' },
  { name: 'download-other-os', path: '/download', vp: D, full: false },
  { name: 'download-error', path: '/download?status=unavailable', vp: D, full: false, ua: 'mac' },
  { name: 'changelog', path: '/changelog', vp: D, full: true },
  { name: 'docs-install', path: '/docs/install', vp: D, full: true },
  { name: 'account-signed-out', path: '/account', vp: D, full: false },
  {
    name: 'account-active',
    path: '/account',
    vp: D,
    full: true,
    seed: true,
  },
  {
    name: 'account-empty',
    path: '/account',
    vp: D,
    full: true,
    seed: 'session-only',
  },
  {
    name: 'auth-phone',
    path: '/',
    vp: D,
    full: false,
    prepare: async (page) => {
      await openLogin(page)
      await new Promise((r) => setTimeout(r, 900))
    },
  },
  {
    name: 'auth-otp',
    path: '/',
    vp: D,
    full: false,
    prepare: async (page) => {
      await openLogin(page)
      await page.waitForSelector('input[name=phone]', { timeout: 10000 })
      await new Promise((r) => setTimeout(r, 500))
      await page.type('input[name=phone]', '5551234567')
      await page.click('form button[type=submit]')
      await new Promise((r) => setTimeout(r, 1600))
      await page.keyboard.type('123')
      await new Promise((r) => setTimeout(r, 300))
    },
  },
  { name: '404', path: '/nope', vp: D, full: false },
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function openLogin(page) {
  await page.waitForFunction(
    () => [...document.querySelectorAll('header button')].some((b) => b.textContent?.trim() === 'Log in' && !b.disabled),
    { timeout: 15000 },
  )
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('header button')].find((b) => b.textContent?.trim() === 'Log in')
    btn?.click()
  })
}

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] })
let count = 0
for (const s of SHOTS) {
  if (only && !only.includes(s.name)) continue
  const scheme = s.scheme ?? 'light'
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  const errors = []
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.setViewport({ width: s.vp.w, height: s.vp.h, deviceScaleFactor: 1 })
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }])
  if (s.ua === 'mac')
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    )

  if (s.seed) {
    await page.evaluateOnNewDocument(
      (sess, lic, dev, all) => {
        localStorage.setItem('clutched.session.v1', JSON.stringify(sess))
        if (all) {
          localStorage.setItem('clutched.license.v1', JSON.stringify(lic))
          localStorage.setItem('clutched.devices.v1', JSON.stringify(dev))
        }
      },
      session,
      license(),
      devices(),
      s.seed === true,
    )
  }

  await page.goto(base + s.path, { waitUntil: 'load', timeout: 90000 })
  await page.evaluate(() => document.fonts.ready)
  // Scroll reveals start hidden, so wait until React has hydrated before scrolling.
  await page
    .waitForFunction(() => {
      const el = document.querySelector('#main h1, #main h2')
      return Boolean(el) && Object.keys(el).some((k) => k.startsWith('__react'))
    }, { timeout: 30000 })
    .catch(() => undefined)
  await sleep(1600)

  if (s.full) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < height; y += s.vp.h * 0.6) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await sleep(180)
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    await sleep(700)
  }
  if (s.prepare) await s.prepare(page)

  const file = `${s.name}-${s.vp.w}x${s.vp.h}${s.full ? '-full' : ''}${scheme === 'dark' && !s.name.includes('dark') ? '-dark' : ''}.png`
  await page.screenshot({ path: path.join(out, file), fullPage: Boolean(s.full) })
  console.log(`${file}${errors.length ? `  CONSOLE ERRORS: ${errors.join(' | ')}` : ''}`)
  count++
  await page.close()
  await context.close()
}
await browser.close()
console.log(`\n${count} screenshots in design/reference`)
