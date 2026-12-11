import type { ReactNode } from 'react'
import { Option } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

const RAINBOW = 'bg-[linear-gradient(90deg,var(--brand-violet),var(--brand-cyan),var(--brand-pink),var(--brand-amber))]'
const well = 'relative grid h-36 place-items-center overflow-hidden rounded-field border border-glass-border bg-glass-fill-strong'

function ScoreVisual() {
  return (
    <div className={well}>
      <svg viewBox="0 0 100 100" className="size-28" aria-hidden focusable="false">
        <defs>
          <linearGradient id="feat-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--brand-violet)' }} />
            <stop offset="0.55" style={{ stopColor: 'var(--brand-cyan)' }} />
            <stop offset="1" style={{ stopColor: 'var(--brand-pink)' }} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" strokeWidth="9" style={{ stroke: 'var(--c-divider)' }} />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          stroke="url(#feat-ring)"
          strokeDasharray="251"
          strokeDashoffset="25"
          transform="rotate(-90 50 50)"
        />
        <text x="50" y="58" textAnchor="middle" className="font-display" style={{ fontSize: 26, fontWeight: 900, fill: 'var(--c-ink)' }}>
          92
        </text>
      </svg>
    </div>
  )
}

function ExplainVisual() {
  return (
    <div className={cn(well, 'place-items-stretch content-center gap-2 p-4')}>
      <p className="t-caption w-fit max-w-[80%] rounded-card bg-divider px-3 py-2 text-ink">Why is B right?</p>
      <p className="t-caption ml-auto w-fit max-w-[88%] rounded-card bg-accent px-3 py-2 text-on-accent">PCC stops at the aldehyde.</p>
    </div>
  )
}

function DrillVisual() {
  const bars = [92, 74, 58, 83] as const
  return (
    <div className={cn(well, 'grid-flow-col items-end justify-center gap-3 px-6 pb-5 pt-6')}>
      {bars.map((h, i) => (
        <span key={i} className={cn('w-9 rounded-t-[10px]', RAINBOW)} style={{ height: `${h}%`, opacity: i === 2 ? 1 : 0.55 }} />
      ))}
    </div>
  )
}

function DeckVisual() {
  return (
    <div className={well}>
      {[-8, 0, 8].map((r, i) => (
        <span
          key={r}
          className="t-label absolute grid h-20 w-36 place-items-center rounded-card border border-glass-border bg-glass-fill-strong text-ink shadow-[var(--shadow-md)]"
          style={{ transform: `rotate(${r}deg) translateY(${(i - 1) * 6}px)`, zIndex: i }}
        >
          {i === 2 ? 'Krebs cycle' : ''}
        </span>
      ))}
    </div>
  )
}

function CountdownVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-3')}>
      <p className="t-numeral text-ink">6<span className="t-title ml-1 text-ink-3">days</span></p>
      <div className="flex gap-1.5" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={cn('h-2 w-5 rounded-full', i < 7 ? RAINBOW : 'bg-divider')} />
        ))}
      </div>
    </div>
  )
}

function KeysVisual() {
  const cap = 't-title grid h-14 min-w-14 place-items-center rounded-card border border-glass-border bg-glass-fill-strong px-4 text-ink shadow-[var(--shadow-md)]'
  return (
    <div className={cn(well, 'grid-flow-col justify-center gap-3')}>
      <span className={cap} aria-hidden>
        <Option className="size-6" />
      </span>
      <span className={cap} aria-hidden>
        Space
      </span>
    </div>
  )
}

const FEATURES: readonly { title: string; text: string; visual: ReactNode }[] = [
  { title: 'Practice exams', text: 'Real pacing and instant scores.', visual: <ScoreVisual /> },
  { title: 'Explanations', text: 'Every wrong answer broken down in plain English.', visual: <ExplainVisual /> },
  { title: 'Weak spot drills', text: 'Clutch finds your gaps and fixes them fast.', visual: <DrillVisual /> },
  { title: 'Flashcards', text: 'Drop in notes or slides. Get a deck.', visual: <DeckVisual /> },
  { title: 'Exam countdown', text: 'A plan that fits your calendar.', visual: <CountdownVisual /> },
  { title: 'One shortcut', text: 'Open Clutch from anywhere on your Mac.', visual: <KeysVisual /> },
]

/** Six card glass tiles with one mini visual each. Home only. */
export function FeatureGrid() {
  return (
    <section id="features" aria-labelledby="features-title" className="section-y relative">
      <div className="wrap">
        <SectionHead id="features-title" eyebrow="Features" title="Everything for exam week." lead="Six tools. One calm app." />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {FEATURES.map((f, i) => (
            <Reveal as="li" key={f.title} index={i % 3}>
              <article className="glass-card lift flex h-full flex-col gap-5 p-4 pb-6">
                {f.visual}
                <div className="px-2">
                  <h3 className="t-title text-ink">{f.title}</h3>
                  <p className="t-body-sm mt-1.5 text-ink-2">{f.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
