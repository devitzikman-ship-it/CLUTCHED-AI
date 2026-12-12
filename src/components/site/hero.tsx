import type { CSSProperties } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { DownloadButton } from '@/components/site/download-button'
import { LogoMark } from '@/components/site/logo'
import { Cloud } from '@/components/site/cloud'
import { PromptCard } from '@/components/site/prompt-card'
import { Sky } from '@/components/site/sky'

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
          Your AI that actually does school for you.
        </h1>

        <p className="t-lead rise-in mt-4 max-w-[46ch] text-ink-2 md:mt-5" style={{ animationDelay: '140ms' }}>
          Exams, homework, quizzes, entire courses  -  while you do literally anything else. Undetected. Unmatched. Unfair advantage.
        </p>

        <div className="rise-in mt-8 flex flex-wrap justify-center gap-3 md:mt-9" style={{ animationDelay: '220ms' }}>
          <PathCard
            icon={
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            }
            title="Exams"
            desc="Invisible overlay that floats above proctored browsers"
            href="/download"
            cta="Download for Mac"
            gradient="from-brand-violet to-brand-cyan"
          />
          <PathCard
            icon={
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            }
            title="Homework"
            desc="Chrome extension that auto-completes any online course"
            href="/auto"
            cta="Get the extension"
            gradient="from-brand-cyan to-brand-pink"
          />
        </div>

        <div className="rise-in mt-10 w-full max-w-[720px]" style={{ animationDelay: '300ms' }}>
          <PromptCard />
        </div>

        <div className="rise-in mt-7 flex flex-col items-center gap-3" style={{ animationDelay: '380ms' }}>
          <div className="flex flex-wrap justify-center gap-3">
            <DownloadButton variant="ring" />
            <Button asChild size="lg" variant="glass">
              <Link href="/pricing">See pricing</Link>
            </Button>
          </div>
          <p className="t-caption text-ink-2">Works on Mac &middot; Chrome extension on any OS &middot; Plans from $4.99/day &middot; Your GPA&apos;s new best friend</p>
        </div>
      </div>
    </section>
  )
}

function PathCard({ icon, title, desc, href, cta, gradient }: {
  icon: React.ReactNode
  title: string
  desc: string
  href: string
  cta: string
  gradient: string
}) {
  return (
    <Link
      href={href}
      className="group glass-card flex w-full max-w-[320px] flex-col items-start gap-3 p-5 text-left transition-transform hover:scale-[1.03] active:scale-[0.98] md:w-[280px]"
    >
      <div className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-on-accent shadow-lg`}>
        {icon}
      </div>
      <div>
        <h2 className="t-h3 text-ink">{title}</h2>
        <p className="t-body mt-1 text-ink-3">{desc}</p>
      </div>
      <span className="t-label mt-auto text-brand-cyan group-hover:underline">{cta} &rarr;</span>
    </Link>
  )
}
