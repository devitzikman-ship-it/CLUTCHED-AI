import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

export const badgeVariants = cva('t-micro inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-chip px-3', {
  variants: {
    tone: {
      accent: 'bg-accent text-on-accent',
      success: 'bg-success text-on-accent',
      solid: 'bg-solid text-on-solid',
      glass: 'glass-chip text-ink',
    },
  },
  defaultVariants: { tone: 'accent' },
})

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}
