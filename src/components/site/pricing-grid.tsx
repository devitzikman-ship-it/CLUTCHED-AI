'use client'

import { packs } from '@/lib/plans'
import { PricingCard } from '@/components/site/pricing-card'
import { Reveal } from '@/components/site/reveal'
import { LogoMark } from '@/components/site/logo'

export function PricingGrid() {
  return (
    <div>
      <h2 className="sr-only">Credit packs</h2>

      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:items-stretch lg:gap-5">
        {[packs[0], packs[2], packs[1]].filter(Boolean).map((pack, i) => (
          <Reveal as="li" key={pack!.id} index={i} className="min-w-0">
            <PricingCard pack={pack!} />
          </Reveal>
        ))}
      </ul>

      <div className="mt-14 flex flex-col items-center gap-4 text-center">
        <LogoMark className="size-12 opacity-70" />
        <p className="t-h3 text-ink">Pick your window. Ace every exam.</p>
        <p className="t-body-sm mt-1 max-w-[42ch] text-ink-2">
          Every plan includes credits. Run out? Buy add-on packs instantly.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <span className="glass-chip inline-flex items-center gap-2 px-4 py-2 text-ink-2">
            <span className="inline-block size-2 rounded-full bg-success" /> Fast mode · 1 credit
          </span>
          <span className="glass-chip inline-flex items-center gap-2 px-4 py-2 text-ink-2">
            <span className="inline-block size-2 rounded-full bg-accent" /> Smart mode · 3 credits
          </span>
        </div>
      </div>
    </div>
  )
}
