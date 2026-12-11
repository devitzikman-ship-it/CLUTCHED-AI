// Reads design/tokens.json and writes:
//   src/styles/tokens.css       (web)
//   design/DesignTokens.swift   (macOS app)
// Fails if a contrast pair drops below its minimum.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const T = JSON.parse(fs.readFileSync(path.join(root, 'design/tokens.json'), 'utf8'))

/* ---------- helpers ---------- */
const kebab = (s) => s.replace(/([a-z])([A-Z0-9])/g, '$1-$2').toLowerCase()
const round = (n, p = 3) => Number(n.toFixed(p))

function parseHex8(h) {
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(h)
  if (!m) throw new Error(`Bad color ${h}`)
  const n = parseInt(m[1], 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: m[2] ? parseInt(m[2], 16) / 255 : 1 }
}
function css(h) {
  const { r, g, b, a } = parseHex8(h)
  if (a >= 0.999) return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
  return `rgb(${r} ${g} ${b} / ${round(a)})`
}
const swiftHex = (h) => {
  const { r, g, b } = parseHex8(h)
  const a = Math.round(parseHex8(h).a * 255)
  return '0x' + [r, g, b, a].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
}
const lum = ({ r, g, b }) => {
  const f = (v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const px = (n) => `${n}px`
const rem = (n) => `${round(n / 16, 4)}rem`

/* ---------- contrast gate ---------- */
const failures = []
for (const scheme of ['light', 'dark']) {
  for (const { fg, bg, min } of T.contrast.pairs) {
    const r = ratio(parseHex8(T.color[scheme][fg]), parseHex8(T.color[scheme][bg]))
    if (r < min) failures.push(`${scheme}: ${fg} on ${bg} is ${r.toFixed(2)}, needs ${min}`)
  }
}
if (failures.length) {
  console.error('Contrast check failed:\n  ' + failures.join('\n  '))
  process.exit(1)
}

/* ---------- spring to CSS linear() ---------- */
function springLinear({ mass, stiffness, damping }, points = 56) {
  const w0 = Math.sqrt(stiffness / mass)
  const z = damping / (2 * Math.sqrt(stiffness * mass))
  const x = (t) => {
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z)
      return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t))
    }
    return 1 - (1 + w0 * t) * Math.exp(-w0 * t)
  }
  let T = 0
  for (let t = 0; t < 4; t += 0.002) if (Math.abs(x(t) - 1) > 0.012) T = t
  T = Math.max(T, 0.2)
  const vals = []
  for (let i = 0; i <= points; i++) vals.push(round(x((i / points) * T), 3))
  vals[vals.length - 1] = 1
  return { fn: `linear(${vals.join(', ')})`, ms: Math.round(T * 1000) }
}
const springs = Object.fromEntries(Object.entries(T.motion.spring).map(([k, v]) => [k, springLinear(v)]))
const bez = (c) => `cubic-bezier(${c.join(', ')})`

/* ---------- CSS ---------- */
const rampKeys = Object.keys(T.color.light)
const colorVars = (scheme) =>
  rampKeys.map((k) => `  --c-${kebab(k)}: ${css(T.color[scheme][k])};`).join('\n')
const shadowVar = (name, scheme) =>
  `  --shadow-${name}: ${T.shadow[name]
    .map((s) => `0 ${s.y}px ${s.blur}px ${s.spread}px ${css(s[scheme])}`)
    .join(', ')};`
const shadowVars = (scheme) => Object.keys(T.shadow).map((n) => shadowVar(n, scheme)).join('\n')
const schemeBlock = (scheme) => `${colorVars(scheme)}\n${shadowVars(scheme)}`

const R = T.radius.scale
const roleRadius = (name) => {
  const v = R[T.radius.role[name]]
  return v === undefined ? '0px' : `${v}px`
}

const typeUtility = (name, s, prefix) => {
  const face = T.font[s.face]
  const size = s.fluid
    ? `clamp(${rem(s.fluid[0])}, ${s.fluid[1]}vw, ${rem(s.fluid[2])})`
    : rem(s.size)
  const balance = ['display', 'h1', 'h2', 'h3'].includes(name) ? '\n  text-wrap: balance;' : ''
  // h1 stays h1 and bodySm becomes body-sm. Digits are not word breaks for type names.
  const utilityName = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
  return `@utility ${prefix}${utilityName} {
  font-family: var(--font-${s.face});
  font-weight: ${s.weight};
  font-size: ${size};
  line-height: ${s.lh};
  letter-spacing: ${s.track}em;${balance}
}`
}

