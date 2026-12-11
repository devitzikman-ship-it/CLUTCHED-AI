'use client'

import * as React from 'react'
import * as RS from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

export type SelectOption = { value: string; label: string; prefix?: React.ReactNode; hint?: string }

type Props = {
  value: string
  onValueChange: (value: string) => void
  options: readonly SelectOption[]
  label: string
  /** Custom text for the closed trigger. Defaults to the selected label. */
  display?: React.ReactNode
  className?: string
  disabled?: boolean
  /** No glass of its own. Use inside a Field, which already is glass. */
  bare?: boolean
}

export function Select({ value, onValueChange, options, label, display, className, disabled, bare }: Props) {
  const current = options.find((o) => o.value === value)
  return (
    <RS.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <RS.Trigger
        aria-label={label}
        className={cn(
          'press t-label inline-flex items-center justify-between gap-2 text-ink disabled:opacity-55',
          bare ? 'min-h-11 rounded-full px-3 hover:bg-glass-fill-strong' : 'glass-field min-h-12 px-4',
          className,
        )}
      >
        <span className="flex items-center gap-2">{display ?? current?.label}</span>
        <RS.Icon>
          <ChevronDown className="size-4 text-ink-3" aria-hidden />
        </RS.Icon>
      </RS.Trigger>
      <RS.Portal>
        <RS.Content
          position="popper"
          sideOffset={8}
          className="glass-overlay pop-in z-[80] max-h-[min(20rem,var(--radix-select-content-available-height))] w-[max(var(--radix-select-trigger-width),16rem)] overflow-hidden p-2"
        >
          <RS.Viewport className="max-h-[inherit]">
            {options.map((o) => (
              <RS.Item
                key={o.value}
                value={o.value}
                className="t-label relative flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-field py-2 pl-3 pr-9 text-ink outline-none data-[highlighted]:bg-glass-fill-strong"
              >
                {o.prefix}
                <RS.ItemText>{o.label}</RS.ItemText>
                {o.hint ? <span className="t-caption ml-auto text-ink-3">{o.hint}</span> : null}
                <RS.ItemIndicator className="absolute right-3">
                  <Check className="size-4 text-accent" aria-hidden />
                </RS.ItemIndicator>
              </RS.Item>
            ))}
          </RS.Viewport>
        </RS.Content>
      </RS.Portal>
    </RS.Root>
  )
}
