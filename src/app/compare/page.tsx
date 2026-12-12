import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { Badge } from '@/components/ui/badge'

export const metadata: Metadata = {
  title: 'Clutched vs Competitors  -  Why Students Switch',
  description: 'See how Clutched compares to MonsterBrowser, EdgePro, Brainly, Chegg, and Course Hero. More features, better AI, completely undetectable.',
}

const COMPETITORS = [
  { slug: 'monsterbrowser', name: 'MonsterBrowser', status: 'Shut down', statusColor: 'text-danger', desc: 'Was a proctoring bypass tool. Got caught, shut down. Clutched is still here.' },
  { slug: 'edgepro', name: 'EdgePro / EdgyPro', status: 'Limited', statusColor: 'text-warn', desc: 'Only works on Edgenuity. Clutched Auto works on every platform.' },
  { slug: 'brainly', name: 'Brainly', status: 'Manual', statusColor: 'text-warn', desc: 'You search for answers manually. Clutched does it automatically, mid-exam.' },
  { slug: 'chegg', name: 'Chegg', status: 'Detectable', statusColor: 'text-danger', desc: 'Professors check Chegg answers. Clutched humanizes everything  -  undetectable.' },
  { slug: 'coursehero', name: 'Course Hero', status: 'Expensive', statusColor: 'text-warn', desc: '$40/month for copy-paste answers that get flagged. Clutched is smarter and cheaper.' },
]

export default function ComparePage() {
  return (
    <>
      <PageHero
        eyebrow="Comparisons"
        title="They couldn't keep up."
        lead="Other tools got shut down, got detected, or just never worked right. Clutched is built different."
      />
      <section className="relative z-10 -mt-8 pb-20">
        <div className="wrap">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMPETITORS.map((c, i) => (
              <Reveal key={c.slug} index={i}>
                <Link href={`/compare/${c.slug}`} className="glass-card group flex h-full flex-col gap-3 p-6 transition-transform hover:scale-[1.02] active:scale-[0.98]">
                  <div className="flex items-center justify-between">
                    <h3 className="t-h3 text-ink">{c.name}</h3>
                    <Badge tone="glass" className={c.statusColor}>{c.status}</Badge>
                  </div>
                  <p className="t-body-sm flex-1 text-ink-3">{c.desc}</p>
                  <span className="t-label text-accent group-hover:underline">See full comparison &rarr;</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
