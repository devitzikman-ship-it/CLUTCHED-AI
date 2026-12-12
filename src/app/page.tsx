import { Hero } from '@/components/site/hero'
import { AppWindow } from '@/components/site/app-window'
import { Cloud } from '@/components/site/cloud'
import { SectionHead } from '@/components/site/section-head'
import { Steps } from '@/components/site/steps'
import { FeatureGrid } from '@/components/site/feature-grid'
import { PricingGrid } from '@/components/site/pricing-grid'
import { Testimonials } from '@/components/site/testimonials'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'

export default function HomePage() {
  return (
    <>
      <Hero />

      <section aria-labelledby="see-title" className="relative z-10 overflow-x-clip pb-10 pt-6 md:pt-12">
        <div className="wrap">
          <SectionHead id="see-title" eyebrow="Inside the app" title="Your personal cheat code." lead="Type a question, snap a screenshot  -  get the answer before you even finish panicking." />
        </div>
        <div className="wrap relative mt-14">
          <Cloud name="e" speed={0.04} className="-left-[12%] top-[2%] z-0 w-[min(22vw,320px)] opacity-90" drift={85} />
          <Cloud name="d" speed={0.07} className="-right-[9%] top-[38%] z-0 w-[min(18vw,260px)] opacity-90" drift={70} flip />
          <div className="relative z-10">
            <AppWindow />
          </div>
          <Cloud name="c" className="-left-[10%] bottom-0 z-20 w-[min(30vw,420px)] translate-y-[44%]" drift={100} />
          <Cloud name="b" className="-right-[14%] bottom-0 z-20 w-[min(34vw,480px)] translate-y-[66%]" drift={120} delay={30} />
        </div>
      </section>

      <Steps />
      <FeatureGrid />
      <section id="pricing" aria-labelledby="pricing-title" className="section-y relative">
        <div className="wrap">
          <SectionHead id="pricing-title" eyebrow="Pricing" title="Cheaper than failing." lead="One plan, one semester saved. Your GPA will thank you later." />
          <PricingGrid />
        </div>
      </section>
      <Testimonials />
      <Faq />
      <FinalCta />
    </>
  )
}
