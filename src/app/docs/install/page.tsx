import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/lib/site'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { ScreenshotPlaceholder } from '@/components/site/screenshot-placeholder'
import { SectionHead } from '@/components/site/section-head'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Install guide',
  description: 'Install Clutched AI on your Mac in six steps.',
}

const STEPS = [
  { title: 'Download the installer', text: 'Get the .dmg from the download page. It is about 86 MB.', shot: 'The download page' },
  { title: 'Open the .dmg', text: 'Double click the file in your Downloads folder.', shot: 'The disk image window' },
  { title: 'Drag to Applications', text: 'Drag the Clutched AI icon onto the Applications folder.', shot: 'Dragging the icon' },
  { title: 'Open the app', text: 'Open Clutched AI from Applications. If macOS asks, click Open.', shot: 'The first launch prompt' },
  { title: 'Sign in', text: 'Use the same phone number you used on the site.', shot: 'The sign in screen' },
  { title: 'Paste your key', text: 'Paste the key from your text or email. You are ready.', shot: 'The key field' },
] as const

const FIXES = [
  {
    id: 'blocked',
    title: 'macOS says the app cannot be opened',
    content: 'Open System Settings, then Privacy and Security. Click Open Anyway next to Clutched AI.',
  },
  {
    id: 'key',
    title: 'My key will not activate',
    content: 'Check for typos. Keys have four groups of four characters. Still stuck? Email us and we will fix it.',
  },
  {
    id: 'code',
    title: 'The text code never arrives',
    content: 'Wait a minute, then tap Resend. Check the number for typos. You can also sign in with email.',
  },
  {
    id: 'update',
    title: 'The app says an update is ready',
    content: 'Restart Clutched AI when it asks. Your key and progress carry over.',
  },
] as const

export default function InstallDocsPage() {
  return (
    <>
      <PageHero eyebrow="Install guide" title="Install in six steps." lead="Takes about a minute on any Mac." />

      <section aria-label="Steps" className="relative z-10 -mt-12 pb-8 md:-mt-16">
        <div className="wrap grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="glass-card sticky top-[calc(var(--nav-h)+16px)] p-3">
              <p className="t-micro px-3 pb-2 pt-1 text-ink-3">On this page</p>
              <ol>
                {STEPS.map((s, i) => (
                  <li key={s.title}>
                    <a href={`#step-${i + 1}`} className="press t-body-sm flex min-h-11 items-center gap-3 rounded-field px-3 text-ink-2 hover:bg-glass-fill-strong hover:text-ink">
                      <span className="tabular t-caption grid size-6 place-items-center rounded-full bg-divider text-ink">{i + 1}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#fixes" className="press t-body-sm flex min-h-11 items-center gap-3 rounded-field px-3 text-ink-2 hover:bg-glass-fill-strong hover:text-ink">
                    <span className="t-caption grid size-6 place-items-center rounded-full bg-divider text-ink">?</span>
                    Troubleshooting
                  </a>
                </li>
              </ol>
            </div>
          </nav>

          <div>
            <ol className="grid gap-8 md:gap-10">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title}>
                  <article id={`step-${i + 1}`} className="grid gap-5 md:grid-cols-[1fr_1.15fr] md:items-center md:gap-8">
                    <div>
                      <span className="t-numeral tabular text-accent">{i + 1}</span>
                      <h2 className="t-h3 mt-1">{s.title}</h2>
                      <p className="t-body mt-3 text-ink-2">{s.text}</p>
                    </div>
                    <ScreenshotPlaceholder step={i + 1} label={s.shot} />
                  </article>
                </Reveal>
              ))}
            </ol>

            <div id="fixes" className="mt-20">
              <SectionHead title="Something stuck?" lead="Quick fixes for the usual snags." />
              <Reveal className="mt-10">
                <Accordion items={FIXES} />
              </Reveal>
            </div>

            <div className="glass-panel mt-16 flex flex-col items-center gap-5 p-8 text-center md:p-10">
              <h2 className="t-h3">Need a hand?</h2>
              <p className="t-body-sm max-w-[36ch] text-ink-2">Email us. A real person writes back.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild size="lg">
                  <a href={`mailto:${site.email}`}>Email support</a>
                </Button>
                <Button asChild size="lg" variant="glass">
                  <Link href="/download">Back to download</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
