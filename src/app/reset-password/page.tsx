import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { ResetPasswordForm } from '@/components/site/reset-password-form'

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Reset your Clutched AI password. We will send a link to your email.',
  robots: { index: false },
}

export default function ResetPasswordPage() {
  return (
    <>
      <PageHero eyebrow="Account" title="Reset your password." lead="We will send a link to your email." />
      <section aria-label="Password reset" className="relative z-10 -mt-12 pb-16 md:-mt-16">
        <div className="wrap-narrow">
          <div className="glass-card mx-auto max-w-md p-6 md:p-8">
            <ResetPasswordForm />
          </div>
        </div>
      </section>
    </>
  )
}