const glass = (name) => {
  const m = T.material[name]
  const fill = `var(--c-${kebab(m.fill)})`
  const radius = m.radius === 'none' ? '0' : `var(--radius-${kebab(m.radius)})`
  const shadow = m.shadow === 'none' ? 'none' : `var(--shadow-${m.shadow})`
  const border = 'border: 1px solid var(--c-glass-border);'
  const insetHi = 'inset 0 1px 0 var(--c-glass-highlight)'
  const sh = shadow === 'none' ? insetHi : `${insetHi}, ${shadow}`
  return `@utility glass-${name} {
  background: ${fill};
  -webkit-backdrop-filter: blur(${m.blur}px) saturate(1.6);
  backdrop-filter: blur(${m.blur}px) saturate(1.6);
  ${border}
  border-radius: ${radius};
  box-shadow: ${sh};
}`
}

const ringStops = T.brand.ringOrder.map((n) => `var(--brand-${n})`)
const ringGradient = `conic-gradient(from var(--ring-angle), ${[...ringStops, ringStops[0]].join(', ')})`
const d = T.motion.duration
const dist = T.motion.distance

const cssOut = `/* GENERATED by scripts/build-tokens.mjs from design/tokens.json. Do not edit by hand. */

:root,
:root[data-theme='light'] {
  color-scheme: light;
${schemeBlock('light')}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
${schemeBlock('dark').replace(/^/gm, '  ')}
  }
}
:root[data-theme='dark'] {
  color-scheme: dark;
${schemeBlock('dark')}
}

:root {
${Object.entries(T.brand)
  .filter(([k]) => k !== 'ringOrder')
  .map(([k, v]) => `  --brand-${k}: ${v};`)
  .join('\n')}

${Object.entries(R).map(([k, v]) => `  --r-${k}: ${px(v)};`).join('\n')}

  --container: ${px(T.spacing.layout.container)};
  --narrow: ${px(T.spacing.layout.narrow)};
  --gutter: ${px(T.spacing.layout.gutterBase)};
  --nav-h: ${px(T.spacing.layout.navBase)};
  --section-y: ${px(T.spacing.layout.sectionBase)};
  --hit: ${px(T.spacing.layout.minHit)};

  --dur-hover: ${d.hover * 1000}ms;
  --dur-press: ${d.press * 1000}ms;
  --dur-reveal: ${d.reveal * 1000}ms;
  --dur-dialog: ${d.dialog * 1000}ms;
  --dur-stagger: ${d.stagger * 1000}ms;
  --dur-mesh: ${d.mesh}s;
  --dur-ring: ${d.ring}s;
  --dur-cloud: ${d.cloud}s;
  --ease-soft-v: ${bez(T.motion.curve.soft)};
  --ease-pop-v: ${bez(T.motion.curve.pop)};
  --ease-in-out-v: ${bez(T.motion.curve.inOut)};
${Object.entries(springs)
  .map(([k, v]) => `  --spring-${k}: ${v.fn};\n  --spring-${k}-dur: ${v.ms}ms;`)
  .join('\n')}
  --reveal-distance: ${dist.reveal}px;
  --press-scale: ${dist.pressScale};
  --hover-scale: ${dist.hoverScale};
  --pop-scale: ${dist.popScale};
  --hover-lift: -${dist.hoverLift}px;
  --mesh-opacity: ${T.effect.mesh.opacity};
  --mesh-blur: ${T.effect.mesh.blur}px;
  --focus-width: ${T.effect.focus.width}px;
  --focus-offset: ${T.effect.focus.offset}px;
  --burst-distance: ${T.effect.burst.distance}px;
  --burst-size: ${T.effect.burst.size}px;
  --burst-duration: ${T.effect.burst.duration}s;
}

@media (min-width: 48rem) {
  :root {
    --gutter: ${px(T.spacing.layout.gutterMd)};
    --nav-h: ${px(T.spacing.layout.navMd)};
    --section-y: ${px(T.spacing.layout.sectionMd)};
  }
}
@media (min-width: 80rem) {
  :root {
    --gutter: ${px(T.spacing.layout.gutterLg)};
  }
}

@theme {
  --spacing: ${rem(T.spacing.unit)};
  --default-transition-duration: ${d.hover * 1000}ms;
  --default-transition-timing-function: ${bez(T.motion.curve.soft)};
  --ease-soft: ${bez(T.motion.curve.soft)};
  --ease-pop: ${bez(T.motion.curve.pop)};
  --ease-in-out-soft: ${bez(T.motion.curve.inOut)};
}

@theme inline {
  --font-sans: ${T.font.text.css};
  --font-display: ${T.font.display.css};
  --font-text: ${T.font.text.css};

  --color-page: var(--c-page);
  --color-horizon-0: var(--c-horizon-0);
  --color-horizon-1: var(--c-horizon-1);
  --color-horizon-2: var(--c-horizon-2);
  --color-horizon-3: var(--c-horizon-3);
  --color-horizon-4: var(--c-horizon-4);
  --color-ink: var(--c-ink);
  --color-ink-2: var(--c-ink-2);
  --color-ink-3: var(--c-ink-3);
  --color-accent: var(--c-accent);
  --color-on-accent: var(--c-on-accent);
  --color-solid: var(--c-solid);
  --color-on-solid: var(--c-on-solid);
  --color-success: var(--c-success);
  --color-danger: var(--c-danger);
  --color-warn: var(--c-warn);
  --color-divider: var(--c-divider);
  --color-glass-fill: var(--c-glass-fill);
  --color-glass-fill-strong: var(--c-glass-fill-strong);
  --color-glass-border: var(--c-glass-border);
  --color-violet: var(--brand-violet);
  --color-cyan: var(--brand-cyan);
  --color-pink: var(--brand-pink);
  --color-amber: var(--brand-amber);

${Object.keys(T.radius.role)
  .filter((k) => k !== 'iconRatio')
  .map((k) => `  --radius-${kebab(k)}: ${roleRadius(k)};`)
  .join('\n')}
${Object.entries(R).map(([k, v]) => `  --radius-${k}: ${px(v)};`).join('\n')}
}

/* ---------- type ramp (web) ---------- */
${Object.entries(T.typeWeb).map(([k, s]) => typeUtility(k, s, 't-')).join('\n')}

@utility measure {
  max-inline-size: 62ch;
}
@utility hit {
  min-block-size: var(--hit);
  min-inline-size: var(--hit);
}

/* ---------- glass materials (the one implementation) ---------- */
${Object.keys(T.material).filter((k) => k !== 'rules').map(glass).join('\n')}

/* ---------- rainbow ring ---------- */
@property --ring-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
@keyframes ring-spin {
  to {
    --ring-angle: 360deg;
  }
}
@utility rainbow-ring {
  position: relative;
  box-shadow:
    inset 0 1px 0 var(--c-glass-highlight),
    0 0 44px -10px color-mix(in srgb, var(--brand-violet) 45%, transparent),
    0 26px 60px -26px color-mix(in srgb, var(--brand-cyan) 40%, transparent);
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    border-radius: inherit;
    padding: ${T.effect.ring.width}px;
    background: ${ringGradient};
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    mask-composite: exclude;
    animation: ring-spin var(--dur-ring) linear infinite;
    pointer-events: none;
  }
}

/* ---------- motion utilities ---------- */
@utility press {
  transition:
    transform var(--spring-press-dur) var(--spring-press),
    background-color var(--dur-hover) var(--ease-soft-v),
    color var(--dur-hover) var(--ease-soft-v),
    box-shadow var(--dur-hover) var(--ease-soft-v),
    border-color var(--dur-hover) var(--ease-soft-v),
    opacity var(--dur-hover) var(--ease-soft-v);
  &:hover:not(:disabled) {
    transform: scale(var(--hover-scale));
  }
  &:active:not(:disabled) {
    transform: scale(var(--press-scale));
    transition-duration: var(--dur-press), var(--dur-hover), var(--dur-hover), var(--dur-hover), var(--dur-hover), var(--dur-hover);
    transition-timing-function: var(--ease-soft-v);
  }
}
@utility lift {
  transition:
    transform var(--dur-hover) var(--ease-soft-v),
    box-shadow var(--dur-hover) var(--ease-soft-v),
    border-color var(--dur-hover) var(--ease-soft-v);
  &:hover {
    transform: translateY(var(--hover-lift));
  }
}
@utility pop-in {
  animation: pop-in var(--spring-pop-dur) var(--spring-pop) both;
}
@utility rise-in {
  animation: rise-in var(--dur-reveal) var(--ease-soft-v) both;
}
@utility pop-out {
  animation: pop-out 200ms var(--ease-soft-v) both;
}
@utility fade-in {
  animation: fade-in var(--dur-dialog) var(--ease-soft-v) both;
}
@utility fade-out {
  animation: fade-out 200ms var(--ease-soft-v) both;
}
@utility scrim {
  background: color-mix(in srgb, var(--c-ink) 24%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(1.2);
  backdrop-filter: blur(10px) saturate(1.2);
}
@utility skeleton {
  background: linear-gradient(100deg, var(--c-glass-fill) 30%, var(--c-glass-fill-strong) 50%, var(--c-glass-fill) 70%);
  background-size: 200% 100%;
  animation: shimmer 1.6s linear infinite;
  border-radius: var(--radius-field);
}
@keyframes pop-in {
  from {
    opacity: 0;
    transform: scale(var(--pop-scale)) translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes pop-out {
  from {
    opacity: 1;
    transform: none;
  }
  to {
    opacity: 0;
    transform: scale(0.96) translateY(6px);
  }
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes fade-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(var(--reveal-distance));
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes burst-out {
  from {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
  to {
    opacity: 0;
    transform: translate(var(--dx), var(--dy)) scale(0.2);
  }
}
@keyframes mesh-drift {
  from {
    transform: translate3d(-4%, -3%, 0) rotate(0deg) scale(1);
  }
  to {
    transform: translate3d(5%, 4%, 0) rotate(24deg) scale(1.12);
  }
}
@keyframes cloud-drift {
  from {
    transform: translate3d(-2.5%, 0, 0);
  }
  to {
    transform: translate3d(3%, 0, 0);
  }
}
@keyframes bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}
@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`

