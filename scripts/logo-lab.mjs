// Renders logo candidates on dark, sky and white at several sizes so the best one can be picked by eye.
// Usage: node scripts/logo-lab.mjs <out.png>
import puppeteer from 'puppeteer-core'

const out = process.argv[2] ?? 'logo-lab.png'

const BOLT = 'M40 8 21 35h10.5L26 56l21-29H36.5z'
const RING_C = 'M46.5 18.95A19.5 19.5 0 1 0 46.5 45.05'

const candidates = {
  // A. Rainbow-lit bolt floating on dark glass, with a halo and a thin orbit ring.
  A: (u) => `<svg viewBox="0 0 64 64"><defs>
    <linearGradient id="${u}bg" x1="6" y1="0" x2="58" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#34258F"/><stop offset=".55" stop-color="#150F45"/><stop offset="1" stop-color="#07061C"/></linearGradient>
    <radialGradient id="${u}halo" cx="32" cy="34" r="26" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8B6CFF" stop-opacity=".6"/><stop offset="1" stop-color="#8B6CFF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}bolt" x1="0" y1="8" x2="0" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#8DEBFF"/><stop offset=".65" stop-color="#B196FF"/><stop offset="1" stop-color="#FF8AC6"/></linearGradient>
    <linearGradient id="${u}ring" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#22D3EE"/><stop offset=".5" stop-color="#7C5CFF"/><stop offset="1" stop-color="#F472B6"/></linearGradient>
    <linearGradient id="${u}gloss" x1="0" y1="0" x2="0" y2="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}rim" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
    <filter id="${u}blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.4"/></filter></defs>
    <rect width="64" height="64" rx="14.32" fill="url(#${u}bg)"/><rect width="64" height="64" rx="14.32" fill="url(#${u}halo)"/>
    <circle cx="32" cy="32" r="24" fill="none" stroke="url(#${u}ring)" stroke-width="1.6" stroke-opacity=".75" stroke-dasharray="118 40" transform="rotate(-62 32 32)"/>
    <path d="${BOLT}" fill="url(#${u}bolt)" opacity=".9" filter="url(#${u}blur)"/>
    <path d="${BOLT}" fill="url(#${u}bolt)" stroke="url(#${u}bolt)" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M40 8 21 35" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M0 14.32C0 6.4 6.4 0 14.32 0h35.36C57.6 0 64 6.4 64 14.32V30C46 36 18 36 0 30z" fill="url(#${u}gloss)"/>
    <rect x=".6" y=".6" width="62.8" height="62.8" rx="13.8" fill="none" stroke="url(#${u}rim)" stroke-width="1.2"/></svg>`,

  // B. The current mark: rainbow C with a bolt cut out of it.
  B: (u) => `<svg viewBox="0 0 64 64"><defs>
    <linearGradient id="${u}bg" x1="8" y1="0" x2="56" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4D3999"/><stop offset=".55" stop-color="#1B1440"/><stop offset="1" stop-color="#0C0A1F"/></linearGradient>
    <linearGradient id="${u}ring" x1="14" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7C5CFF"/><stop offset=".38" stop-color="#22D3EE"/><stop offset=".72" stop-color="#F472B6"/><stop offset="1" stop-color="#FBBF24"/></linearGradient>
    <linearGradient id="${u}bolt" x1="0" y1="12" x2="0" y2="52" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#A5EEF8"/></linearGradient>
    <linearGradient id="${u}gloss" x1="0" y1="0" x2="0" y2="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="${u}blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>
    <rect width="64" height="64" rx="14.32" fill="url(#${u}bg)"/>
    <path d="${RING_C}" fill="none" stroke="url(#${u}ring)" stroke-width="10" stroke-linecap="round" opacity=".85" filter="url(#${u}blur)"/>
    <path d="${RING_C}" fill="none" stroke="url(#${u}ring)" stroke-width="8.4" stroke-linecap="round"/>
    <path d="${BOLT}" fill="#130F2E" stroke="#130F2E" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="${BOLT}" fill="url(#${u}bolt)"/>
    <path d="M0 14.32C0 6.4 6.4 0 14.32 0h35.36C57.6 0 64 6.4 64 14.32V30C46 36 18 36 0 30z" fill="url(#${u}gloss)"/></svg>`,

  // C. Bright liquid glass tile, glossy 3D bolt, soft colored light underneath.
  C: (u) => `<svg viewBox="0 0 64 64"><defs>
    <linearGradient id="${u}bg" x1="10" y1="0" x2="54" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8F7BFF"/><stop offset=".45" stop-color="#3F6BFF"/><stop offset="1" stop-color="#19C7E8"/></linearGradient>
    <radialGradient id="${u}spot" cx="22" cy="12" r="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}bolt" x1="20" y1="8" x2="46" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#E4F6FF"/><stop offset="1" stop-color="#B7E7FF"/></linearGradient>
    <linearGradient id="${u}rim" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>
    <filter id="${u}sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="2.4" stdDeviation="2.2" flood-color="#0B1E7A" flood-opacity=".55"/></filter></defs>
    <rect width="64" height="64" rx="14.32" fill="url(#${u}bg)"/><rect width="64" height="64" rx="14.32" fill="url(#${u}spot)"/>
    <path d="${BOLT}" fill="url(#${u}bolt)" stroke="url(#${u}bolt)" stroke-width="2.4" stroke-linejoin="round" filter="url(#${u}sh)"/>
    <path d="M40 9.5 22.6 35" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="1.1" stroke-linecap="round"/>
    <rect x=".6" y=".6" width="62.8" height="62.8" rx="13.8" fill="none" stroke="url(#${u}rim)" stroke-width="1.2"/></svg>`,

  // D. Black glass with a chrome bolt that carries a rainbow edge light. Quietly expensive.
  D: (u) => `<svg viewBox="0 0 64 64"><defs>
    <linearGradient id="${u}bg" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#262634"/><stop offset="1" stop-color="#07070C"/></linearGradient>
    <linearGradient id="${u}edge" x1="14" y1="8" x2="50" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7C5CFF"/><stop offset=".35" stop-color="#22D3EE"/><stop offset=".7" stop-color="#F472B6"/><stop offset="1" stop-color="#FBBF24"/></linearGradient>
    <linearGradient id="${u}chrome" x1="0" y1="8" x2="0" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#BFC6D8"/><stop offset=".55" stop-color="#7C849B"/><stop offset="1" stop-color="#E9ECF5"/></linearGradient>
    <radialGradient id="${u}under" cx="34" cy="52" r="26" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7C5CFF" stop-opacity=".5"/><stop offset="1" stop-color="#7C5CFF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}rim" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>
    <filter id="${u}blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>
    <rect width="64" height="64" rx="14.32" fill="url(#${u}bg)"/><rect width="64" height="64" rx="14.32" fill="url(#${u}under)"/>
    <path d="${BOLT}" fill="url(#${u}edge)" stroke="url(#${u}edge)" stroke-width="5" stroke-linejoin="round" opacity=".9" filter="url(#${u}blur)"/>
    <path d="${BOLT}" fill="url(#${u}edge)" stroke="url(#${u}edge)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="${BOLT}" fill="url(#${u}chrome)" stroke="url(#${u}chrome)" stroke-width="0.6" stroke-linejoin="round"/>
    <rect x=".6" y=".6" width="62.8" height="62.8" rx="13.8" fill="none" stroke="url(#${u}rim)" stroke-width="1.2"/></svg>`,
}

