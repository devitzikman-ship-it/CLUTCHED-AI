import { ArrowDownToLine, ArrowRight, MousePointerClick, Zap, type LucideIcon } from 'lucide-react'
import { site } from '@/lib/site'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

const STEPS: readonly { n: string; title: string; text: string; Icon: LucideIcon }[] = [
  { n: '1', title: 'Download', text: `Grab the .dmg. It is ${site.dmgSize}.`, Icon: ArrowDownToLine },
  { n: '2', title: 'Open', text: 'Drag Clutched AI into Applications.', Icon: MousePointerClick },
  { n: '3', title: 'Go', text: 'Hit the hotkey during your exam. Clutch appears.', Icon: Zap },
]

/** Download, Open, Go. Home only. */
export function Steps() {
  return (
    <section id="how" aria-labelledby="how-title" className="section-y relative">
      <div className="wrap">
        <SectionHead id="how-title" eyebrow="Setup" title="Ready in one minute." lead="Three steps. Then it is exam time." />
        <ol className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {STEPS.map(({ n, title, text, Icon }, i) => (
            <Reveal as="li" key={title} index={i} className="relative">
              <div className="glass-card lift relative h-full overflow-hidden p-7">
                <span
                  aria-hidden
                  className="t-numeral pointer-events-none absolute -right-1 -top-3 select-none text-[9rem] leading-none text-ink/[0.06]"
                >
                  {n}
                </span>
                <span className="glass-chip grid size-16 place-items-center rounded-full">
                  <Icon className="size-7 text-accent" strokeWidth={2.2} aria-hidden />
                </span>
                <p className="t-micro mt-6 text-ink-3">Step {n}</p>
                <h3 className="t-h3 mt-1">{title}</h3>
                <p className="t-body mt-2 text-ink-2">{text}</p>
              </div>
              {i < STEPS.length - 1 ? (
                <ArrowRight
                  aria-hidden
                  className="absolute -right-[22px] top-1/2 z-10 hidden size-5 -translate-y-1/2 text-ink-3 md:block"
                />
              ) : null}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
