import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/site/page-hero'
import { FinalCta } from '@/components/site/final-cta'
import { Faq } from '@/components/site/faq'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/site/reveal'

export const metadata: Metadata = {
  title: 'Clutched Auto  -  AI That Does Your Homework',
  description: 'Chrome extension that auto-completes Canvas, Edgenuity, Blackboard & every online course. Auto-answer quizzes, skip videos, submit assignments. Undetectable.',
  openGraph: {
    title: 'Clutched Auto  -  AI That Does Your Homework',
    description: 'Chrome extension that auto-completes any online course. Quizzes, assignments, entire semesters  -  done automatically.',
  },
}

const FEATURES = [
  { icon: '⚡', title: 'Auto-Answer Everything', desc: 'Quizzes, assignments, discussion posts  -  answered instantly with built-in humanizer so nothing sounds like AI.' },
  { icon: '🎬', title: 'Skip Videos Automatically', desc: 'Edgenuity videos? Canvas lectures? Auto-skipped. Life is too short to watch a 45-minute video on the water cycle.' },
  { icon: '🧠', title: 'Gets Smarter Over Time', desc: 'Every answer gets cached. The more students use Clutched, the faster and more accurate it gets. Network effect goes crazy.' },
  { icon: '📱', title: 'SMS Bot  -  Text Us Your Work', desc: 'Text our number "do my canvas homework" and go to sleep. Wake up to a "done ✅" text. We literally do it for you.' },
  { icon: '🔒', title: 'Encrypted Vault', desc: 'Your school passwords stored with military-grade encryption. We never see them. Connect once, autopilot forever.' },
  { icon: '📧', title: 'Email Your Teachers', desc: '"Hey can you email my professor saying I\'m sick?" Done. AI drafts it, sends it, handles it. You\'re welcome.' },
  { icon: '📊', title: 'Deadline Monitor', desc: 'Connects to Canvas API and texts you when assignments are due. "You have calc hw due in 3 hours  -  want me to do it?" Yes.' },
  { icon: '🎯', title: 'Smartness Slider', desc: 'Set how smart your answers should sound. Slide it down for C-student vibes, slide it up for valedictorian mode.' },
]

const PLATFORMS = [
  'Canvas', 'Edgenuity', 'Blackboard', 'Google Classroom', 'Schoology', 'McGraw Hill',
  'Pearson', 'Cengage', 'WebAssign', 'MyMathLab', 'Coursera', 'Khan Academy',
  'ASU', 'NYU', 'Any University LMS',
]

export default function AutoPage() {
  return (
    <>
      <PageHero
        eyebrow="Clutched Auto"
        title="Homework? Never heard of it."
        lead="A Chrome extension that auto-completes every online course. Install it, turn it on, go live your life."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="ring">
            <Link href="/signup">Get Clutched Auto</Link>
          </Button>
          <Button asChild size="lg" variant="glass">
            <Link href="/pricing">See pricing</Link>
          </Button>
        </div>
      </PageHero>

      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} index={i}>
                <div className="glass-card flex h-full flex-col gap-3 p-6">
                  <span className="text-2xl">{f.icon}</span>
                  <h3 className="t-h3 text-ink">{f.title}</h3>
                  <p className="t-body-sm text-ink-3">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y relative z-10">
        <div className="wrap text-center">
          <Badge tone="glass" className="mb-5">Works everywhere</Badge>
          <h2 className="t-h1 mx-auto max-w-[18ch]">Every platform. Every course. Every time.</h2>
          <p className="t-lead mx-auto mt-4 max-w-[40ch] text-ink-2">
            If it runs in a browser, Clutched Auto works on it. Period.
          </p>
          <div className="mx-auto mt-8 flex max-w-[640px] flex-wrap justify-center gap-2">
            {PLATFORMS.map(p => (
              <span key={p} className="glass-chip t-label inline-flex items-center px-4 py-2">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="glass-panel mx-auto max-w-[720px] p-8 text-center md:p-12">
            <h2 className="t-h2 text-ink">How it works</h2>
            <div className="mt-8 flex flex-col gap-6 text-left">
              {[
                { step: '1', title: 'Install the extension', desc: 'Two clicks. Chrome Web Store → Add to Chrome → Done.' },
                { step: '2', title: 'Sign in to Clutched', desc: 'Same account as the Mac app. One login, everything connected.' },
                { step: '3', title: 'Open your course', desc: 'Canvas, Edgenuity, whatever. Clutched Auto detects the platform instantly.' },
                { step: '4', title: 'Hit Start', desc: 'That\'s it. Auto answers quizzes, skips videos, advances lessons. You go do literally anything else.' },
              ].map(s => (
                <div key={s.step} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-violet to-brand-cyan text-sm font-bold text-on-accent">{s.step}</span>
                  <div>
                    <h3 className="t-h3 text-ink">{s.title}</h3>
                    <p className="t-body-sm mt-1 text-ink-3">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Faq />
      <FinalCta />
    </>
  )
}
