import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDownToLine, Cpu, HardDrive, MousePointerClick, Wifi, Zap, Apple, type LucideIcon } from 'lucide-react'
import { site } from '@/lib/site'
import { PageHero } from '@/components/site/page-hero'
import { DownloadPanel } from '@/components/site/download-panel'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Download',
  description: 'Download Clutched for Mac. Version 1.0.0. Works on Apple Silicon and Intel.',
}

const STEPS: readonly { title: string; text: string; Icon: LucideIcon }[] = [
  { title: 'Download', text: 'Grab the .dmg above.', Icon: ArrowDownToLine },
  { title: 'Install', text: 'Open it and drag Clutched Co to Applications.', Icon: MousePointerClick },
  { title: 'Go', text: 'Sign in from the menu bar and start asking.', Icon: Zap },
]

const REQUIREMENTS: readonly { label: string; value: string; Icon: LucideIcon }[] = [
  { label: 'macOS', value: `${site.minMacOS} or later`, Icon: Apple },
  { label: 'Chip', value: 'Apple Silicon or Intel (Universal)', Icon: Cpu },
  { label: 'Storage', value: '300 MB free disk space', Icon: HardDrive },
  { label: 'Connection', value: 'Internet required for AI answers', Icon: Wifi },
]

export default function DownloadPage() {
  return (
    <>
      <PageHero eyebrow={`Version ${site.version}`} title="Get Clutched." lead="One download. Works on every Mac. Ready in under a minute." />

      <section aria-label="Download" className="relative z-10 -mt-14 pb-8 md:-mt-20">
        <div className="wrap">
          <Reveal>
            <DownloadPanel />
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="install-title" className="section-y">
        <div className="wrap">
          <SectionHead id="install-title" title="Install in three steps." />
          <ol className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6">
            {STEPS.map(({ title, text, Icon }, i) => (
              <Reveal as="li" key={title} index={i}>
                <div className="glass-card lift flex h-full items-center gap-4 p-6">
                  <span className="glass-chip grid size-14 shrink-0 place-items-center rounded-full">
                    <Icon className="size-6 text-accent" aria-hidden />
                  </span>
                  <div>
                    <h3 className="t-title text-ink">
                      {i + 1}. {title}
                    </h3>
                    <p className="t-body-sm text-ink-2">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
          <div className="mt-8 flex justify-center">
            <Button asChild variant="glass" size="lg">
              <Link href="/docs/install">Read the full install guide</Link>
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="req-title" className="pb-8">
        <div className="wrap-narrow">
          <SectionHead id="req-title" title="What you need." />
          <Reveal className="mt-10">
            <ul className="glass-panel grid gap-0 divide-y divide-divider p-2 sm:grid-cols-2 sm:divide-y-0">
              {REQUIREMENTS.map(({ label, value, Icon }) => (
                <li key={label} className="flex items-center gap-4 p-4">
                  <span className="glass-chip grid size-12 shrink-0 place-items-center rounded-full">
                    <Icon className="size-5 text-ink" aria-hidden />
                  </span>
                  <p>
                    <span className="t-caption block text-ink-3">{label}</span>
                    <span className="t-label block text-ink">{value}</span>
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  )
}
