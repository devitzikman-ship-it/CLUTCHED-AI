import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { PricingGrid } from '@/components/site/pricing-grid'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Monthly plans for Clutched AI. AI study help starting at $9.99/mo. Cancel anytime.',
}

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="Pricing" title="Pick a plan. Ace every exam." lead="Monthly subscriptions with credits that refresh. Cancel anytime." />
      <section aria-label="Credit packs" className="relative z-10 -mt-12 pb-8 md:-mt-16">
        <div className="wrap">
          <PricingGrid />
        </div>
      </section>
      <Faq />
      <FinalCta />
    </>
  )
}
