import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { PricingGrid } from '@/components/site/pricing-grid'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Credit packs for Clutched AI. Pay per question. Credits never expire. Starting at $9.99.',
}

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="Pricing" title="Buy credits. Ask anything." lead="The bigger the pack, the less you pay per question." />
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
