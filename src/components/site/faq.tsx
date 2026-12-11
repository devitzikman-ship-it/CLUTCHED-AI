import { faq } from '@/lib/faq'
import { Accordion } from '@/components/ui/accordion'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

const items = faq.map((f) => ({ id: f.id, title: f.q, content: f.a }))

/** Eight answers from src/lib/faq.ts. */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y relative">
      <div className="wrap-narrow">
        <SectionHead id="faq-title" eyebrow="FAQ" title="Questions, answered." lead="Install, refunds, devices and updates." />
        <Reveal className="mt-12">
          <Accordion items={items} />
        </Reveal>
      </div>
    </section>
  )
}
