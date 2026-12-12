'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { DEFAULT_PACK, getPack, included, money, packs, savingFor, smartQuestions, type PackId } from '@/lib/plans'
import { burst } from '@/lib/burst'
import { cn } from '@/lib/cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'
import { useAuth } from '@/components/site/auth-provider'

function Segment({ id, selected, onSelect }: { id: PackId; selected: boolean; onSelect: (id: PackId) => void }) {
  const pack = getPack(id)
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      onClick={(e) => {
        burst(ref.current, e.clientX, e.clientY)
        onSelect(id)
      }}
      className={cn(
        'press relative flex min-h-[140px] flex-col items-start gap-1 rounded-card border p-4 text-left',
        pack.featured && 'rainbow-ring',
        selected ? 'border-transparent bg-solid text-on-solid shadow-[var(--shadow-md)]' : 'border-glass-border bg-glass-fill-strong text-ink',
      )}
    >
      <span className="t-label">{pack.name}</span>
      <span className={cn('t-caption tabular', selected ? 'text-on-solid/70' : 'text-ink-3')}>{pack.credits} credits</span>
      <span className="t-h3 tabular">{money(pack.price)}</span>
      {savingFor(pack) > 0 ? (
        <Badge tone={pack.featured ? 'accent' : 'success'} className="mt-auto">
          {savingFor(pack)}% off
        </Badge>
      ) : null}
    </button>
  )
}

export function PricingStrip() {
  const [selected, setSelected] = useState<PackId>(DEFAULT_PACK)
  const { startCheckout } = useAuth()
  const pack = getPack(selected)

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="section-y relative">
      <div className="wrap">
        <SectionHead
          id="pricing-title"
          eyebrow="Pricing"
          title="Subscribe. Ask anything."
          lead="Pick a plan that fits your semester. Cancel anytime."
        />

        <Reveal className="mx-auto mt-12 max-w-[1000px]">
          <div className="glass-panel p-4 md:p-6">
            <div className="grid grid-cols-3 gap-3" role="group" aria-label="Choose a credit pack">
              {packs.map((p) => (
                <Segment key={p.id} id={p.id} selected={p.id === selected} onSelect={setSelected} />
              ))}
            </div>

            <div className="mt-5 grid items-center gap-5 rounded-card border border-glass-border bg-glass-fill p-5 md:grid-cols-[1fr_auto] md:p-6" aria-live="polite">
              <div>
                <p className="t-title text-ink">
                  {pack.name} <span className="t-body-sm ml-1 font-normal text-ink-2">{pack.credits} credits</span>
                </p>
                <p className="t-body-sm mt-1 text-ink-2">~{smartQuestions(pack)} smart questions or {pack.credits} fast questions</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                  {included.slice(0, 3).map((item) => (
                    <li key={item} className="t-caption flex items-center gap-1.5 text-ink-2">
                      <Check className="size-3.5 text-success" strokeWidth={3} aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col items-stretch gap-2 md:items-end">
                <Button size="lg" variant="solid" onClick={() => startCheckout(pack.id)}>
                  Get {pack.credits} credits · {money(pack.price)}
                </Button>
                <Link href="/pricing" className="press t-caption hit inline-flex items-center justify-center rounded-full px-3 text-ink-2 hover:text-ink">
                  Compare all packs
                </Link>
              </div>
            </div>
          </div>
          <p className="t-body-sm mt-5 text-center text-ink-2">Cancel anytime. Credits roll over each month.</p>
        </Reveal>
      </div>
    </section>
  )
}
