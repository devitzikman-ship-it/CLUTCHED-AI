import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { PricingGrid } from '@/components/site/pricing-grid'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Clutched AI plans starting at $4.99. Day, Week, or Month access with credits included.',
}

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="Pricing" title="Subscribe. Ask anything." lead="Pick a plan that fits your semester. Cancel anytime." />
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
