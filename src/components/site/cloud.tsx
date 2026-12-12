'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

const SIZE = {
  a: [1400, 640],
  b: [1200, 560],
  c: [900, 420],
  d: [640, 300],
  e: [1000, 460],
} as const

export type CloudName = keyof typeof SIZE

type Props = {
  name: CloudName
  /** Position and width. The image fills the box. */
  className?: string
  /** Scroll parallax. Positive drifts up faster. 0 disables. */
  speed?: number
  /** Seconds for one drift cycle. */
  drift?: number
  delay?: number
  flip?: boolean
  /** Load with the first paint. Use for clouds above the fold. */
  eager?: boolean
}

/** Pre-rendered cumulus from scripts/make-clouds.mjs. Slow drift, optional scroll parallax. */
export function Cloud({ name, className, speed = 0, drift = 70, delay = 0, flip, eager }: Props) {
  const [w, h] = SIZE[name]
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el || !speed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let lastY = -1
    const update = () => {
      frame = 0
      const y = Math.min(window.scrollY, 900)
      if (y === lastY) return
      lastY = y
      el.style.transform = `translate3d(0, ${-y * speed}px, 0)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [speed])

  return (
    <div ref={box} aria-hidden className={cn('pointer-events-none absolute', className)}>
      <div className="cloud-drift" style={{ animationDuration: `${drift}s`, animationDelay: `${-delay}s` }}>
        <Image
          src={`/clouds/cloud-${name}.webp`}
          alt=""
          width={w}
          height={h}
          unoptimized
          priority={eager}
          loading={eager ? undefined : 'lazy'}
          decoding="async"
          className={cn('cloud-img h-auto w-full', flip && '-scale-x-100')}
        />
      </div>
    </div>
  )
}