const surfaces = [
  ['dark', '#0B1024'],
  ['sky', '#5B98E6'],
  ['white', '#EEF4FF'],
]

const row = (name, bg, label) => `<div style="background:${bg};padding:22px 26px;display:flex;align-items:center;gap:34px;border-radius:18px">
  <b style="font:700 16px system-ui;color:${bg === '#EEF4FF' ? '#08122B' : '#fff'};width:60px">${label}</b>
  ${Object.entries(candidates)
    .map(
      ([k, fn]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:10px">
      <div style="width:150px;height:150px">${fn(`${k}${name}L`)}</div>
      <div style="display:flex;align-items:center;gap:12px"><div style="width:44px;height:44px">${fn(`${k}${name}M`)}</div><div style="width:20px;height:20px">${fn(`${k}${name}S`)}</div><div style="width:16px;height:16px">${fn(`${k}${name}X`)}</div>
      <span style="font:700 13px system-ui;color:${bg === '#EEF4FF' ? '#08122B' : '#fff'}">${k}</span></div></div>`,
    )
    .join('')}</div>`

const html = `<body style="margin:0;padding:24px;background:#111;display:flex;flex-direction:column;gap:14px;width:1000px">${surfaces.map(([n, bg]) => row(n, bg, n)).join('')}</body>`

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1050, height: 700, deviceScaleFactor: 2 })
await page.setContent(html)
await page.screenshot({ path: out, fullPage: true })
await browser.close()
console.log('saved', out)
