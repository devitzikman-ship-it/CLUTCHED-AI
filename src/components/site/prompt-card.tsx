'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUp } from 'lucide-react'
import { Chip } from '@/components/ui/chip'
import { useAuth } from '@/components/site/auth-provider'

const PROMPTS = [
  'What is the powerhouse of the cell?',
  'Solve: 3x² + 7x − 2 = 0',
  'Explain supply and demand equilibrium',
  'Compare mitosis and meiosis',
] as const

const CHIPS = [
  { label: 'Paste a question', prompt: 'Paste your exam question here' },
  { label: 'Quick answer', prompt: 'Give me a fast, concise answer' },
  { label: 'Explain it', prompt: 'Explain step by step so I understand' },
] as const

/** The hero object. Rotating placeholder, round send button, suggestion chips. Submit opens signup. */
export function PromptCard() {
  const router = useRouter()
  const { openAuth } = useAuth()
  const [value, setValue] = useState('')
  const [placeholder, setPlaceholder] = useState<string>(PROMPTS[0])
  const [paused, setPaused] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (paused || value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!value) setPlaceholder(PROMPTS[0])
      return
    }
    let p = 0
    let n: number = PROMPTS[0].length
    let deleting = true
    let timer = window.setTimeout(step, 2400)

    function step() {
      const full: string = PROMPTS[p] ?? ''
      if (deleting) {
        n = Math.max(0, n - 2)
        setPlaceholder(full.slice(0, n))
        if (n === 0) {
          deleting = false
          p = (p + 1) % PROMPTS.length
          timer = window.setTimeout(step, 320)
        } else timer = window.setTimeout(step, 22)
        return
      }
      n += 1
      setPlaceholder(full.slice(0, n))
      if (n >= full.length) {
        deleting = true
        timer = window.setTimeout(step, 2200)
      } else timer = window.setTimeout(step, 46)
    }
    return () => window.clearTimeout(timer)
  }, [paused, value])

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    if (!value.trim()) {
      field.current?.focus()
      return
    }
    openAuth({
      title: 'Try Clutched AI',
      description: 'Sign up to download and get your first answers.',
      onSuccess: () => router.push('/download'),
    })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) submit(event)
  }

  const pick = (prompt: string | null) => {
    const next = prompt ?? PROMPTS[Math.floor(Math.random() * PROMPTS.length)] ?? PROMPTS[0]
    setValue(next)
    field.current?.focus()
  }

  return (
    <div className="w-full">
      <form onSubmit={submit} className="glass-panel relative text-left">
        <label htmlFor="hero-prompt" className="sr-only">
          Ask Clutch
        </label>
        <textarea
          id="hero-prompt"
          ref={field}
          rows={2}
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="t-lead block min-h-[104px] w-full resize-none bg-transparent px-6 pb-16 pt-5 text-ink outline-none placeholder:text-ink-3 md:min-h-[124px] md:px-7 md:pt-6"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!value.trim()}
          className="press absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-solid text-on-solid disabled:bg-ink-3 disabled:opacity-60"
        >
          <ArrowUp className="size-5" strokeWidth={2.6} aria-hidden />
        </button>
      </form>

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {CHIPS.map((c) => (
          <Chip key={c.label} onClick={() => pick(c.prompt)}>
            {c.label}
          </Chip>
        ))}
      </div>
    </div>
  )
}
