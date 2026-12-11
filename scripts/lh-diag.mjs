// Detailed Lighthouse diagnostics for one route: failing nodes, LCP element, main thread cost.
// Usage: node scripts/lh-diag.mjs /pricing

import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import fs from 'node:fs'

const base = process.env.BASE ?? 'http://localhost:3100'
const route = process.argv[2] ?? '/'
const chromePath = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const chrome = await chromeLauncher.launch({ chromePath, chromeFlags: ['--headless=new', '--no-sandbox'] })
const run = await lighthouse(base + route, {
  port: chrome.port,
  output: 'json',
  logLevel: 'error',
  onlyCategories: ['performance', 'accessibility'],
})
await chrome.kill()
const a = run.lhr.audits
const short = (s) => String(s ?? '').replace(/\s+/g, ' ').slice(0, 170)

console.log(`perf ${Math.round(run.lhr.categories.performance.score * 100)}  a11y ${Math.round(run.lhr.categories.accessibility.score * 100)}`)
for (const id of ['color-contrast', 'label-content-name-mismatch', 'heading-order', 'target-size', 'link-name', 'button-name']) {
  const items = a[id]?.details?.items ?? []
  if (!items.length) continue
  console.log(`\n== ${id}`)
  for (const it of items.slice(0, 12)) {
    const n = it.node ?? {}
    console.log(' -', short(n.snippet), '|', short(n.explanation ?? n.nodeLabel))
  }
}

const lcp = a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node
console.log('\nLCP element:', short(lcp?.snippet))
console.log('LCP', a['largest-contentful-paint'].displayValue, 'FCP', a['first-contentful-paint'].displayValue, 'TBT', a['total-blocking-time'].displayValue, 'SI', a['speed-index'].displayValue)

console.log('\n== main thread work')
for (const it of (a['mainthread-work-breakdown']?.details?.items ?? []).slice(0, 8)) console.log(' ', it.groupLabel, Math.round(it.duration), 'ms')

console.log('\n== bootup (script evaluation)')
for (const it of (a['bootup-time']?.details?.items ?? []).slice(0, 8)) console.log(' ', short(it.url).replace(/^.*\/_next\//, ''), 'total', Math.round(it.total), 'scripting', Math.round(it.scripting), 'parse', Math.round(it.scriptParseCompile))

console.log('\n== unused javascript')
for (const it of (a['unused-javascript']?.details?.items ?? []).slice(0, 6)) console.log(' ', short(it.url).replace(/^.*\/_next\//, ''), Math.round(it.wastedBytes / 1024), 'KB wasted of', Math.round(it.totalBytes / 1024))

console.log('\n== long tasks')
for (const it of (a['long-tasks']?.details?.items ?? []).slice(0, 8)) console.log(' ', short(it.url).replace(/^.*\/_next\//, ''), Math.round(it.duration), 'ms @', Math.round(it.startTime))

console.log('\n== network (largest)')
for (const it of (a['network-requests']?.details?.items ?? []).sort((x, y) => y.transferSize - x.transferSize).slice(0, 8))
  console.log(' ', short(it.url).replace(/^.*localhost:3100/, ''), Math.round(it.transferSize / 1024), 'KB', it.resourceType)

fs.writeFileSync(process.env.TEMP + '/lh-last.json', JSON.stringify(run.lhr))
