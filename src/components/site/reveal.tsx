'use client'

import { createElement, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  children: ReactNode
  className?: string
  /** Position in a group. Each step adds 60ms. */
  index?: number
  as?: 'div' | 'li' | 'section'
}

/**
 * 12px rise and fade when scrolled into view. Pure IntersectionObserver and CSS, so it adds no
 * animation library to the critical path. Never wrap the h1 or the hero. Those use rise-in.
 */
export function Reveal({ children, className, index = 0, as = 'div' }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.dataset.revealed = 'true'
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.revealed = 'true'
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return createElement(
    as,
    { ref, className: cn('reveal', className), style: { '--reveal-delay': `${index * 60}ms` } as CSSProperties },
    children,
  )
}
