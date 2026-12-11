'use client'

import { packs } from '@/lib/plans'
import { PricingCard } from '@/components/site/pricing-card'
import { Reveal } from '@/components/site/reveal'

export function CreditsGrid() {
  return (
    <ul className="grid gap-6 sm:grid-cols-3">
      {packs.map((pack, i) => (
        <Reveal as="li" key={pack.id} index={i} className="min-w-0">
          <PricingCard pack={pack} />
        </Reveal>
      ))}
    </ul>
  )
}
