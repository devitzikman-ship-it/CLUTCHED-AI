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
        {packs.map((pack, i) => (
          <Reveal as="li" key={pack.id} index={i} className="min-w-0">
            <PricingCard pack={pack} />
          </Reveal>
        ))}
      </ul>

      <div className="mt-10 flex flex-col items-center gap-3 text-center">
        <LogoMark className="size-8 opacity-60" />
        <p className="t-title text-ink">Credits never expire. Buy more anytime.</p>
        <p className="t-body-sm text-ink-2">
          Fast mode uses 1 credit per question. Smart mode uses 3.
        </p>
      </div>
    </div>
  )
}
