import { useId } from 'react'
import { Camera, Check, ShieldCheck, Timer, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { LogoMark } from '@/components/site/logo'
import { ParallaxFrame } from '@/components/site/parallax-frame'

const STEALTH = [
  { label: 'Screen capture', status: 'Blocked' },
  { label: 'Process name', status: 'Hidden' },
  { label: 'Detection', status: 'None' },
] as const

const MODELS = [
  { name: 'Claude 3.5', active: true },
  { name: 'GPT-4o', active: true },
  { name: 'Gemini Pro', active: false },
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

export function AppWindow({ className }: { className?: string }) {
  return (
    <div className={cn('relative mx-auto w-full max-w-[1060px]', className)}>
      <ParallaxFrame>
        <div className="relative">
        <div
          role="img"
          aria-label="Clutched AI overlay answering an exam question with 100 percent accuracy and stealth mode active."
        >
        <div className="glass-panel overflow-hidden text-left">
          {/* titlebar */}
          <div className="flex h-12 items-center gap-3 border-b border-divider px-4">
            <div className="flex gap-2" aria-hidden>
              <span className="size-3 rounded-full bg-[#FF5F57]" /> {/* design-ok */}
              <span className="size-3 rounded-full bg-[#FEBC2E]" /> {/* design-ok */}
              <span className="size-3 rounded-full bg-[#28C840]" /> {/* design-ok */}
            </div>
            <p className="t-caption mx-auto text-ink-2">Clutched AI</p>
            <span className="t-caption tabular flex items-center gap-1.5 rounded-full bg-glass-fill-strong px-2.5 py-1 text-success">
              <span className="size-2 rounded-full bg-success" aria-hidden /> Stealth Active
            </span>
          </div>

          <div className="grid md:grid-cols-[180px_1fr] xl:grid-cols-[180px_1fr_220px]">
            {/* sidebar - stealth & models */}
            <aside className="hidden flex-col justify-between gap-6 border-r border-divider p-4 md:flex">
              <div className="flex flex-col gap-5">
                <div>
                  <p className="t-micro mb-2.5 tracking-widest text-ink-3">STEALTH</p>
                  <ul className="flex flex-col gap-2.5">
                    {STEALTH.map(({ label, status }) => (
                      <li key={label} className="t-caption flex items-center gap-2 text-ink-2">
                        <span className="size-1.5 rounded-full bg-success" aria-hidden />
                        <span className="flex-1">{label}</span>
                        <span className="text-[11px] text-success">{status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="t-micro mb-2.5 tracking-widest text-ink-3">MODELS</p>
                  <ul className="flex flex-col gap-2.5">
                    {MODELS.map(({ name, active }) => (
                      <li key={name} className={cn('t-caption flex items-center gap-2', active ? 'text-ink' : 'text-ink-3')}>
                        <span className={cn('size-1.5 rounded-full', active ? 'bg-accent' : 'bg-ink-3')} aria-hidden />
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="rounded-card border border-glass-border bg-glass-fill-strong p-3">
                <p className="t-caption text-ink-3">Session</p>
                <p className="t-title tabular text-ink">42:18</p>
                <p className="t-caption mt-1 text-ink-3">8 questions answered</p>
              </div>
            </aside>

            {/* main - question & AI answer */}
            <div className="flex flex-col gap-4 p-5 md:p-6">
              <div className="flex items-center gap-2">
                <Camera className="size-4 text-accent" aria-hidden />
                <p className="t-caption font-medium text-accent">Question detected</p>
              </div>

              <div className="rounded-card border border-glass-border bg-glass-fill px-4 py-3">
                <p className="t-body-sm italic text-ink-2">
                  &ldquo;What is the derivative of sin(2x) + cos(x)?&rdquo;
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-card border border-glass-border bg-glass-fill-strong p-4">
                <LogoMark className="size-9 shrink-0" />
                <div className="min-w-0">
                  <p className="t-label flex items-center gap-1.5 text-ink">
                    Clutch
                    <span className="t-caption text-success">answered</span>
                  </p>
                  <p className="t-title mt-2 text-ink">2cos(2x) &minus; sin(x)</p>
                  <p className="t-body-sm mt-2 text-ink-2">
                    Chain rule on sin(2x) gives 2cos(2x). Derivative of cos(x) is &minus;sin(x). Sum them.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="t-caption flex items-center gap-1 text-success">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden /> 99% confident
                    </span>
                    <span className="t-caption flex items-center gap-1 text-accent">
                      <Zap className="size-3.5" aria-hidden /> 0.8s
                    </span>
                    <span className="t-caption text-ink-3">Claude 3.5 Sonnet</span>
                  </div>
                </div>
              </div>
            </div>

            {/* stats panel */}
            <aside className="hidden flex-col gap-5 border-l border-divider p-5 xl:flex">
              <div className="flex flex-col items-center gap-1 text-center">
                <Ring value={100} />
                <p className="t-label text-ink">Accuracy</p>
                <p className="t-caption text-success">8/8 correct</p>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="flex items-center justify-between">
                  <span className="t-caption text-ink-3">Avg response</span>
                  <span className="t-label tabular text-ink">0.9s</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="t-caption text-ink-3">Model</span>
                  <span className="t-label text-ink">Claude</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="t-caption text-ink-3">Credits used</span>
                  <span className="t-label tabular text-ink">24 / 200</span>
                </li>
              </ul>
              <p className="t-caption flex items-center gap-1.5 rounded-field bg-glass-fill-strong px-3 py-2 text-success">
                <ShieldCheck className="size-3.5" aria-hidden /> No detection events
              </p>
            </aside>
          </div>
        </div>
        </div>

        {/* Floating chips */}
        <div aria-hidden className="pointer-events-none absolute -top-[30px] left-[9%] z-10 hidden md:block">
          <div className="bob" style={{ animationDelay: '-3.2s' }}>
            <span className="glass-chip t-label flex min-h-11 items-center gap-2.5 pl-2 pr-4 text-ink">
              <span className="grid size-7 place-items-center rounded-full bg-success text-on-accent">
                <ShieldCheck className="size-4" strokeWidth={2.6} />
              </span>
              Undetected
            </span>
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute -top-[30px] right-[7%] z-10 hidden md:block">
          <div className="bob" style={{ animationDelay: '-1.5s' }}>
            <span className="glass-chip t-label flex min-h-11 items-center gap-2.5 pl-2 pr-4 text-ink">
              <span className="grid size-7 place-items-center rounded-full bg-accent text-on-accent">
                <Zap className="size-4" strokeWidth={2.6} />
              </span>
              8/8 Correct &middot; 100%
            </span>
          </div>
        </div>
        </div>
      </ParallaxFrame>
    </div>
  )
}
