import Link from 'next/link'
import { site } from '@/lib/site'
import { Logo } from '@/components/site/logo'

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/#features', label: 'Features' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/credits', label: 'Buy Credits' },
      { href: '/download', label: 'Download' },
      { href: '/changelog', label: 'Changelog' },
    ],
  },
  {
    title: 'Help',
    links: [
      { href: '/support', label: 'Support' },
      { href: '/docs/install', label: 'Install guide' },
      { href: '/account', label: 'Account' },
      { href: '/pricing#faq', label: 'FAQ' },
      { href: `mailto:${site.email}`, label: 'Contact us' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/terms', label: 'Terms of Service' },
      { href: '/privacy', label: 'Privacy Policy' },
    ],
  },
] as const

const linkClass = 'press t-body-sm inline-flex min-h-11 items-center text-ink-2 hover:text-ink'

export function Footer() {
  return (
    <footer className="relative mt-[var(--section-y)] pb-6">
      <div className="wrap">
        <div className="glass-panel relative overflow-hidden px-6 pb-10 pt-10 md:px-12 md:pt-14">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_0.8fr]">
            <div className="flex max-w-sm flex-col gap-4">
              <Logo />
              <p className="t-body-sm text-ink-2">{site.tagline} Practice exams, instant answers and a plan that fits your week.</p>
              <p className="t-caption text-ink-3">Made for the Mac. Built for exam season.</p>
            </div>
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="t-micro mb-2 text-ink-3">{col.title}</h2>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className={linkClass}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Decorative. Drawn by a pseudo element so it is not read as page text. */}
          <div aria-hidden data-word="Clutched" className="footer-word t-display pointer-events-none mt-10 select-none text-center text-[clamp(3.5rem,17vw,13rem)] leading-[0.8] text-ink/[0.07]" />
        </div>
        <p className="t-caption mt-5 text-center text-ink-3">© 2026 Clutched AI. All rights reserved.</p>
      </div>
    </footer>
  )
}
