'use client'

import { packs } from '@/lib/plans'
import { PricingCard } from '@/components/site/pricing-card'
import { Reveal } from '@/components/site/reveal'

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
    </div>
  )
}
