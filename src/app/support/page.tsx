import type { Metadata } from 'next'
import Link from 'next/link'
import { Mail, MessageCircleQuestion, MonitorDown, UserCog } from 'lucide-react'
import { PageHero } from '@/components/site/page-hero'
import { site } from '@/lib/site'
import { Reveal } from '@/components/site/reveal'

export const metadata: Metadata = {
  title: 'Support',
  description: `Get help with ${site.name}. Email support, install guides, FAQ and account management.`,
}

const cards = [
  {
    icon: Mail,
    title: 'Email support',
    description: `Send us a message at ${site.email}. We reply within 24 hours on weekdays.`,
    href: `mailto:${site.email}`,
    label: 'Email us',
    external: true,
  },
  {
    icon: MessageCircleQuestion,
    title: 'FAQ',
    description: 'Answers to the most common questions about the app, refunds and your key.',
    href: '/pricing#faq',
    label: 'Read the FAQ',
    external: false,
  },
  {
    icon: MonitorDown,
    title: 'Install guide',
    description: 'Step-by-step instructions to download, install and activate the Mac app.',
    href: '/docs/install',
    label: 'Install guide',
    external: false,
  },
  {
    icon: UserCog,
    title: 'Account management',
    description: 'Manage your plan, license key and connected Macs from your account page.',
    href: '/account',
    label: 'Go to account',
    external: false,
  },
] as const

export default function SupportPage() {
  return (
    <>
      <PageHero eyebrow="Support" title="Need help?" lead="We are here for you. Pick the fastest path to your answer." />
      <section aria-label="Support options" className="relative z-10 -mt-12 pb-16 md:-mt-16">
        <div className="wrap">
          <ul className="grid gap-6 sm:grid-cols-2">
            {cards.map((card, i) => (
              <Reveal as="li" key={card.title} index={i}>
                <Link
                  href={card.href}
                  {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="glass-card lift flex h-full flex-col gap-4 p-6 md:p-8"
                >
                  <span className="glass-chip grid size-12 place-items-center rounded-full">
                    <card.icon className="size-5 text-accent" aria-hidden />
                  </span>
                  <h2 className="t-title text-ink">{card.title}</h2>
                  <p className="t-body-sm text-ink-2">{card.description}</p>
                  <span className="t-label mt-auto pt-2 text-accent">{card.label} &rarr;</span>
                </Link>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-12 text-center">
            <p className="t-body-sm text-ink-3">
              We typically respond within 24 hours on weekdays. For urgent issues, include &ldquo;urgent&rdquo; in your subject
              line.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
