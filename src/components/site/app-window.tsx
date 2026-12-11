import { useId } from 'react'
import { CalendarDays, Check, Layers, PencilLine, Sun, Target, Timer, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { LogoMark } from '@/components/site/logo'
import { ParallaxFrame } from '@/components/site/parallax-frame'

const NAV = [
  { label: 'Today', Icon: Sun },
  { label: 'Practice', Icon: PencilLine, active: true },
  { label: 'Flashcards', Icon: Layers },
  { label: 'Weak spots', Icon: Target },
  { label: 'Plan', Icon: CalendarDays },
] as const

const OPTIONS = [
  { key: 'A', text: 'Potassium permanganate' },
  { key: 'B', text: 'PCC', correct: true },
  { key: 'C', text: 'Jones reagent' },
  { key: 'D', text: 'Sodium borohydride' },
] as const

const TOPICS = [
  { name: 'Alcohols', value: 92 },
  { name: 'Carbonyls', value: 74 },
  { name: 'Stereochemistry', value: 58 },
] as const

const RAINBOW = 'bg-[linear-gradient(90deg,var(--brand-violet),var(--brand-cyan),var(--brand-pink),var(--brand-amber))]'

function Ring({ value }: { value: number }) {
  const id = useId()
  const circ = 2 * Math.PI * 44
  return (
    <svg viewBox="0 0 100 100" className="size-[112px]" aria-hidden focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--brand-violet)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--brand-cyan)' }} />
          <stop offset="1" style={{ stopColor: 'var(--brand-pink)' }} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill="none" strokeWidth="9" style={{ stroke: 'var(--c-divider)' }} />
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
        stroke={`url(#${id})`}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - value / 100)}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="58" textAnchor="middle" className="font-display" style={{ fontSize: 28, fontWeight: 900, fill: 'var(--c-ink)' }}>
        {value}
      </text>
    </svg>
  )
}

/**
 * A mock macOS window built in HTML so it stays sharp. Server-rendered markup. ParallaxFrame adds
 * scroll parallax and pointer tilt with Framer Motion once the window is about to be seen.
 */
