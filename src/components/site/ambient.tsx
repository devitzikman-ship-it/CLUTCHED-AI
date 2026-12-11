'use client'

import { useEffect } from 'react'

/**
 * Ambient loops (mesh, clouds, ring) start paused so the first paint and hydration stay cheap.
 * Once the page has loaded and the browser is idle, this flips them on.
 */
export function Ambient() {
  useEffect(() => {
    const root = document.documentElement
    const start = () => {
      const idle = window.requestIdleCallback
      if (idle) idle(() => (root.dataset.ambient = 'on'), { timeout: 2500 })
      else window.setTimeout(() => (root.dataset.ambient = 'on'), 1200)
    }
    if (document.readyState === 'complete') start()
    else {
      window.addEventListener('load', start, { once: true })
      return () => window.removeEventListener('load', start)
    }
  }, [])
  return null
}
