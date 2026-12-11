import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { CreditsGrid } from '@/components/site/credits-grid'
import { Accordion, type AccordionEntry } from '@/components/ui/accordion'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

export const metadata: Metadata = {
  title: 'Buy Credits',
  description: 'Buy credits for Clutched AI. Pay per question with no subscription required.',
}

const faqItems: readonly AccordionEntry[] = [
  {
    id: 'what',
    title: 'What are credits?',
    content:
      'Credits are the currency you spend when you ask Clutched AI a question. 1 credit gets you a fast answer. 3 credits gets you a deeper, smarter answer with more detail and step-by-step explanations.',
  },
  {
    id: 'expire',
    title: 'Do credits expire?',
    content: 'No. Your credits never expire. Use them whenever you need them, at your own pace.',
  },
  {
    id: 'refund',
    title: 'Can I get a refund?',
    content:
      'Yes. If you are not satisfied, email us within 7 days of purchase for a full refund. Unused credits will be removed from your account.',
  },
]

export default function CreditsPage() {
  return (
    <>
      <PageHero eyebrow="Credits" title="Buy Credits." lead="Pay per question. No subscription required." />
      <section aria-label="Credit packages" className="relative z-10 -mt-12 pb-8 md:-mt-16">
        <div className="wrap">
          <CreditsGrid />
        </div>
      </section>

      <section id="credits-faq" aria-labelledby="credits-faq-title" className="section-y relative">
        <div className="wrap-narrow">
          <SectionHead id="credits-faq-title" eyebrow="FAQ" title="Questions, answered." lead="Credits, refunds and how it works." />
          <Reveal className="mt-12">
            <Accordion items={faqItems} />
          </Reveal>
        </div>
      </section>
    </>
  )
}
