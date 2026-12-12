import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { SignupForm } from '@/components/site/signup-form'

export const metadata: Metadata = {
  title: 'Sign Up  -  Start Crushing School',
  description: 'Create your Clutched account in 10 seconds. Get instant access to the AI exam overlay and homework automation extension.',
}

export default function SignupPage() {
  return (
    <>
      <PageHero
        eyebrow="Get started"
        title="Your GPA's about to go crazy."
        lead="Create an account, pick a plan, start winning. Takes 10 seconds."
      />
      <section className="relative z-10 -mt-12 pb-20">
        <div className="wrap flex justify-center">
          <SignupForm />
        </div>
      </section>
    </>
  )
}
