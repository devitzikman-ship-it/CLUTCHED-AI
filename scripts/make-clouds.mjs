// Bakes soft 3D cumulus clouds to transparent WebP in public/clouds.
// Heightfield of overlapping hemispheres, warped by noise, lit from the top left,
// with ambient occlusion, a cool shadow ramp, a bright rim and wispy edges.
// Usage: node scripts/make-clouds.mjs [--preview]

import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public/clouds')
fs.mkdirSync(out, { recursive: true })
const preview = process.argv.includes('--preview')

const rng = (seed) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function noise(seed) {
  const r = rng(seed)
  const P = new Float32Array(256 * 256).map(() => r())
  const at = (ix, iy) => P[((iy & 255) << 8) | (ix & 255)]
  const sm = (t) => t * t * (3 - 2 * t)
  const v = (x, y) => {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = sm(x - ix)
    const fy = sm(y - iy)
    const a = at(ix, iy)
    const b = at(ix + 1, iy)
    const c = at(ix, iy + 1)
    const d = at(ix + 1, iy + 1)
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
  }
  return (x, y, oct = 5) => {
    let s = 0
    let amp = 0.5
    let f = 1
    let n = 0
    for (let i = 0; i < oct; i++) {
      s += amp * v(x * f, y * f)
      n += amp
      amp *= 0.5
      f *= 2.03
    }
    return s / n
  }
}

function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(src.length)
  const dst = new Float32Array(src.length)
  const d = 2 * r + 1
  for (let y = 0; y < h; y++) {
    let s = 0
    const row = y * w
    for (let k = -r; k <= r; k++) s += src[row + Math.min(w - 1, Math.max(0, k))]
    for (let x = 0; x < w; x++) {
      tmp[row + x] = s / d
      s += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0
    for (let k = -r; k <= r; k++) s += tmp[Math.min(h - 1, Math.max(0, k)) * w + x]
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = s / d
      s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return dst
}
const gauss = (a, w, h, r) => boxBlur(boxBlur(boxBlur(a, w, h, r), w, h, r), w, h, r)

const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

const SHADOW = [128, 158, 208]
const MID = [208, 224, 248]
const LIGHT = [255, 255, 255]
const RIM = [246, 250, 255]

function buildCloud({ w, h, seed, base, span, count, rMin, rMax, flat = 0.13 }) {
  const rnd = rng(seed)
  const fbm = noise(seed + 7)
  const baseY = h * base
  const x0 = w * span[0]
  const x1 = w * span[1]

  const blobs = []
  for (let i = 0; i < count; i++) {
    const t = (i + 0.1 + rnd() * 0.8) / count
    const profile = Math.pow(Math.sin(Math.PI * t), 0.6)
    const r = rMin + (rMax - rMin) * profile * (0.3 + 0.7 * rnd())
    blobs.push({ x: lerp(x0, x1, t), y: baseY - r * (0.5 + 0.35 * rnd()), r })
  }
  const lobes = []
  for (const b of blobs) {
    const n = 2 + Math.floor(rnd() * 3)
    for (let k = 0; k < n; k++) {
      const a = -Math.PI * (0.1 + 0.8 * rnd())
      const rr = b.r * (0.32 + 0.3 * rnd())
      lobes.push({ x: b.x + Math.cos(a) * b.r * 0.8, y: b.y + Math.sin(a) * b.r * 0.8, r: rr })
    }
  }
  const bumps = []
  for (const b of lobes) {
    if (rnd() < 0.55) {
      const a = -Math.PI * (0.05 + 0.9 * rnd())
      const rr = b.r * (0.35 + 0.25 * rnd())
      bumps.push({ x: b.x + Math.cos(a) * b.r * 0.78, y: b.y + Math.sin(a) * b.r * 0.78, r: rr })
    }
  }
  const all = [...blobs, ...lobes, ...bumps].map((b) => ({ ...b, r2: b.r * b.r }))

  // heightfield
  const H = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wx = x + (fbm(x * 0.005, y * 0.005, 3) - 0.5) * 90
      const wy = y + (fbm(x * 0.005 + 9.1, y * 0.005 + 3.3, 3) - 0.5) * 90
      let s = 0
      for (let i = 0; i < all.length; i++) {
        const b = all[i]
        const dx = wx - b.x
        if (dx > b.r || dx < -b.r) continue
        const dy = wy - b.y
        const d2 = dx * dx + dy * dy
        if (d2 < b.r2) {
          const hh = Math.sqrt(b.r2 - d2)
          const h2 = hh * hh
          const h4 = h2 * h2
          s += h4 * h4 * h4
        }
      }
      let hv = Math.pow(s, 1 / 12)
      hv += (fbm(x * 0.03, y * 0.03, 3) - 0.5) * 5 * clamp(hv / 50)
      const below = clamp(1 - (y - baseY) / (h * flat))
      H[y * w + x] = Math.max(0, hv) * Math.pow(below, 1.5)
    }
  }

  const Hs = gauss(H, w, h, 2)
  const Hb = gauss(H, w, h, 16)
  let maxH = 1
  for (let i = 0; i < H.length; i++) if (H[i] > maxH) maxH = H[i]
  let topY = h
  for (let y = 0; y < h && topY === h; y++) for (let x = 0; x < w; x++) if (H[y * w + x] > 6) { topY = y; break }

  const L = [-0.46, -0.74, 0.5]
  const ln = Math.hypot(...L)
  L[0] /= ln
  L[1] /= ln
  L[2] /= ln

  const alphaRaw = new Float32Array(w * h)
  const rgb = new Float32Array(w * h * 3)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const hv = H[i]
      alphaRaw[i] = smoothstep(1.5, 26, hv)
      const dhx = (Hs[i + 1] - Hs[i - 1]) * 0.5
      const dhy = (Hs[i + w] - Hs[i - w]) * 0.5
      const nl = Math.hypot(dhx, dhy, 1)
      const lam = (-dhx * L[0] - dhy * L[1] + L[2]) / nl
      const hl = clamp(lam * 0.5 + 0.5)
      const occ = clamp((Hb[i] - hv) / 26)
      const vy = clamp((y - topY) / Math.max(1, baseYof(base, h) - topY))
      let l = 0.2 + 0.92 * Math.pow(hl, 1.7)
      l -= 0.5 * occ
      l -= 0.22 * Math.pow(vy, 1.8)
      l = clamp(l)
      let c = l < 0.5 ? mix3(SHADOW, MID, l / 0.5) : mix3(MID, LIGHT, (l - 0.5) / 0.5)
      const edge = 1 - smoothstep(0, 34, hv)
      c = mix3(c, RIM, edge * 0.6)
      rgb[i * 3] = c[0]
      rgb[i * 3 + 1] = c[1]
      rgb[i * 3 + 2] = c[2]
    }
  }

  // wisps: soft translucent halo around the body
  const halo = gauss(alphaRaw, w, h, 12)
  const alpha = gauss(alphaRaw, w, h, 1)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const wisp = halo[i] * clamp(fbm(x * 0.018, y * 0.018, 4) * 1.7 - 0.35) * 0.55
      alpha[i] = clamp(alpha[i] + wisp * (1 - alpha[i]))
    }
  }

  const buf = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i]
    const covered = a > 0.002
    buf[i * 4] = covered ? clamp(rgb[i * 3] || RIM[0], 0, 255) : RIM[0]
    buf[i * 4 + 1] = covered ? clamp(rgb[i * 3 + 1] || RIM[1], 0, 255) : RIM[1]
    buf[i * 4 + 2] = covered ? clamp(rgb[i * 3 + 2] || RIM[2], 0, 255) : RIM[2]
    buf[i * 4 + 3] = Math.round(a * 255)
  }
  return buf
}
const baseYof = (base, h) => h * base

