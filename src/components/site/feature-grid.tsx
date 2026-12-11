import type { ReactNode } from 'react'
import { Camera, Check, Eye, RefreshCw, Shield, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

const RAINBOW = 'bg-[linear-gradient(90deg,var(--brand-violet),var(--brand-cyan),var(--brand-pink),var(--brand-amber))]'
const well = 'relative grid h-36 place-items-center overflow-hidden rounded-field border border-glass-border bg-glass-fill-strong'

function StealthVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-3')}>
      <div className="relative">
        <Eye className="size-10 text-ink-3" strokeWidth={1.5} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={cn('h-0.5 w-12 rotate-45 rounded-full', RAINBOW)} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="size-1.5 rounded-full bg-success" />
        <span className="t-caption text-success">Zero footprint</span>
      </div>
    </div>
  )
}

function ProctorVisual() {
  const proctors = ['LockDown Browser', 'Respondus', 'Examity', 'ProctorU']
  return (
    <div className={cn(well, 'content-center justify-items-center gap-2 p-4')}>
      <div className="grid w-full grid-cols-2 gap-1.5">
        {proctors.map((p) => (
          <div key={p} className="flex items-center gap-1.5 rounded-md bg-glass-fill px-2 py-1.5">
            <Check className="size-3 shrink-0 text-success" strokeWidth={3} />
            <span className="t-caption truncate text-ink-2">{p}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScreenshotVisual() {
  return (
    <div className={cn(well, 'grid-flow-col items-center justify-center gap-3 px-4')}>
      <div className="grid size-12 place-items-center rounded-card border border-glass-border bg-glass-fill">
        <Camera className="size-5 text-accent" />
      </div>
      <div className="flex flex-col gap-0.5">
        <div className={cn('h-0.5 w-6 rounded-full', RAINBOW)} />
        <div className={cn('h-0.5 w-4 rounded-full opacity-50', RAINBOW)} />
      </div>
      <div className="rounded-card bg-accent px-3 py-2">
        <span className="t-caption font-bold text-on-accent">B</span>
      </div>
    </div>
  )
}

function ModelsVisual() {
  return (
    <div className={cn(well, 'grid-flow-col items-center justify-center gap-4')}>
      {/* OpenAI */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="grid size-10 place-items-center rounded-full bg-glass-fill">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.998 5.998 0 0 0-3.998 2.9 6.042 6.042 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" fill="currentColor" className="text-ink-2" />
          </svg>
        </div>
        <span className="text-[10px] text-ink-3">GPT-4o</span>
      </div>
      {/* Gemini */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="grid size-10 place-items-center rounded-full bg-glass-fill">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12C18.627 12 12 6.627 12 0Z" fill="url(#fg-gem)" />
            <defs>
              <linearGradient id="fg-gem" x1="0" y1="0" x2="24" y2="24">{/* design-ok */}
                <stop stopColor="#4285F4" />{/* design-ok */}
                <stop offset="0.5" stopColor="#9B72CB" />{/* design-ok */}
                <stop offset="1" stopColor="#D96570" />{/* design-ok */}
              </linearGradient>
            </defs>
          </svg>
        </div>
        <span className="text-[10px] text-ink-3">Gemini</span>
      </div>
      {/* Claude */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="grid size-10 place-items-center rounded-full bg-glass-fill">
          <svg width="18" height="18" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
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
        </div>
        <span className="text-[10px] text-ink-3">Claude</span>
      </div>
    </div>
  )
}

function SpeedVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-2')}>
      <div className="relative flex items-center justify-center">
        <Zap className="size-10 text-accent" strokeWidth={1.8} />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-display text-3xl font-black tabular-nums text-ink">0.8</span>
        <span className="t-caption text-ink-3">seconds</span>
      </div>
    </div>
  )
}

function UpdateVisual() {
  return (
    <div className={cn(well, 'content-center justify-items-center gap-3')}>
      <div className="relative">
        <Shield className="size-10 text-accent" strokeWidth={1.5} />
        <div className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-success">
          <RefreshCw className="size-3 text-on-accent" strokeWidth={3} />
        </div>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <span className="t-caption font-medium text-ink">v1.4.2</span>
        <span className="text-[10px] text-success">Up to date</span>
      </div>
    </div>
  )
}

const FEATURES: readonly { title: string; text: string; visual: ReactNode }[] = [
  {
    title: 'Zero trace',
    text: 'Screen-capture excluded. Process hidden. No logs, no footprint, nothing to find.',
    visual: <StealthVisual />,
  },
  {
    title: 'Beats every proctor',
    text: 'Floats above LockDown Browser, Respondus, Examity, and ProctorU. Stays there the whole exam.',
    visual: <ProctorVisual />,
  },
  {
    title: 'Screenshot to answer',
    text: 'Snap your screen. AI reads the question and gives you the answer. Works with images, diagrams, and math.',
    visual: <ScreenshotVisual />,
  },
  {
    title: 'Three AI models',
    text: 'GPT-4o, Gemini, and Claude working together. Best model picked automatically for each question.',
    visual: <ModelsVisual />,
  },
  {
    title: 'Sub-second answers',
    text: 'Type or screenshot your question. Get the answer before you finish reading it yourself.',
    visual: <SpeedVisual />,
  },
  {
    title: 'Always one step ahead',
    text: 'Proctors update. So do we. New detection method? Already patched before it rolls out.',
    visual: <UpdateVisual />,
  },
]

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
