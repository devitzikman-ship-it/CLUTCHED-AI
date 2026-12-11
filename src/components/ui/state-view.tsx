import type { ReactNode } from 'react'
import { CircleCheck, Inbox, LoaderCircle, TriangleAlert, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export type StateKind = 'loading' | 'empty' | 'error' | 'success'

const ICON: Record<StateKind, { Icon: LucideIcon; tone: string; spin?: boolean }> = {
  loading: { Icon: LoaderCircle, tone: 'text-accent', spin: true },
  empty: { Icon: Inbox, tone: 'text-ink-3' },
  error: { Icon: TriangleAlert, tone: 'text-danger' },
  success: { Icon: CircleCheck, tone: 'text-success' },
}

type Props = {
  state: StateKind
  title: string
  description?: string
  action?: ReactNode
  className?: string
  /** Heading level for the title. Use h2 when the surface sits directly under the page h1. */
  as?: 'h2' | 'h3'
}

/** Loading, empty, error and success for every data surface. */
export function StateView({ state, title, description, action, className, as: Heading = 'h3' }: Props) {
  const { Icon, tone, spin } = ICON[state]
  return (
    <div
      role={state === 'error' ? 'alert' : 'status'}
      aria-live={state === 'error' ? 'assertive' : 'polite'}
      aria-busy={state === 'loading' || undefined}
      className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', state === 'success' && 'pop-in', className)}
    >
      <span className="glass-chip grid size-16 place-items-center rounded-full">
        <Icon className={cn('size-7', tone, spin && 'animate-spin')} aria-hidden strokeWidth={2.2} />
      </span>
      <Heading className="t-title text-ink">{title}</Heading>
      {description ? <p className="t-body-sm max-w-[40ch] text-ink-2">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
