'use client'

import * as React from 'react'
import * as RA from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

export type AccordionEntry = { id: string; title: string; content: React.ReactNode }

/** Single-open accordion on card glass. Used for the FAQ and troubleshooting. */
export function Accordion({ items, className }: { items: readonly AccordionEntry[]; className?: string }) {
  return (
    <RA.Root type="single" collapsible className={cn('flex flex-col gap-3', className)}>
      {items.map((item) => (
        <RA.Item key={item.id} value={item.id} className="glass-card lift overflow-hidden">
          <RA.Header asChild>
            <h3>
              <RA.Trigger className="group flex min-h-16 w-full items-center justify-between gap-4 px-5 py-3 text-left outline-offset-[-3px]">
                <span className="t-title text-ink">{item.title}</span>
                <span className="glass-chip grid size-9 shrink-0 place-items-center rounded-full transition-transform duration-[var(--dur-dialog)] ease-[var(--ease-pop-v)] group-data-[state=open]:rotate-180">
                  <ChevronDown className="size-4 text-ink" aria-hidden />
                </span>
              </RA.Trigger>
            </h3>
          </RA.Header>
          <RA.Content className="accordion-content">
            <div className="t-body px-5 pb-5 text-ink-2 measure">{item.content}</div>
          </RA.Content>
        </RA.Item>
      ))}
    </RA.Root>
  )
}