fs.mkdirSync(path.join(root, 'src/styles'), { recursive: true })
fs.writeFileSync(path.join(root, 'src/styles/tokens.css'), cssOut)

/* ---------- Swift ---------- */
const WEIGHT = { 900: '.black', 800: '.heavy', 700: '.bold', 600: '.semibold', 500: '.medium', 400: '.regular' }
const spacingName = (k) => (k === 'px' ? 'px' : 's' + k.replace('.', '_'))
const swiftNum = (n) => (Number.isInteger(n) ? `${n}` : `${n}`)
const dyn = (k) => `Color(light: ${swiftHex(T.color.light[k])}, dark: ${swiftHex(T.color.dark[k])})`
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const swiftType = (ramp) =>
  Object.entries(ramp)
    .map(([k, s]) => {
      const size = s.fluid ? s.fluid[2] : s.size
      const design = T.font[s.face].swiftDesign === 'rounded' ? '.rounded' : '.default'
      const ls = round(size * (s.lh - 1.19), 1)
      const tr = round(size * s.track, 2)
      return `            static let ${k} = TypeStyle(size: ${swiftNum(size)}, weight: ${WEIGHT[s.weight]}, design: ${design}, tracking: ${tr}, lineSpacing: ${ls})`
    })
    .join('\n')

