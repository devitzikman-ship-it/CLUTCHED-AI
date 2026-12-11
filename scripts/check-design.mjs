// Makes "match the level of the site" mechanical.
//  1. Writes design/COMPONENTS.md from design/components.json
//  2. Verifies every canonical file and export exists
//  3. Scans src for things that break the system: raw colors, hand-rolled glass, flat greys,
//     em dashes, banned words, `any`, long headlines and long sentences.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const exists = (p) => fs.existsSync(path.join(root, p))

const errors = []
const warns = []

/* ---------- 1. inventory docs ---------- */
const inv = JSON.parse(read('design/components.json'))
const groups = {}
for (const c of inv.components) (groups[c.group] ||= []).push(c)

let md = `# Component inventory

Generated from \`design/components.json\`. Do not edit by hand.

${inv.rule}

Tokens: \`design/tokens.json\`. Web output: \`src/styles/tokens.css\`. Swift output: \`design/DesignTokens.swift\`.

`
for (const [g, list] of Object.entries(groups)) {
  md += `## ${g}\n\n`
  for (const c of list) {
    md += `### ${c.name}\n\n`
    md += `- Web: \`${c.web.file}\` exports \`${c.web.export}\`\n`
    md += `- Swift: ${c.swift ? `\`${c.swift.file}\` as \`${c.swift.symbol}\`` : 'not needed yet'}\n`
    if (c.variants.length) md += `- Variants: ${c.variants.join(', ')}\n`
    if (c.states.length) md += `- States: ${c.states.join(', ')}\n`
    md += `- Spec: ${c.spec}\n- Rule: ${c.rule}\n\n`
  }
}
fs.writeFileSync(path.join(root, 'design/COMPONENTS.md'), md)

/* ---------- 2. canonical files exist ---------- */
for (const c of inv.components) {
  if (!exists(c.web.file)) {
    errors.push(`missing canonical file for ${c.name}: ${c.web.file}`)
  } else {
    const src = read(c.web.file)
    const re = new RegExp(`export\\s+(default\\s+)?(function|const|class)\\s+${c.web.export}\\b|export\\s*\\{[^}]*\\b${c.web.export}\\b`)
    if (!re.test(src)) errors.push(`${c.web.file} does not export ${c.web.export}`)
  }
  if (c.swift) {
    if (!exists(c.swift.file)) errors.push(`missing swift file: ${c.swift.file}`)
    else {
      const sym = c.swift.symbol.split('.').pop()
      if (!read(c.swift.file).includes(sym)) errors.push(`${c.swift.file} does not define ${c.swift.symbol}`)
    }
  }
}

/* ---------- 3. source scan ---------- */
const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : [p.replaceAll('\\', '/')]
  })

const files = walk('src').filter((f) => /\.(tsx?|css)$/.test(f))
const BANNED = /\b(delve|seamless(ly)?|unleash(ed)?|elevate[sd]?|bypass(ing|ed)?|undetectable|anti-?cheat)\b/i
const wc = (s) => s.trim().split(/\s+/).filter(Boolean).length

for (const f of files) {
  const text = read(f)
  const isTokens = f === 'src/styles/tokens.css'
  const isCode = /\.tsx?$/.test(f)
  const lines = text.split('\n')

  lines.forEach((line, i) => {
    const at = `${f}:${i + 1}`
    if (line.includes('design-ok')) return

    if (!isTokens && /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line))
      errors.push(`${at} raw hex color. Use a token.`)
    if (!isTokens && /backdrop-(blur|filter)|backdrop:\s*blur/.test(line)) errors.push(`${at} hand-rolled glass. Use <Glass> or a glass-* utility.`)
    if (/\b(bg|text|border|from|to|via)-(white|black|gray|slate|zinc|neutral|stone)(\/\d+|\b)/.test(line))
      errors.push(`${at} flat grey or raw white/black class. Use a token color.`)
    if (/[—–]/.test(line)) errors.push(`${at} em or en dash.`)
    if (BANNED.test(line)) errors.push(`${at} banned word.`)
    if (isCode && /(:\s*any\b|\bas\s+any\b|<any>|any\[\])/.test(line)) errors.push(`${at} uses any.`)
  })

  if (isCode) {
    // Headlines: plain-text h1/h2 and title props, six words max.
    for (const m of text.matchAll(/<(h1|h2)\b[^>]*>([^<{}\n]+)<\/\1>/g))
      if (wc(m[2]) > 6) errors.push(`${f} headline over 6 words: "${m[2].trim()}"`)
    for (const m of text.matchAll(/\btitle=(?:"([^"]+)"|'([^']+)')/g)) {
      const s = m[1] ?? m[2]
      if (wc(s) > 6) errors.push(`${f} title over 6 words: "${s}"`)
    }
    for (const m of text.matchAll(/\b(headline|title):\s*(?:'([^']+)'|"([^"]+)")/g)) {
      const s = m[2] ?? m[3]
      if (f.includes('/lib/') && /plans|faq|changelog/.test(f) && wc(s) > 8) warns.push(`${f} long title: "${s}"`)
    }
    // Sentences: 14 words max, in JSX text and in content strings.
    const strings = [
      ...[...text.matchAll(/>\s*([A-Z][^<>{}\n]{30,})\s*</g)].map((m) => m[1]),
      ...(f.startsWith('src/lib/') ? [...text.matchAll(/'((?:[^'\\\n]|\\.){30,})'/g)].map((m) => m[1]) : []),
    ]
    for (const s of strings)
      for (const sentence of s.split(/(?<=[.!?])\s+/)) {
        if (wc(sentence) > 14 && /[a-z]/.test(sentence) && !/[=;(){}]/.test(sentence) && !/^import|^export|^const/.test(sentence))
          warns.push(`${f} sentence over 14 words: "${sentence.trim().slice(0, 90)}"`)
      }
  }
}

/* ---------- every token utility in use must exist ---------- */
const defined = new Set([...read('src/styles/tokens.css').matchAll(/@utility\s+([a-z0-9-]+)/g)].map((m) => m[1]))
for (const f of files.filter((p) => /\.tsx?$/.test(p))) {
  const text = read(f)
  for (const m of text.matchAll(/(?<![\w-])((?:t|glass)-[a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-])/g)) {
    const name = m[1]
    if (/^(glass-(fill|border)|glass-fill-strong)/.test(name)) continue
    if (name === 't-' || !defined.has(name)) {
      // Tailwind colors like text-*, not t-*. Only flag names that look like ours.
      errors.push(`${f} uses undefined token utility "${name}"`)
    }
  }
}

/* ---------- report ---------- */
for (const w of warns) console.warn('warn  ' + w)
for (const e of errors) console.error('FAIL  ' + e)
console.log(`\ncheck:design  ${inv.components.length} components, ${files.length} source files, ${errors.length} errors, ${warns.length} warnings`)
console.log('wrote design/COMPONENTS.md')
process.exit(errors.length ? 1 : 0)