export function AppWindow({ className }: { className?: string }) {
  return (
    <div className={cn('relative mx-auto w-full max-w-[1060px]', className)}>
      <ParallaxFrame>
        {/* The chips live inside the frame so they move with the window and never drift off it. */}
        <div className="relative">
        <div
          role="img"
          aria-label="Clutched AI window showing a practice question, an explanation, and a readiness score of 87 percent."
        >
        <div className="glass-panel overflow-hidden text-left">
          {/* titlebar */}
          <div className="flex h-12 items-center gap-3 border-b border-divider px-4">
            <div className="flex gap-2" aria-hidden>
              <span className="size-3 rounded-full bg-[#FF5F57]" /> {/* design-ok */}
              <span className="size-3 rounded-full bg-[#FEBC2E]" /> {/* design-ok */}
              <span className="size-3 rounded-full bg-[#28C840]" /> {/* design-ok */}
            </div>
            <p className="t-caption mx-auto text-ink-2">Organic Chemistry · Midterm</p>
            <span className="t-caption tabular flex items-center gap-1.5 rounded-full bg-glass-fill-strong px-2.5 py-1 text-ink">
              <Timer className="size-3.5" aria-hidden /> 42:18
            </span>
          </div>

          <div className="grid md:grid-cols-[196px_1fr] xl:grid-cols-[196px_1fr_240px]">
            {/* sidebar */}
            <aside className="hidden flex-col justify-between gap-6 border-r border-divider p-4 md:flex">
              <ul className="flex flex-col gap-1">
                {NAV.map(({ label, Icon, ...rest }) => (
                  <li
                    key={label}
                    className={cn(
                      't-label flex h-10 items-center gap-2.5 rounded-field px-3',
                      'active' in rest ? 'bg-glass-fill-strong text-accent' : 'text-ink-2',
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
              <div className="rounded-card border border-glass-border bg-glass-fill-strong p-3">
                <p className="t-caption text-ink-3">Exam in</p>
                <p className="t-title tabular text-ink">6 days</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-divider">
                  <div className={cn('h-full w-[72%] rounded-full', RAINBOW)} />
                </div>
              </div>
            </aside>

            {/* main */}
            <div className="flex flex-col gap-5 p-5 md:p-7">
              <div>
                <div className="t-caption mb-2 flex justify-between text-ink-2">
                  <span>Question 12 of 40</span>
                  <span>30% done</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-divider">
                  <div className={cn('h-full w-[30%] rounded-full', RAINBOW)} />
                </div>
              </div>

              <p className="t-h3 text-balance">Which reagent turns a primary alcohol into an aldehyde?</p>

              <ul className="grid gap-2.5 sm:grid-cols-2">
                {OPTIONS.map((o) => (
                  <li
                    key={o.key}
                    className={cn(
                      't-label flex min-h-12 items-center gap-3 rounded-field border px-3.5',
                      'correct' in o
                        ? 'border-success bg-glass-fill-strong text-ink'
                        : 'border-glass-border bg-glass-fill text-ink-2',
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold',
                        'correct' in o ? 'bg-success text-on-accent' : 'bg-divider text-ink-2',
                      )}
                    >
                      {'correct' in o ? <Check className="size-4" strokeWidth={3} aria-hidden /> : o.key}
                    </span>
                    {o.text}
                  </li>
                ))}
              </ul>

              <div className="flex items-start gap-3 rounded-card border border-glass-border bg-glass-fill-strong p-4">
                <LogoMark className="size-9" />
                <div className="min-w-0">
                  <p className="t-label flex items-center gap-1.5 text-ink">
                    Clutch
                  </p>
                  <p className="t-body-sm mt-1 text-ink-2">PCC stops at the aldehyde. Jones and permanganate keep going to the acid.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="t-caption rounded-full bg-solid px-3 py-1.5 text-on-solid">Next question</span>
                    <span className="t-caption rounded-full bg-divider px-3 py-1.5 text-ink">Why not A?</span>
                  </div>
                </div>
              </div>
            </div>

            {/* readiness */}
            <aside className="hidden flex-col gap-5 border-l border-divider p-5 xl:flex">
              <div className="flex flex-col items-center gap-1 text-center">
                <Ring value={87} />
                <p className="t-label text-ink">Exam readiness</p>
                <p className="t-caption text-ink-3">Up 9 this week</p>
              </div>
              <ul className="flex flex-col gap-3">
                {TOPICS.map((t) => (
                  <li key={t.name}>
                    <div className="t-caption mb-1 flex justify-between text-ink-2">
                      <span>{t.name}</span>
                      <span className="tabular text-ink">{t.value}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-divider">
                      <div className={cn('h-full rounded-full', RAINBOW)} style={{ width: `${t.value}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="t-caption flex items-center gap-1.5 rounded-field bg-glass-fill-strong px-3 py-2 text-ink">
                <Zap className="size-3.5 text-accent" aria-hidden /> Next: Stereochemistry drill
              </p>
            </aside>
          </div>
        </div>
        </div>

        {/* Floating chips. They straddle the top edge, over empty titlebar padding, so they never cover content. */}
        <div aria-hidden className="pointer-events-none absolute -top-[30px] left-[9%] z-10 hidden md:block">
          <div className="bob" style={{ animationDelay: '-3.2s' }}>
            <span className="glass-chip t-label flex min-h-11 items-center gap-2.5 pl-2 pr-4 text-ink">
              <span className="grid size-7 place-items-center rounded-full bg-accent text-on-accent">
                <Zap className="size-4" strokeWidth={2.6} />
              </span>
              6 day streak
            </span>
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute -top-[30px] right-[7%] z-10 hidden md:block">
          <div className="bob" style={{ animationDelay: '-1.5s' }}>
            <span className="glass-chip t-label flex min-h-11 items-center gap-2.5 pl-2 pr-4 text-ink">
              <span className="grid size-7 place-items-center rounded-full bg-success text-on-accent">
                <Check className="size-4" strokeWidth={3} />
              </span>
              Correct. +12 points
            </span>
          </div>
        </div>
        </div>
      </ParallaxFrame>
    </div>
  )
}
