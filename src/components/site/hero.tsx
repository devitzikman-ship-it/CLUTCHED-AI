import type { CSSProperties } from 'react'
import Link from 'next/link'
import { ArrowDownToLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LogoMark } from '@/components/site/logo'
import { Cloud } from '@/components/site/cloud'
import { PromptCard } from '@/components/site/prompt-card'
import { Sky } from '@/components/site/sky'

/** Sky, app icon, display headline, prompt card, dual CTA and drifting clouds. Home only. */
export function Hero() {
  return (
    <section className="relative isolate flex min-h-[max(100svh,760px)] flex-col items-center overflow-x-clip pb-[clamp(120px,14vw,200px)] pt-[calc(var(--nav-h)+20px)] text-center md:pt-[calc(var(--nav-h)+8px)]">
      <Sky variant="hero" />

      <Cloud name="a" eager speed={0.05} drift={90} className="bottom-0 -left-[24%] w-[max(62vw,440px)] translate-y-[44%]" />
      <Cloud name="b" eager speed={0.08} drift={110} delay={40} className="bottom-0 -right-[20%] w-[max(56vw,400px)] translate-y-[46%]" />
      <Cloud name="c" eager speed={0.02} drift={75} delay={18} className="bottom-0 left-[30%] w-[max(30vw,220px)] translate-y-[52%]" />
      <Cloud name="d" speed={0.12} drift={65} delay={10} className="bottom-[26%] right-[5%] hidden w-[min(15vw,230px)] opacity-90 lg:block" flip />
      <Cloud name="e" speed={0.1} drift={85} delay={55} className="bottom-[34%] left-[3%] hidden w-[min(13vw,200px)] opacity-80 lg:block" />

      <div className="wrap relative z-10 flex flex-col items-center">
        <div className="rise-in">
          <div className="bob">
            <div
              className="logo-float logo-sheen relative size-[104px] [filter:drop-shadow(0_14px_24px_color-mix(in_srgb,var(--brand-violet)_38%,transparent))] md:size-[132px]"
              style={{ '--logo-mask': "url('/brand/logo-768.webp')" } as CSSProperties}
            >
              <LogoMark large priority className="size-full" />
            </div>
          </div>
        </div>

        <h1 className="t-display rise-in mt-5 max-w-[20ch] md:mt-6 lg:max-w-none" style={{ animationDelay: '60ms' }}>
          AI that takes the exam with you.
        </h1>

        <p className="t-lead rise-in mt-4 max-w-[46ch] text-ink-2 md:mt-5" style={{ animationDelay: '140ms' }}>
          An invisible overlay that floats above LockDown Browser. Ask anything. Get instant answers. Completely undetectable.
        </p>

        <div className="rise-in mt-8 w-full max-w-[720px] md:mt-9" style={{ animationDelay: '220ms' }}>
          <PromptCard />
        </div>

        <div className="rise-in mt-7 flex flex-col items-center gap-3" style={{ animationDelay: '300ms' }}>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="ring">
              <Link href="/download">
                <ArrowDownToLine className="size-5" aria-hidden />
                Download for Mac
              </Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link href="/pricing">See pricing</Link>
            </Button>
          </div>
          <p className="t-caption text-ink-2">macOS 13 or newer. Pay per question. Credits start at $9.99.</p>
        </div>
      </div>
    </section>
  )
}
