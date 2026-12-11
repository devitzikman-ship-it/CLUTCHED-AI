'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

const LENGTH = 6

type Props = {
  onComplete: (code: string) => void
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  /** Change this number to clear the cells and focus the first one. */
  resetSignal?: number
  autoFocus?: boolean
}

/** Six cells. Auto-advance, backspace goes back, paste fills all, one-time-code autofill works. */
export function OtpInput({ onComplete, disabled, invalid, success, resetSignal = 0, autoFocus = true }: Props) {
  const [cells, setCells] = useState<string[]>(() => Array<string>(LENGTH).fill(''))
  const cellsRef = useRef<string[]>(cells)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const submitted = useRef('')

  const focusAt = useCallback((index: number) => {
    const el = refs.current[Math.max(0, Math.min(LENGTH - 1, index))]
    el?.focus()
    el?.select()
  }, [])

  useEffect(() => {
    const empty = Array<string>(LENGTH).fill('')
    cellsRef.current = empty
    submitted.current = ''
    setCells(empty)
    if (autoFocus || resetSignal > 0) focusAt(0)
  }, [resetSignal, autoFocus, focusAt])

  const commit = (next: string[]) => {
    cellsRef.current = next
    setCells(next)
    const code = next.join('')
    if (code.length === LENGTH && next.every(Boolean) && submitted.current !== code) {
      submitted.current = code
      onComplete(code)
    }
  }

  const fill = (start: number, digits: string) => {
    const next = [...cellsRef.current]
    let i = start
    for (const d of digits) {
      if (i >= LENGTH) break
      next[i++] = d
    }
    commit(next)
    focusAt(i)
  }

  return (
    <div role="group" aria-label={`${LENGTH} digit code`} className={cn('flex gap-1.5 sm:gap-2', invalid && 'shake')}>
      {cells.map((value, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={value}
          disabled={disabled}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1} of ${LENGTH}`}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '')
            const current = cellsRef.current
            if (digits === '') {
              const next = [...current]
              next[i] = ''
              submitted.current = ''
              commit(next)
              return
            }
            if (digits.length >= 3 || (digits.length === 2 && !current[i])) {
              fill(i, digits)
              return
            }
            const next = [...current]
            next[i] = digits.slice(-1)
            commit(next)
            focusAt(i + 1)
          }}
          onKeyDown={(e) => {
            const current = cellsRef.current
            if (e.key === 'Backspace' && !current[i] && i > 0) {
              e.preventDefault()
              const next = [...current]
              next[i - 1] = ''
              submitted.current = ''
              commit(next)
              focusAt(i - 1)
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault()
              focusAt(i - 1)
            } else if (e.key === 'ArrowRight') {
              e.preventDefault()
              focusAt(i + 1)
            }
          }}
          onPaste={(e) => {
            e.preventDefault()
            const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
            if (digits) fill(digits.length >= LENGTH ? 0 : i, digits)
          }}
          className={cn(
            'glass-field t-title h-14 min-w-0 flex-1 text-center text-ink caret-accent outline-none focus:outline-[3px] focus:outline-offset-2 focus:outline-accent focus:outline-solid',
            value && 'border-accent!',
            invalid && 'border-danger!',
            success && 'pop-in border-success!',
            disabled && 'opacity-60',
          )}
        />
      ))}
    </div>
  )
}
