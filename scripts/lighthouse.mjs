// Runs Lighthouse (mobile, simulated Slow 4G) against the main routes and prints the scores.
// Usage: node scripts/lighthouse.mjs [baseUrl] [--desktop]
// Writes design/reference/lighthouse.json.

import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const base = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:3100'
const desktop = process.argv.includes('--desktop')
const routes = ['/', '/pricing', '/download', '/changelog', '/docs/install', '/account']

const chromePath =
  process.env.CHROME_PATH ??
  ['C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p))

const chrome = await chromeLauncher.launch({ chromePath, chromeFlags: ['--headless=new', '--no-sandbox'] })
const results = []

for (const route of routes) {
  const run = await lighthouse(
    base + route,
    { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] },
    desktop ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { disabled: true }, throttlingMethod: 'simulate' } } : undefined,
  )
  const lhr = run?.lhr
  if (!lhr) continue
  const score = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100)
  const audit = (id) => lhr.audits[id]?.displayValue ?? ''
  const failed = Object.values(lhr.audits)
    .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual')
    .filter((a) => lhr.categories.accessibility?.auditRefs.some((r) => r.id === a.id) || lhr.categories['best-practices']?.auditRefs.some((r) => r.id === a.id) || lhr.categories.seo?.auditRefs.some((r) => r.id === a.id))
    .map((a) => `${a.id}: ${a.title}`)
  const row = {
    route,
    performance: score('performance'),
    accessibility: score('accessibility'),
    bestPractices: score('best-practices'),
    seo: score('seo'),
    lcp: audit('largest-contentful-paint'),
    cls: audit('cumulative-layout-shift'),
    tbt: audit('total-blocking-time'),
    fcp: audit('first-contentful-paint'),
    failed,
  }
  results.push(row)
  console.log(
    `${route.padEnd(15)} perf ${row.performance}  a11y ${row.accessibility}  bp ${row.bestPractices}  seo ${row.seo}  LCP ${row.lcp}  CLS ${row.cls}  TBT ${row.tbt}`,
  )
  for (const f of failed) console.log(`    - ${f}`)
}

await chrome.kill()
fs.writeFileSync(
  path.join(root, 'design/reference/lighthouse.json'),
  JSON.stringify({ when: new Date().toISOString(), formFactor: desktop ? 'desktop' : 'mobile', results }, null, 2),
)
