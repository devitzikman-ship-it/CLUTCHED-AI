'use client'

import type { ReactNode } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'

/**
 * The Framer Motion half of the app window. Scroll parallax plus pointer tilt on springs.
 * Loaded lazily by ParallaxFrame, so framer-motion never touches first paint.
 */
export default function ParallaxMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  const y = useTransform(scrollYProgress, [0, 1], [64, -64])
  const scrollTilt = useTransform(scrollYProgress, [0, 0.45], [9, 0])
  const scale = useTransform(scrollYProgress, [0, 0.45], [0.94, 1])

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 120, damping: 18 })
  const sy = useSpring(py, { stiffness: 120, damping: 18 })
  const tiltY = useTransform(sx, [-0.5, 0.5], [-4, 4])
  const tiltX = useTransform(sy, [-0.5, 0.5], [3, -3])
  const rotateX = useTransform([scrollTilt, tiltX], ([a, b]) => (a as number) + (b as number))

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width - 0.5)
        py.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => {
        px.set(0)
        py.set(0)
      }}
    >
      <motion.div style={{ y, scale, rotateX, rotateY: tiltY, transformPerspective: 1400 }}>{children}</motion.div>
    </div>
  )
}
