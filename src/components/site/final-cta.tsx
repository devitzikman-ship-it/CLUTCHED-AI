import Link from 'next/link'
import { ArrowDownToLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Cloud } from '@/components/site/cloud'
import { Reveal } from '@/components/site/reveal'

/** Last section on Home. Panel glass band with clouds, headline and the dual CTA. */
export function FinalCta() {
  return (
    <section aria-labelledby="final-title" className="relative pb-6 pt-8">
      <div className="wrap">
        <Reveal>
          <div className="glass-panel relative isolate overflow-hidden px-6 py-16 text-center md:px-12 md:py-24">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--c-horizon-1),var(--c-horizon-3))] opacity-70"
            />
            <Cloud name="c" className="-left-[8%] -bottom-[16%] w-[min(52%,520px)]" drift={80} />
            <Cloud name="b" className="-right-[10%] -bottom-[22%] w-[min(60%,640px)]" drift={95} delay={30} />
            <div className="relative z-10 flex flex-col items-center">
              <h2 id="final-title" className="t-display max-w-[14ch]">
                Never fail another exam.
              </h2>
              <p className="t-lead mt-5 max-w-[34ch] text-ink-2">Download Clutched AI. Have AI by your side on test day.</p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" variant="solid">
                  <Link href="/download">
                    <ArrowDownToLine className="size-5" aria-hidden />
                    Download for Mac
                  </Link>
                </Button>
                <Button asChild size="lg" variant="glass">
                  <Link href="/pricing">See pricing</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
