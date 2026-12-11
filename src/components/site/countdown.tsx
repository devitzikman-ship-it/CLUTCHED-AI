'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  /** ISO timestamp the pass ends. */
  end: string
  onExpire?: () => void
}

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return [
    { label: 'days', value: Math.floor(total / 86_400) },
    { label: 'hours', value: Math.floor((total % 86_400) / 3_600) },
    { label: 'minutes', value: Math.floor((total % 3_600) / 60) },
    { label: 'seconds', value: total % 60 },
  ]
}

/** Days, hours, minutes and seconds left. Ticks every second. */
export function Countdown({ end, onExpire }: Props) {
  const target = Date.parse(end)
  const [now, setNow] = useState(() => Date.now())
  const fired = useRef(false)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const remaining = target - now
  useEffect(() => {
    if (remaining <= 0 && !fired.current) {
      fired.current = true
      onExpire?.()
    }
  }, [remaining, onExpire])

  const tiles = parts(remaining)
  const spoken = `${tiles[0]?.value} days, ${tiles[1]?.value} hours and ${tiles[2]?.value} minutes left`

  return (
    <div>
      <p className="sr-only" role="timer" aria-live="off">
        {spoken}
      </p>
      <div aria-hidden className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {tiles.map((t) => (
          <div key={t.label} className="glass-card flex flex-col items-center gap-1 py-4 sm:py-6">
            <span className="t-numeral tabular text-[clamp(2rem,7vw,3.5rem)] text-ink">{String(t.value).padStart(2, '0')}</span>
            <span className="t-caption text-ink-3">{t.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
