import type { Metadata } from 'next'
import { PageHero } from '@/components/site/page-hero'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `Privacy Policy for ${site.name}. How we collect, use and protect your data.`,
}

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy." lead="Last updated December 10, 2026." />
      <section aria-label="Privacy Policy" className="relative z-10 -mt-12 pb-16 md:-mt-16">
        <div className="wrap-narrow">
          <div className="glass-panel prose px-6 py-10 md:px-12 md:py-14">
            <h2 className="t-h3 text-ink">1. Data We Collect</h2>
            <p className="t-body text-ink-2">When you use {site.name}, we may collect:</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-6 text-ink-2">
              <li className="t-body">
                <strong className="text-ink">Account information</strong> &mdash; your phone number and/or email address, used to
                create and secure your account.
              </li>
              <li className="t-body">
                <strong className="text-ink">Payment information</strong> &mdash; processed securely by Stripe. We never store your
                full card number.
              </li>
              <li className="t-body">
                <strong className="text-ink">Usage data</strong> &mdash; which features you use, session duration, practice scores
                and study patterns. This helps us improve the app.
              </li>
              <li className="t-body">
                <strong className="text-ink">Content you upload</strong> &mdash; notes, documents or other materials you share with
                the app to generate flashcards and practice questions.
              </li>
              <li className="t-body">
                <strong className="text-ink">Device information</strong> &mdash; Mac model, macOS version and app version, used for
                compatibility and debugging.
              </li>
            </ul>

            <h2 className="t-h3 mt-10 text-ink">2. How We Use Your Data</h2>
            <p className="t-body text-ink-2">We use the data we collect to:</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-6 text-ink-2">
              <li className="t-body">Provide, maintain and improve the Service.</li>
              <li className="t-body">Process payments and manage your subscription.</li>
              <li className="t-body">Send transactional messages (verification codes, receipts, key delivery).</li>
              <li className="t-body">Generate AI-powered study materials from your uploads.</li>
              <li className="t-body">Detect and prevent fraud or abuse.</li>
            </ul>

            <h2 className="t-h3 mt-10 text-ink">3. Third-Party Services</h2>
            <p className="t-body text-ink-2">We share data with the following providers, only as needed to run the Service:</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-6 text-ink-2">
              <li className="t-body">
                <strong className="text-ink">Stripe</strong> &mdash; payment processing. See{' '}
                <a href="https://stripe.com/privacy" className="text-accent hover:underline" target="_blank" rel="noopener noreferrer">
                  Stripe&rsquo;s Privacy Policy
                </a>
                .
              </li>
              <li className="t-body">
                <strong className="text-ink">Supabase</strong> &mdash; authentication and database hosting.
              </li>
              <li className="t-body">
                <strong className="text-ink">Anthropic</strong> &mdash; AI processing for explanations and practice content. Your
                uploads may be sent to Anthropic&rsquo;s API to generate responses. Anthropic does not use your data to train
                models.
              </li>
              <li className="t-body">
                <strong className="text-ink">Twilio</strong> &mdash; SMS delivery for phone verification codes.
              </li>
              <li className="t-body">
                <strong className="text-ink">Resend</strong> &mdash; transactional email delivery.
              </li>
            </ul>
            <p className="t-body mt-3 text-ink-2">We do not sell your personal data to anyone.</p>

            <h2 className="t-h3 mt-10 text-ink">4. Data Retention</h2>
            <p className="t-body text-ink-2">
              We keep your account data for as long as your account is active. Usage data is retained for up to 24 months to
              improve the Service. Uploaded content is processed in real time and not stored beyond the duration of your session,
              unless you explicitly save it. When you delete your account, we remove your personal data within 30 days.
            </p>

            <h2 className="t-h3 mt-10 text-ink">5. Your Rights</h2>
            <p className="t-body text-ink-2">You have the right to:</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-6 text-ink-2">
              <li className="t-body">
                <strong className="text-ink">Access</strong> &mdash; request a copy of the personal data we hold about you.
              </li>
              <li className="t-body">
                <strong className="text-ink">Deletion</strong> &mdash; ask us to delete your account and personal data.
              </li>
              <li className="t-body">
                <strong className="text-ink">Export</strong> &mdash; receive your data in a portable format.
              </li>
              <li className="t-body">
                <strong className="text-ink">Correction</strong> &mdash; update inaccurate information on your Account page.
              </li>
            </ul>
            <p className="t-body mt-3 text-ink-2">
              To exercise any of these rights, email{' '}
              <a href={`mailto:${site.email}`} className="text-accent hover:underline">
                {site.email}
              </a>
              . We respond within 30 days.
            </p>

            <h2 className="t-h3 mt-10 text-ink">6. Cookies</h2>
            <p className="t-body text-ink-2">
              The {site.name} website uses essential cookies for authentication and session management. We do not use advertising or
              tracking cookies. The Mac app does not use cookies.
            </p>

            <h2 className="t-h3 mt-10 text-ink">7. Children&rsquo;s Privacy</h2>
            <p className="t-body text-ink-2">
              {site.name} is not directed at children under 13. We do not knowingly collect data from anyone under 13. If you
              believe a child under 13 has provided us with personal information, contact us and we will delete it promptly.
            </p>

            <h2 className="t-h3 mt-10 text-ink">8. Changes to This Policy</h2>
            <p className="t-body text-ink-2">
              We may update this Privacy Policy from time to time. We will notify you of material changes by posting the new policy
              on this page and updating the date at the top.
            </p>

            <h2 className="t-h3 mt-10 text-ink">9. Contact</h2>
            <p className="t-body text-ink-2">
              Questions about your privacy? Email us at{' '}
              <a href={`mailto:${site.email}`} className="text-accent hover:underline">
                {site.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
