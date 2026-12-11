'use client'

import * as React from 'react'
import * as RD from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

export const Dialog = RD.Root
export const DialogTrigger = RD.Trigger
export const DialogClose = RD.Close

type ContentProps = {
  title: string
  description?: string
  /** Keep the title for screen readers but hide it visually. */
  hideTitle?: boolean
  className?: string
  children: React.ReactNode
  onOpenAutoFocus?: (event: Event) => void
}

/** Centered overlay glass. Pops in from 0.92 on the pop spring. Focus is trapped. */
export function DialogContent({ title, description, hideTitle, className, children, onOpenAutoFocus }: ContentProps) {
  return (
    <RD.Portal>
      <RD.Overlay className="scrim fade-in fixed inset-0 z-50 data-[state=closed]:fade-out" />
      <RD.Content
        onOpenAutoFocus={onOpenAutoFocus}
        className={cn(
          'glass-overlay pop-in fixed inset-0 z-[60] m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),30rem)] overflow-y-auto p-6 data-[state=closed]:pop-out md:p-8',
          className,
        )}
      >
        <RD.Title className={cn('t-h3 text-center', hideTitle && 'sr-only')}>{title}</RD.Title>
        {description ? (
          <RD.Description className="t-body-sm mx-auto mt-2 max-w-[36ch] text-center text-ink-2">{description}</RD.Description>
        ) : (
          <RD.Description className="sr-only">{title}</RD.Description>
        )}
        {children}
        <RD.Close
          aria-label="Close"
          className="press hit absolute right-3 top-3 grid place-items-center rounded-full text-ink-2 hover:bg-glass-fill-strong"
        >
          <X className="size-5" aria-hidden />
        </RD.Close>
      </RD.Content>
    </RD.Portal>
  )
}
