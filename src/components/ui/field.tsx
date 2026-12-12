'use client'

import * as React from 'react'
import { cn } from '@/lib/cn'

export interface FieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string
  hint?: string
  error?: string | null
  leading?: React.ReactNode
  trailing?: React.ReactNode
  labelHidden?: boolean
  wrapperClassName?: string
}

/** Every input on the site. Label above, glass field, hint or error below. */
export const Field = React.forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, leading, trailing, labelHidden, className, wrapperClassName, id, ...props },
  ref,
) {
  const auto = React.useId()
  const inputId = id ?? auto
  const noteId = `${inputId}-note`
  const note = error ?? hint

  return (
    <div className={cn('flex flex-col gap-2', wrapperClassName)}>
      <label htmlFor={inputId} className={cn('t-label text-ink', labelHidden && 'sr-only')}>
        {label}
      </label>
      <div
        className={cn(
          'glass-field flex min-h-12 items-center gap-2 px-4 focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-solid',
          error ? 'border-danger! focus-within:outline-danger/40' : 'focus-within:outline-accent',
          props.disabled && 'opacity-55',
        )}
      >
        {leading}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={cn(
            't-body min-h-11 w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-ink-3',
            className,
          )}
          {...props}
        />
        {trailing}
      </div>
      {note ? (
        <p id={noteId} role={error ? 'alert' : undefined} className={cn('t-caption', error ? 'text-danger' : 'text-ink-3')}>
          {note}
        </p>
      ) : null}
    </div>
  )
})
