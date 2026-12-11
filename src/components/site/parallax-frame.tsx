'use client'

import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'

const ParallaxMotion = lazy(() => import('@/components/site/parallax-motion'))

/**
 * Renders its children as plain, server-rendered markup. When the frame is about to scroll into
 * view it loads Framer Motion and adds parallax and tilt. Skipped under reduced motion.
 */
export function ParallaxFrame({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const [enhance, setEnhance] = useState(false)

  useEffect(() => {
    const el = host.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEnhance(true)
          io.disconnect()
        }
      },
      { rootMargin: '900px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const plain = <div ref={host}>{children}</div>
  if (!enhance) return plain
  return (
    <Suspense fallback={plain}>
      <ParallaxMotion>{children}</ParallaxMotion>
    </Suspense>
  )
}