const surfaceCases = Object.keys(T.material).filter((k) => k !== 'rules')
const swiftSurfaceProp = (prop, fn) =>
  surfaceCases.map((n) => `            case .${n}: return ${fn(T.material[n], n)}`).join('\n')

const shadowSwift = (name) =>
  name === 'none'
    ? '[]'
    : '[' +
      T.shadow[name]
        .map(
          (s) =>
            `Shadow(color: Color(light: ${swiftHex(s.light)}, dark: ${swiftHex(s.dark)}), radius: ${round(s.blur / 2, 1)}, x: 0, y: ${s.y})`,
        )
        .join(', ') +
      ']'

const swiftOut = `// DesignTokens.swift
// GENERATED by scripts/build-tokens.mjs from design/tokens.json. Do not edit by hand.
// Targets macOS 13+. Generated without a Swift toolchain, so compile it before you trust it.
// Pair with DesignComponents.swift, which holds the one canonical implementation of each component.

import SwiftUI
#if canImport(AppKit)
import AppKit
#elseif canImport(UIKit)
import UIKit
#endif

enum Design {}

// MARK: - Color helpers

extension Color {
    /// 0xRRGGBBAA in sRGB.
    init(hex8: UInt32) {
        let r = Double((hex8 >> 24) & 0xFF) / 255
        let g = Double((hex8 >> 16) & 0xFF) / 255
        let b = Double((hex8 >> 8) & 0xFF) / 255
        let a = Double(hex8 & 0xFF) / 255
        self.init(.sRGB, red: r, green: g, blue: b, opacity: a)
    }

    /// Resolves per system appearance, like the web light and dark schemes.
    init(light: UInt32, dark: UInt32) {
        #if canImport(AppKit)
        self.init(nsColor: NSColor(name: nil, dynamicProvider: { appearance in
            let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
            return NSColor(Color(hex8: isDark ? dark : light))
        }))
        #else
        self.init(uiColor: UIColor { traits in
            UIColor(Color(hex8: traits.userInterfaceStyle == .dark ? dark : light))
        })
        #endif
    }
}

// MARK: - Palette

extension Design {
    enum Palette {
${rampKeys.map((k) => `        static let ${k} = ${dyn(k)}`).join('\n')}

        // Brand colors do not change with appearance.
${Object.entries(T.brand)
  .filter(([k]) => k !== 'ringOrder')
  .map(([k, v]) => `        static let ${k} = Color(hex8: ${swiftHex(v)})`)
  .join('\n')}

        /// Stops for the rainbow ring. The first color repeats so the sweep closes.
        static let rainbow: [Color] = [${[...T.brand.ringOrder, T.brand.ringOrder[0]].join(', ')}]

        /// Sky gradient behind hero screens, top to bottom.
        static let horizon: [Color] = [horizon0, horizon1, horizon2, horizon3, horizon4]
    }
}

// MARK: - Spacing (4pt grid)

extension Design {
    enum Spacing {
${Object.entries(T.spacing.scale)
  .map(([k, v]) => `        static let ${spacingName(k)}: CGFloat = ${v}`)
  .join('\n')}
    }

    enum Layout {
        static let container: CGFloat = ${T.spacing.layout.container}
        static let narrow: CGFloat = ${T.spacing.layout.narrow}
        static let gutter: CGFloat = ${T.spacing.layout.gutterMd}
        /// Smallest tappable or clickable target. Applies to every control.
        static let minHit: CGFloat = ${T.spacing.layout.minHit}
    }
}

// MARK: - Corner radii

extension Design {
    enum Radius {
${Object.entries(R).map(([k, v]) => `        static let ${k}: CGFloat = ${v}`).join('\n')}

        // Roles. Use these names in components, not the scale.
${Object.entries(T.radius.role)
  .filter(([k]) => k !== 'iconRatio')
  .map(([k, v]) => `        static let ${k}: CGFloat = ${v}`)
  .join('\n')}

        /// App icon squircle corner as a fraction of its side.
        static let iconRatio: CGFloat = ${T.radius.role.iconRatio}

        static func shape(_ radius: CGFloat) -> RoundedRectangle {
            RoundedRectangle(cornerRadius: radius, style: .continuous)
        }
    }
}

// MARK: - Type ramp

struct TypeStyle {
    let size: CGFloat
    let weight: Font.Weight
    let design: Font.Design
    let tracking: CGFloat
    let lineSpacing: CGFloat

    var font: Font { .system(size: size, weight: weight, design: design) }
}

extension View {
    func textStyle(_ style: TypeStyle) -> some View {
        self
            .font(style.font)
            .tracking(style.tracking)
            .lineSpacing(style.lineSpacing)
    }
}

extension Design {
    enum Typography {
        /// Marketing ramp. Fluid styles use their desktop maximum here.
        enum Web {
${swiftType(T.typeWeb)}
        }

        /// In-app ramp. Headings are SF Pro Rounded, body is SF Pro.
        enum App {
${swiftType(T.typeApp)}
        }
    }
}

// MARK: - Motion

extension Design {
    enum Motion {
        enum Duration {
${Object.entries(d).map(([k, v]) => `            static let ${k}: Double = ${v}`).join('\n')}
        }

        enum Distance {
${Object.entries(dist).map(([k, v]) => `            static let ${k}: CGFloat = ${v}`).join('\n')}
        }

        /// Hover, focus and color changes.
        static let hover = Animation.timingCurve(${T.motion.curve.soft.join(', ')}, duration: Duration.hover)
        /// Scroll reveals and entrances that should not bounce.
        static let reveal = Animation.timingCurve(${T.motion.curve.soft.join(', ')}, duration: Duration.reveal)
        /// Shrink on mouse down.
        static let pressDown = Animation.timingCurve(${T.motion.curve.soft.join(', ')}, duration: Duration.press)
        /// Release after a press. Overshoots slightly.
        static let press = Animation.interpolatingSpring(mass: ${T.motion.spring.press.mass}, stiffness: ${T.motion.spring.press.stiffness}, damping: ${T.motion.spring.press.damping})
        /// Anything that appears on click: sheets, popovers, toasts.
        static let pop = Animation.interpolatingSpring(mass: ${T.motion.spring.pop.mass}, stiffness: ${T.motion.spring.pop.stiffness}, damping: ${T.motion.spring.pop.damping})
        /// Gentle settle for layout changes.
        static let settle = Animation.interpolatingSpring(mass: ${T.motion.spring.settle.mass}, stiffness: ${T.motion.spring.settle.stiffness}, damping: ${T.motion.spring.settle.damping})

        static func stagger(_ index: Int) -> Double { Double(index) * Duration.stagger }

        static let rules: [String] = [
${T.motion.rules.map((r) => `            "${r}"`).join(',\n')}
        ]
    }
}

// MARK: - Materials

struct Shadow {
    let color: Color
    let radius: CGFloat
    let x: CGFloat
    let y: CGFloat
}

extension Design {
    /// Every surface in the app is one of these. Do not use a raw Material or a flat fill.
    enum Surface: CaseIterable {
${surfaceCases.map((n) => `        case ${n}`).join('\n')}

        var material: Material {
            switch self {
${swiftSurfaceProp('material', (m) => '.' + m.swift)}
            }
        }

        /// Tint laid over the material so light mode reads as milky glass.
        var fill: Color {
            switch self {
${swiftSurfaceProp('fill', (m) => 'Palette.' + m.fill)}
            }
        }

        var radius: CGFloat {
            switch self {
${swiftSurfaceProp('radius', (m) => (m.radius === 'none' ? '0' : 'Radius.' + m.radius))}
            }
        }

        var shadows: [Shadow] {
            switch self {
${swiftSurfaceProp('shadows', (m) => shadowSwift(m.shadow))}
            }
        }

        /// Web blur radius in points. SwiftUI materials pick their own blur. Kept for parity checks.
        var webBlur: CGFloat {
            switch self {
${swiftSurfaceProp('blur', (m) => m.blur)}
            }
        }

        var usage: String {
            switch self {
${swiftSurfaceProp('usage', (m) => JSON.stringify(m.use))}
            }
        }
    }

    enum MaterialRules {
        static let all: [String] = [
${T.material.rules.map((r) => `            "${r}"`).join(',\n')}
        ]
    }

    enum Effect {
        static let meshOpacity: Double = ${T.effect.mesh.opacity}
        static let meshBlur: CGFloat = ${T.effect.mesh.blur}
        static let ringWidth: CGFloat = ${T.effect.ring.width}
        static let ringSeconds: Double = ${d.ring}
        static let focusWidth: CGFloat = ${T.effect.focus.width}
        static let focusOffset: CGFloat = ${T.effect.focus.offset}
        static let burstCount: Int = ${T.effect.burst.count}
        static let burstDistance: CGFloat = ${T.effect.burst.distance}
        static let burstSize: CGFloat = ${T.effect.burst.size}
        static let burstSeconds: Double = ${T.effect.burst.duration}
    }
}
`
fs.writeFileSync(path.join(root, 'design/DesignTokens.swift'), swiftOut)

console.log('tokens: wrote src/styles/tokens.css and design/DesignTokens.swift')
console.log(
  'springs:',
  Object.entries(springs)
    .map(([k, v]) => `${k}=${v.ms}ms`)
    .join(' '),
)
