import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowDownToLine, FolderOpen, MousePointerClick, Shield, Eye, Sparkles,
  Monitor, AlertTriangle, RefreshCw, KeyRound, MessageSquare,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { site } from '@/lib/site'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Install guide',
  description: 'Install Clutched Co on your Mac in six steps. Takes about a minute.',
}

const STEPS: readonly { title: string; text: string; detail: string; Icon: LucideIcon }[] = [
  {
    title: 'Download the .dmg',
    text: 'Click the download button on the site or in your account.',
    detail: 'The file is called ClutchedCo.dmg  -  it\'s a small download, under 1 MB. Your browser may ask you to confirm.',
    Icon: ArrowDownToLine,
  },
  {
    title: 'Open & drag to Applications',
    text: 'Double-click the .dmg to open it. Drag Clutched Co into your Applications folder.',
    detail: 'If macOS warns that it\'s from an unidentified developer, right-click the app → Open, then click Open again. You only need to do this once.',
    Icon: FolderOpen,
  },
  {
    title: 'Launch the app',
    text: 'Open Clutched Co from Applications. Look for the eye icon in your menu bar.',
    detail: 'The app runs in the background  -  there\'s no Dock icon. After first launch, it moves itself to a secure location and auto-starts every time you log in. You\'ll never need to find the file again.',
    Icon: MousePointerClick,
  },
  {
    title: 'Grant Screen Recording',
    text: 'macOS will ask for Screen Recording permission. This lets the AI read your screen.',
    detail: 'Go to System Settings → Privacy & Security → Screen Recording and toggle it on. You may need to restart the app after granting this.',
    Icon: Shield,
  },
  {
    title: 'Sign in',
    text: 'Click the eye icon in your menu bar and sign in with your account.',
    detail: 'Use the same phone number or email you used on the site. If you haven\'t picked a plan yet, you\'ll be redirected to choose one.',
    Icon: Eye,
  },
  {
    title: 'You\'re ready',
    text: 'Toggle the overlay with the menu bar icon or your hotkey. Ask anything during your exam.',
    detail: 'The overlay stays on top of everything  -  including LockDown Browser. Highlight a question, hit your hotkey, and get an instant answer. Fully invisible to screen capture and proctoring software.',
    Icon: Sparkles,
  },
]

const FIXES = [
  {
    id: 'blocked',
    title: '"macOS cannot verify the developer"',
    content: 'Right-click the app and choose Open. Then click Open in the dialog. Alternatively, go to System Settings → Privacy & Security and click "Open Anyway" next to Clutched Co.',
  },
  {
    id: 'menu-bar',
    title: 'I can\'t find the app after installing',
    content: 'Clutched Co runs in the menu bar  -  look for the eye icon in the top right of your screen, near the clock. The app has no Dock icon. If you don\'t see it, the app may still be loading; give it a few seconds.',
  },
  {
    id: 'screen-recording',
    title: 'Screen Recording permission isn\'t working',
    content: 'Open System Settings → Privacy & Security → Screen Recording. Toggle Clutched Co off, then on again. If it doesn\'t appear in the list, restart the app. You may need to restart your Mac after granting permission.',
  },
  {
    id: 'restart',
    title: 'Where did the app go? I can\'t find the file',
    content: 'That\'s by design  -  the app hides itself for security. It auto-starts every time you log in, so you never need to find the file. Just look for the eye icon in your menu bar. If you restarted and don\'t see it, give it 10 seconds to launch.',
  },
  {
    id: 'code',
    title: 'The verification code never arrives',
    content: 'Wait a minute, then tap Resend. Double-check the phone number for typos. You can also sign in with email instead.',
  },
  {
    id: 'update',
    title: 'How do I update the app?',
    content: 'Download the latest .dmg from the site and repeat the install. Your account and settings carry over automatically.',
  },
] as const

export default function InstallDocsPage() {
  return (
    <>
      <PageHero eyebrow="Install guide" title="Up and running in 60 seconds." lead="One download. Works on every Mac. No configuration needed." />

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
                      <span className="line-clamp-1">{s.title}</span>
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
            <ol className="grid gap-6 md:gap-8">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title}>
                  <article id={`step-${i + 1}`} className="glass-card p-6 md:p-8">
                    <div className="flex items-start gap-4">
                      <span className="glass-chip grid size-14 shrink-0 place-items-center rounded-full">
                        <s.Icon className="size-6 text-accent" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <span className="t-numeral tabular text-accent">{i + 1}</span>
                        <h2 className="t-h3 mt-1">{s.title}</h2>
                        <p className="t-body mt-3 text-ink-2">{s.text}</p>
                        <p className="t-body-sm mt-3 rounded-field border border-glass-border bg-glass-fill-strong p-4 text-ink-2">{s.detail}</p>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ol>

            <div id="fixes" className="mt-20">
              <SectionHead title="Something not working?" lead="Quick fixes for the most common issues." />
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
