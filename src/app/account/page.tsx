import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PageHero } from '@/components/site/page-hero'
import { AccountPanel } from '@/components/site/account-panel'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Account',
  description: 'Manage your Clutched AI key, plan and Macs.',
  robots: { index: false },
}

export default function AccountPage() {
  return (
    <>
      <PageHero eyebrow="Account" title="Your account." lead="Your key, your plan and your Macs." />
      <section aria-label="Account details" className="relative z-10 -mt-12 min-h-[100svh] pb-8 md:-mt-16">
        <div className="wrap-narrow">
          <Suspense fallback={<Skeleton className="h-64 rounded-panel" />}>
            <AccountPanel />
          </Suspense>
        </div>
      </section>
    </>
  )
}
