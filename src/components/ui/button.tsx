'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { burst } from '@/lib/burst'

export const buttonVariants = cva(
  'press relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-button font-semibold tracking-[-0.012em] disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-progress',
  {
    variants: {
      variant: {
        solid: 'bg-solid text-on-solid shadow-[var(--shadow-md)]',
        glass: 'glass-chip text-ink',
        ring: 'bg-solid text-on-solid rainbow-ring',
        ghost: 'text-ink hover:bg-glass-fill',
      },
      size: {
        md: 'min-h-11 px-5 text-[15px]',
        lg: 'min-h-14 px-8 text-[17px]',
      },
    },
    defaultVariants: { variant: 'solid', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render the child (a Link or anchor) with button styles. */
  asChild?: boolean
  loading?: boolean
  /** Bubble burst on click. On by default. */
  pop?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, asChild = false, loading = false, pop = true, onClick, disabled, type, children, ...props },
  ref,
) {
  const inner = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => inner.current as HTMLButtonElement)
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      ref={inner}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        if (pop) burst(inner.current, event.clientX, event.clientY)
        onClick?.(event)
      }}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <LoaderCircle className="size-[18px] animate-spin" aria-hidden /> : null}
          {children}
        </>
      )}
    </Comp>
  )
})