const CLOUDS = [
  { name: 'cloud-a', w: 1400, h: 640, seed: 11, base: 0.86, span: [0.05, 0.95], count: 11, rMin: 80, rMax: 235 },
  { name: 'cloud-b', w: 1200, h: 560, seed: 29, base: 0.86, span: [0.05, 0.95], count: 9, rMin: 64, rMax: 215 },
  { name: 'cloud-c', w: 900, h: 420, seed: 47, base: 0.86, span: [0.06, 0.94], count: 7, rMin: 48, rMax: 165 },
  { name: 'cloud-d', w: 640, h: 300, seed: 61, base: 0.86, span: [0.08, 0.92], count: 5, rMin: 38, rMax: 118 },
  { name: 'cloud-e', w: 1000, h: 460, seed: 83, base: 0.86, span: [0.06, 0.94], count: 8, rMin: 52, rMax: 180 },
]

for (const c of CLOUDS) {
  const t0 = Date.now()
  const raw = buildCloud(c)
  const img = sharp(raw, { raw: { width: c.w, height: c.h, channels: 4 } })
  await img.clone().webp({ quality: 74, alphaQuality: 72, effort: 6 }).toFile(path.join(out, `${c.name}.webp`))
  if (preview) {
    const prev = path.join(root, 'design/reference/.tmp')
    fs.mkdirSync(prev, { recursive: true })
    await sharp({ create: { width: c.w, height: c.h, channels: 3, background: { r: 118, g: 170, b: 238 } } })
      .composite([{ input: await img.clone().png().toBuffer() }])
      .png()
      .toFile(path.join(prev, `${c.name}.png`))
  }
  const size = fs.statSync(path.join(out, `${c.name}.webp`)).size
  console.log(`${c.name}  ${c.w}x${c.h}  ${(size / 1024).toFixed(0)} KB  ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}
