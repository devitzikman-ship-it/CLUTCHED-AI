'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUp } from 'lucide-react'
import { useAuth } from '@/components/site/auth-provider'

const PROMPTS = [
  'What is the powerhouse of the cell?',
  'Solve: 3x² + 7x − 2 = 0',
  'Explain supply and demand equilibrium',
  'Compare mitosis and meiosis',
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

      <div className="mt-6 flex items-center justify-center gap-2">
        <span className="t-caption text-ink-3">Powered by</span>
        <div className="flex items-center gap-4">
          {/* OpenAI */}
          <div className="flex items-center gap-1.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.998 5.998 0 0 0-3.998 2.9 6.042 6.042 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" fill="currentColor" className="text-ink-2" />
            </svg>
            <span className="t-label text-ink-2">OpenAI</span>
          </div>
          <span className="text-ink-3">·</span>
          {/* Gemini */}
          <div className="flex items-center gap-1.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M12 0C12 0 12 8 8 12C4 16 0 12 0 12C0 12 4 12 8 12C12 12 12 16 12 24C12 24 12 16 16 12C20 8 24 12 24 12C24 12 20 12 16 12C12 12 12 8 12 0Z" fill="url(#gemini-grad)" />
              <defs>
                <linearGradient id="gemini-grad" x1="0" y1="0" x2="24" y2="24">{/* design-ok */}
                  <stop stopColor="#4285F4" />{/* design-ok */}
                  <stop offset="0.33" stopColor="#9B72CB" />{/* design-ok */}
                  <stop offset="0.66" stopColor="#D96570" />{/* design-ok */}
                  <stop offset="1" stopColor="#D96570" />{/* design-ok */}
                </linearGradient>
              </defs>
            </svg>
            <span className="t-label text-ink-2">Gemini</span>
          </div>
          <span className="text-ink-3">·</span>
          {/* Anthropic / Claude */}
          <div className="flex items-center gap-1.5">
            <svg width="16" height="16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <g stroke="currentColor" strokeWidth="5" strokeLinecap="round" className="text-[#D4805B]">{/* design-ok */}
                <line x1="32" y1="4" x2="32" y2="20" />
                <line x1="32" y1="44" x2="32" y2="60" />
                <line x1="4" y1="32" x2="20" y2="32" />
                <line x1="44" y1="32" x2="60" y2="32" />
                <line x1="12.2" y1="12.2" x2="23.3" y2="23.3" />
                <line x1="40.7" y1="40.7" x2="51.8" y2="51.8" />
                <line x1="12.2" y1="51.8" x2="23.3" y2="40.7" />
                <line x1="40.7" y1="23.3" x2="51.8" y2="12.2" />
              </g>
            </svg>
            <span className="t-label text-ink-2">Anthropic</span>
          </div>
        </div>
      </div>
    </div>
  )
}
