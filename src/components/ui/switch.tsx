'use client'

import * as React from 'react'
import * as RSw from '@radix-ui/react-switch'
import { cn } from '@/lib/cn'

type Props = Omit<React.ComponentPropsWithoutRef<typeof RSw.Root>, 'children'> & { label: string; labelHidden?: boolean }

/** Pill switch with a 44px hit area. The knob stretches while pressed and springs on release. */
export function Switch({ label, labelHidden, className, id, ...props }: Props) {
  const auto = React.useId()
  const switchId = id ?? auto
  return (
    <div className={cn('inline-flex min-h-11 items-center gap-3', className)}>
      <RSw.Root
        id={switchId}
        className="group glass-chip relative h-8 w-14 shrink-0 rounded-full p-0 transition-colors data-[state=checked]:bg-accent!"
        {...props}
      >
        <RSw.Thumb className="block h-6 w-6 translate-x-1 rounded-full bg-ink-3 shadow-[var(--shadow-sm)] transition-[transform,width,background-color] duration-[var(--spring-press-dur)] ease-[var(--spring-press)] group-active:w-7 data-[state=checked]:translate-x-[1.75rem] data-[state=checked]:bg-on-accent group-active:data-[state=checked]:translate-x-[1.5rem]" />
      </RSw.Root>
      <label htmlFor={switchId} className={cn('t-label cursor-pointer text-ink', labelHidden && 'sr-only')}>
        {label}
      </label>
    </div>
  )
}
