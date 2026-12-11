'use client'

import * as React from 'react'
import { cn } from '@/lib/cn'
import { burst } from '@/lib/burst'

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  pop?: boolean
}

export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { className, selected, pop = true, onClick, type = 'button', children, ...props },
  ref,
) {
  const inner = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => inner.current as HTMLButtonElement)

  return (
    <button
      ref={inner}
      type={type}
      aria-pressed={selected}
      className={cn(
        'press glass-chip relative inline-flex min-h-11 select-none items-center justify-center gap-2 px-5 t-label text-ink',
        selected && 'bg-solid! text-on-solid!',
        className,
      )}
      onClick={(event) => {
        if (pop) burst(inner.current, event.clientX, event.clientY)
        onClick?.(event)
      }}
      {...props}
    >
      {children}
    </button>
  )
})
