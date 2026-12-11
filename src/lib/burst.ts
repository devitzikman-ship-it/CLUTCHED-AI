const COLORS = ['violet', 'cyan', 'pink', 'amber'] as const
const COUNT = 9
const DISTANCE = 46
const LIFETIME_MS = 700

/**
 * Bubble burst on click. Appends short-lived dots to the element, so it works on any
 * button or link without changing its React children. Skipped under reduced motion.
 */
export function burst(el: HTMLElement | null, clientX?: number, clientY?: number): void {
  if (!el || typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const rect = el.getBoundingClientRect()
  const x = clientX !== undefined && clientX > 0 ? clientX - rect.left : rect.width / 2
  const y = clientY !== undefined && clientY > 0 ? clientY - rect.top : rect.height / 2
  const turn = Math.random() * Math.PI

  for (let i = 0; i < COUNT; i++) {
    const angle = turn + (i / COUNT) * Math.PI * 2
    const reach = DISTANCE * (0.7 + Math.random() * 0.6)
    const dot = document.createElement('span')
    dot.className = 'burst-dot'
    dot.setAttribute('aria-hidden', 'true')
    dot.style.left = `${x}px`
    dot.style.top = `${y}px`
    dot.style.background = `var(--brand-${COLORS[i % COLORS.length]})`
    dot.style.setProperty('--dx', `${Math.cos(angle) * reach}px`)
    dot.style.setProperty('--dy', `${Math.sin(angle) * reach}px`)
    el.appendChild(dot)
    window.setTimeout(() => dot.remove(), LIFETIME_MS)
  }
}
