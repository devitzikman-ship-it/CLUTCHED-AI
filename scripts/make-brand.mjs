// Builds every logo asset from design/brand/logo-source.webp.
//   1. Cuts the background out with an edge-aware flood fill (keeps the glass highlights, drops the floor shadow)
//   2. Writes a 4096 x 4096 transparent master
//   3. Writes web sizes, favicons, an app icon plate, a desktop icon and a social card
// Usage: node scripts/make-brand.mjs

import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const at = (...p) => path.join(root, ...p)
const MASTER = 4096

for (const dir of ['design/brand', 'public/brand', 'desktop/build']) fs.mkdirSync(at(dir), { recursive: true })

/* ---------------------------------- 1. cutout ---------------------------------- */
const { data: src, info } = await sharp(at('design/brand/logo-source.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const W = info.width
const H = info.height
const N = W * H

// Background colour from the border, so a slight tint in the render does not matter.
const sample = []
for (let x = 0; x < W; x += 7) for (const y of [2, H - 3]) sample.push(src.subarray((y * W + x) * 4, (y * W + x) * 4 + 3))
for (let y = 0; y < H; y += 7) for (const x of [2, W - 3]) sample.push(src.subarray((y * W + x) * 4, (y * W + x) * 4 + 3))
const median = (c) => [...sample.map((s) => s[c])].sort((a, b) => a - b)[sample.length >> 1]
const BG = [median(0), median(1), median(2)]
const T = 16
const near = (p) => {
  const i = p * 4
  return Math.max(Math.abs(src[i] - BG[0]), Math.abs(src[i + 1] - BG[1]), Math.abs(src[i + 2] - BG[2])) <= T
}

// Flood fill the background inward from every border pixel.
const bg = new Uint8Array(N)
const stack = new Int32Array(N)
let sp = 0
const push = (p) => {
  if (!bg[p] && near(p)) {
    bg[p] = 1
    stack[sp++] = p
  }
}
for (let x = 0; x < W; x++) {
  push(x)
  push((H - 1) * W + x)
}
for (let y = 0; y < H; y++) {
  push(y * W)
  push(y * W + W - 1)
}
while (sp) {
  const p = stack[--sp]
  const x = p % W
  if (x > 0) push(p - 1)
  if (x < W - 1) push(p + 1)
  if (p >= W) push(p - W)
  if (p < N - W) push(p + W)
}

// Everything not background splits into the bubble and the floor shadow. Keep the largest piece.
const label = new Int32Array(N)
const sizes = [0]
let id = 0
for (let s = 0; s < N; s++) {
  if (bg[s] || label[s]) continue
  id++
  let count = 0
  sp = 0
  stack[sp++] = s
  label[s] = id
  while (sp) {
    const p = stack[--sp]
    count++
    const x = p % W
    const nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p >= W ? p - W : -1, p < N - W ? p + W : -1]
    for (const q of nb) if (q >= 0 && !bg[q] && !label[q]) (label[q] = id), (stack[sp++] = q)
  }
  sizes[id] = count
}
const keep = sizes.indexOf(Math.max(...sizes.slice(1)))
const mask = new Uint8Array(N)
for (let p = 0; p < N; p++) mask[p] = label[p] === keep ? 255 : 0

// Choke one pixel so no white fringe survives, then feather the edge.
const choked = new Uint8Array(N)
for (let y = 1; y < H - 1; y++)
  for (let x = 1; x < W - 1; x++) {
    const p = y * W + x
    choked[p] = mask[p] && mask[p - 1] && mask[p + 1] && mask[p - W] && mask[p + W] ? 255 : 0
  }
const blurred = await sharp(Buffer.from(choked), { raw: { width: W, height: H, channels: 1 } }).blur(0.9).raw().toBuffer({ resolveWithObject: true })
// sharp may hand back more than one channel. Read exactly one value per pixel.
const alpha = new Uint8Array(N)
for (let p = 0; p < N; p++) alpha[p] = blurred.data[p * blurred.info.channels]

const rgba = Buffer.alloc(N * 4)
for (let p = 0; p < N; p++) {
  rgba[p * 4] = src[p * 4]
  rgba[p * 4 + 1] = src[p * 4 + 1]
  rgba[p * 4 + 2] = src[p * 4 + 2]
  rgba[p * 4 + 3] = alpha[p]
}

// Tight box around the bubble, then a square canvas with even breathing room.
let x0 = W, y0 = H, x1 = 0, y1 = 0
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (alpha[y * W + x] > 8) {
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
const bw = x1 - x0 + 1
const bh = y1 - y0 + 1
const side = Math.round(Math.max(bw, bh) / 0.86)
const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  .extract({ left: x0, top: y0, width: bw, height: bh })
  .extend({
    top: Math.floor((side - bh) / 2),
    bottom: Math.ceil((side - bh) / 2),
    left: Math.floor((side - bw) / 2),
    right: Math.ceil((side - bw) / 2),
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer()

/* ---------------------------------- 2. 4K master ---------------------------------- */
const big = await sharp(cut).resize(MASTER, MASTER, { kernel: 'lanczos3' }).sharpen({ sigma: 1.1, m1: 0.7, m2: 1.6 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const px = big.data
// Upscaling softens the edge. Pull the alpha back to a crisp, smooth boundary.
const smooth = (a) => {
  const t = Math.min(1, Math.max(0, (a / 255 - 0.2) / 0.6))
  return Math.round(t * t * (3 - 2 * t) * 255)
}
// Blur the alpha first so the 3x upscale loses its stair-steps, then sharpen it back into a clean curve.
const M2 = MASTER * MASTER
const aIn = Buffer.alloc(M2)
for (let i = 0; i < M2; i++) aIn[i] = px[i * 4 + 3]
const aBlur = await sharp(aIn, { raw: { width: MASTER, height: MASTER, channels: 1 } }).blur(2.6).raw().toBuffer({ resolveWithObject: true })
for (let i = 0; i < M2; i++) px[i * 4 + 3] = smooth(aBlur.data[i * aBlur.info.channels])
const master = sharp(px, { raw: { width: MASTER, height: MASTER, channels: 4 } })
await master.clone().png({ compressionLevel: 9 }).toFile(at('design/brand/clutched-logo-4096.png'))
const masterPng = await master.clone().png().toBuffer()

/* ---------------------------------- 3. web sizes ---------------------------------- */
const size = (n) => sharp(masterPng).resize(n, n, { kernel: 'lanczos3' })
await size(1024).webp({ quality: 92, alphaQuality: 95, effort: 6 }).toFile(at('public/brand/logo-1024.webp'))
await size(768).webp({ quality: 92, alphaQuality: 95, effort: 6 }).toFile(at('public/brand/logo-768.webp'))
await size(256).webp({ quality: 92, alphaQuality: 95, effort: 6 }).toFile(at('public/brand/logo-256.webp'))
await size(128).png().toFile(at('public/brand/logo-128.png')) // email clients want PNG
await size(192).png().toFile(at('public/brand/icon-192.png'))
await size(512).png().toFile(at('public/brand/icon-512.png'))

/* ---------------------------------- favicons ---------------------------------- */
// Tab icons are tiny, so let the bubble fill the square.
const fillBox = async (n, fill = 0.94) => {
  const inner = Math.round(n * fill)
  const bubble = await sharp(masterPng).resize(inner, inner, { kernel: 'lanczos3' }).png().toBuffer()
  return sharp({ create: { width: n, height: n, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: bubble, gravity: 'centre' }])
    .png()
    .toBuffer()
}
fs.writeFileSync(at('src/app/icon.png'), await fillBox(256, 1))
const png32 = await fillBox(32, 1)
const png48 = await fillBox(48, 1)
// A .ico that wraps PNG frames. Every current browser reads it.
const ico = (frames) => {
  const head = Buffer.alloc(6 + frames.length * 16)
  head.writeUInt16LE(0, 0)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(frames.length, 4)
  let offset = head.length
  frames.forEach(({ n, data }, i) => {
    const o = 6 + i * 16
    head[o] = n
    head[o + 1] = n
    head.writeUInt16LE(1, o + 4)
    head.writeUInt16LE(32, o + 6)
    head.writeUInt32LE(data.length, o + 8)
    head.writeUInt32LE(offset, o + 12)
    offset += data.length
  })
  return Buffer.concat([head, ...frames.map((f) => f.data)])
}
fs.writeFileSync(at('src/app/favicon.ico'), ico([{ n: 32, data: png32 }, { n: 48, data: png48 }]))

/* ---------------------------------- app icon plates ---------------------------------- */
const onPlate = async (n, plateSvg, scale) => {
  const inner = Math.round(n * scale)
  const logo = await sharp(masterPng).resize(inner, inner, { kernel: 'lanczos3' }).png().toBuffer()
  return sharp(Buffer.from(plateSvg(n)))
    .composite([{ input: logo, gravity: 'centre' }])
    .png()
    .toBuffer()
}
// iOS and Android want a full-bleed square with no transparency.
const lightPlate = (n) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F2FF"/><stop offset="1" stop-color="#CFE0FB"/></linearGradient></defs><rect width="${n}" height="${n}" fill="url(#g)"/></svg>`
fs.writeFileSync(at('src/app/apple-icon.png'), await onPlate(180, lightPlate, 0.74))

// Desktop: a dark glass squircle, the way a Mac or Windows app icon sits in a dock.
const darkPlate = (n) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><defs>
  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262050"/><stop offset="1" stop-color="#08071A"/></linearGradient>
  <radialGradient id="r" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#7C5CFF" stop-opacity=".5"/><stop offset="1" stop-color="#7C5CFF" stop-opacity="0"/></radialGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient></defs>
  <rect width="${n}" height="${n}" rx="${n * 0.2237}" fill="url(#g)"/><rect width="${n}" height="${n}" rx="${n * 0.2237}" fill="url(#r)"/>
  <rect x="2" y="2" width="${n - 4}" height="${n - 4}" rx="${n * 0.2237 - 2}" fill="none" stroke="url(#rim)" stroke-width="3"/></svg>`
fs.writeFileSync(at('desktop/build/icon.png'), await onPlate(1024, darkPlate, 0.72))

/* ---------------------------------- social card ---------------------------------- */
const og = (w, h) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
  <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B98E6"/><stop offset=".55" stop-color="#9AC5F5"/><stop offset="1" stop-color="#E3F0FD"/></linearGradient>
  <radialGradient id="a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7C5CFF" stop-opacity=".45"/><stop offset="1" stop-color="#7C5CFF" stop-opacity="0"/></radialGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#s)"/><ellipse cx="${w / 2}" cy="${h * 0.58}" rx="${w * 0.3}" ry="${h * 0.42}" fill="url(#a)"/></svg>`
const ogLogo = await sharp(masterPng).resize(470, 470, { kernel: 'lanczos3' }).png().toBuffer()
const card = await sharp(Buffer.from(og(1200, 630))).composite([{ input: ogLogo, gravity: 'centre' }]).png().toBuffer()
fs.writeFileSync(at('src/app/opengraph-image.png'), card)
fs.writeFileSync(at('src/app/twitter-image.png'), card)

console.log('background', BG, 'kept component', sizes[keep], 'px of', N)
console.log('bubble box', bw, 'x', bh, '-> square', side)
for (const f of ['design/brand/clutched-logo-4096.png', 'public/brand/logo-1024.webp', 'public/brand/logo-768.webp', 'public/brand/logo-256.webp', 'src/app/icon.png', 'src/app/favicon.ico', 'src/app/apple-icon.png', 'desktop/build/icon.png', 'src/app/opengraph-image.png'])
  console.log(' ', f.padEnd(40), (fs.statSync(at(f)).size / 1024).toFixed(0).padStart(6), 'KB')
