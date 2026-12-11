import { cn } from '@/lib/cn'

/** Shimmering glass block. Size it with className. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('skeleton', className)} />
}
