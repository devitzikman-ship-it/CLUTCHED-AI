import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { ChangelogList } from '@/components/site/changelog-list'

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'Every Clutched AI release, newest first.',
}

export default function ChangelogPage() {
  return (
    <>
      <PageHero eyebrow="Changelog" title="What is new." lead="Every release, newest first." />
      <section aria-label="Releases" className="relative z-10 -mt-12 pb-8 md:-mt-16">
        <div className="wrap" style={{ maxWidth: 'min(100% - 2 * var(--gutter), 920px)' }}>
          <ChangelogList />
        </div>
      </section>
    </>
  )
}
