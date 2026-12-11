import type { ReactNode } from 'react'
import { Eye, EyeOff, MessageSquare, Option, Shield, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

const RAINBOW = 'bg-[linear-gradient(90deg,var(--brand-violet),var(--brand-cyan),var(--brand-pink),var(--brand-amber))]'
const well = 'relative grid h-36 place-items-center overflow-hidden rounded-field border border-glass-border bg-glass-fill-strong'

function OverlayVisual() {
  return (
    <div className={well}>
      <div className="relative flex flex-col items-center gap-1">
        <div className="h-16 w-28 rounded-md border border-ink/20 bg-ink/10 flex items-center justify-center">
          <span className="t-caption text-ink-3">Exam</span>
        </div>
        <div className="absolute -top-1 -right-2 h-10 w-20 rounded-lg border border-accent/40 bg-accent/10 backdrop-blur-sm flex items-center justify-center shadow-lg">
          <span className="text-[10px] font-medium text-accent">Clutch</span>
        </div>
      </div>
    </div>
  )
}

function LockdownVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-2')}>
      <div className="flex items-center gap-2">
        <Shield className="size-7 text-accent" strokeWidth={2} />
        <span className="t-title text-ink">LockDown</span>
      </div>
      <p className="t-caption text-ink-3">We float right above it.</p>
    </div>
  )
}

function AnswerVisual() {
  return (
    <div className={cn(well, 'place-items-stretch content-center gap-2 p-4')}>
      <p className="t-caption w-fit max-w-[80%] rounded-card bg-divider px-3 py-2 text-ink">What&apos;s the answer to Q4?</p>
      <p className="t-caption ml-auto w-fit max-w-[88%] rounded-card bg-accent px-3 py-2 text-on-accent">The answer is B. Here&apos;s why…</p>
    </div>
  )
}

function StealthVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-3')}>
      <div className="relative">
        <Eye className="size-10 text-ink-3" strokeWidth={1.5} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={cn('h-0.5 w-12 rotate-45 rounded-full', RAINBOW)} />
        </div>
      </div>
      <p className="t-caption text-ink-3">Screen-capture proof</p>
    </div>
  )
}

function HotkeyVisual() {
  const cap = 't-title grid h-14 min-w-14 place-items-center rounded-card border border-glass-border bg-glass-fill-strong px-4 text-ink shadow-[var(--shadow-md)]'
  return (
    <div className={cn(well, 'grid-flow-col justify-center gap-3')}>
      <span className={cap} aria-hidden>
        <Option className="size-6" />
      </span>
      <span className={cap} aria-hidden>⌘</span>
      <span className={cap} aria-hidden>K</span>
    </div>
  )
}

function CreditVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-2')}>
      <div className="flex items-baseline gap-1">
        <span className="t-numeral text-ink">47</span>
        <span className="t-caption text-ink-3">credits</span>
      </div>
      <div className="flex gap-3 text-ink-3">
        <span className="t-caption">Fast · 1cr</span>
        <span className="t-caption text-divider">|</span>
        <span className="t-caption">Smart · 3cr</span>
      </div>
    </div>
  )
}

const FEATURES: readonly { title: string; text: string; visual: ReactNode }[] = [
  { title: 'Invisible overlay', text: 'Floats above any app. Proctors see nothing.', visual: <OverlayVisual /> },
  { title: 'Works with LockDown Browser', text: 'Sits right on top. Stays there the whole exam.', visual: <LockdownVisual /> },
  { title: 'Instant AI answers', text: 'GPT and Claude under the hood. Type a question, get the answer.', visual: <AnswerVisual /> },
  { title: 'Undetectable', text: 'Screen-capture excluded. Process hidden. Nothing to find.', visual: <StealthVisual /> },
  { title: 'One hotkey', text: '⌥⌘K and it appears. Press again, it’s gone.', visual: <HotkeyVisual /> },
  { title: 'Pay per question', text: 'Credits, not subscriptions. Fast mode 1 credit. Smart mode 3.', visual: <CreditVisual /> },
]

/** Six card glass tiles with one mini visual each. Home only. */
export function FeatureGrid() {
  return (
    <section id="features" aria-labelledby="features-title" className="section-y relative">
      <div className="wrap">
        <SectionHead id="features-title" eyebrow="How it works" title="Built to be invisible." lead="Six reasons you will never get caught." />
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
