import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/site/page-hero'
import { FinalCta } from '@/components/site/final-cta'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, X as XIcon, Minus } from 'lucide-react'

type Competitor = {
  name: string
  tagline: string
  lead: string
  status: string
  story: string
  features: { name: string; clutched: 'yes' | 'no' | 'partial'; them: 'yes' | 'no' | 'partial' }[]
  whySwitch: string[]
}

const DATA: Record<string, Competitor> = {
  monsterbrowser: {
    name: 'MonsterBrowser',
    tagline: 'They got caught. We didn\'t.',
    lead: 'MonsterBrowser was a proctoring bypass browser that got shut down. Here\'s why Clutched is still standing.',
    status: 'Shut Down',
    story: 'MonsterBrowser tried to be an alternative browser that bypassed proctoring software. The problem? Running a whole separate browser is obvious. It got flagged, reported, and shut down. Clutched takes a completely different approach  -  an invisible overlay that works ABOVE your existing browser. No separate app to detect, no suspicious processes, no trace.',
    features: [
      { name: 'Works during proctored exams', clutched: 'yes', them: 'no' },
      { name: 'Invisible to screen capture', clutched: 'yes', them: 'no' },
      { name: 'AI-powered answers', clutched: 'yes', them: 'no' },
      { name: 'Auto-completes homework', clutched: 'yes', them: 'no' },
      { name: 'SMS bot integration', clutched: 'yes', them: 'no' },
      { name: 'Still operational', clutched: 'yes', them: 'no' },
      { name: 'Regular updates', clutched: 'yes', them: 'no' },
      { name: 'Built-in humanizer', clutched: 'yes', them: 'no' },
    ],
    whySwitch: [
      'MonsterBrowser is literally gone. You can\'t use it.',
      'It was a browser replacement  -  way too obvious and easy to detect.',
      'Clutched is an invisible overlay, not a separate app.',
      'We update constantly to stay ahead of every proctor.',
      'Plus we have AI answers, homework automation, and an SMS bot. MonsterBrowser had none of that.',
    ],
  },
  edgepro: {
    name: 'EdgePro',
    tagline: 'One platform vs. every platform.',
    lead: 'EdgePro only works on Edgenuity. Clutched Auto works on Canvas, Blackboard, Google Classroom, and literally everything else.',
    status: 'Limited',
    story: 'EdgePro (edgypro.net) carved out a niche doing Edgenuity auto-answers. And honestly? They do Edgenuity decently. But that\'s ALL they do. If your school uses Canvas, Blackboard, Schoology, or any other LMS  -  you\'re out of luck. Clutched Auto works on every platform with a universal detector. Plus our answers go through a humanizer so they\'re undetectable by AI checkers.',
    features: [
      { name: 'Works on Edgenuity', clutched: 'yes', them: 'yes' },
      { name: 'Works on Canvas', clutched: 'yes', them: 'no' },
      { name: 'Works on Blackboard', clutched: 'yes', them: 'no' },
      { name: 'Works on Google Classroom', clutched: 'yes', them: 'no' },
      { name: 'Works on any LMS', clutched: 'yes', them: 'no' },
      { name: 'Built-in humanizer', clutched: 'yes', them: 'no' },
      { name: 'SMS bot', clutched: 'yes', them: 'no' },
      { name: 'Proctored exam support', clutched: 'yes', them: 'no' },
      { name: 'Deadline monitoring', clutched: 'yes', them: 'no' },
      { name: 'Video understanding (Gemini)', clutched: 'yes', them: 'no' },
    ],
    whySwitch: [
      'EdgePro is Edgenuity-only. If your school switches platforms, you\'re done.',
      'Clutched Auto works on 15+ platforms and any generic LMS.',
      'Our humanizer makes answers undetectable  -  EdgePro doesn\'t have one.',
      'We have an SMS bot, deadline alerts, encrypted vault, and email integration.',
      'Plus Clutched has the Mac overlay for proctored exams. EdgePro can\'t touch that.',
    ],
  },
  brainly: {
    name: 'Brainly',
    tagline: 'Manual searching? In 2026?',
    lead: 'Brainly makes you search for answers one by one. Clutched does everything automatically while you watch Netflix.',
    status: 'Manual',
    story: 'Brainly is basically Yahoo Answers for homework. You type a question, maybe someone answered it before, maybe not. It\'s slow, unreliable, and you still have to do all the work of finding and copying answers. Clutched Auto detects questions on your screen and answers them instantly  -  no searching, no copying, no effort.',
    features: [
      { name: 'Instant AI answers', clutched: 'yes', them: 'partial' },
      { name: 'Auto-detects questions', clutched: 'yes', them: 'no' },
      { name: 'Auto-fills answers', clutched: 'yes', them: 'no' },
      { name: 'Works during exams', clutched: 'yes', them: 'no' },
      { name: 'Humanized responses', clutched: 'yes', them: 'no' },
      { name: 'No manual searching', clutched: 'yes', them: 'no' },
      { name: 'SMS bot', clutched: 'yes', them: 'no' },
      { name: 'Free tier', clutched: 'no', them: 'yes' },
    ],
    whySwitch: [
      'Brainly requires you to manually search for every single question.',
      'Answers are crowd-sourced  -  sometimes wrong, sometimes outdated.',
      'Clutched auto-detects questions and answers them with GPT-4o. No searching.',
      'Our humanizer rewrites everything so it doesn\'t get flagged.',
      'Brainly can\'t help during proctored exams. Clutched can.',
    ],
  },
  chegg: {
    name: 'Chegg',
    tagline: 'Your professor already checks Chegg.',
    lead: 'Chegg answers get flagged constantly. Professors literally have Chegg accounts to catch students. Clutched humanizes everything.',
    status: 'Detectable',
    story: 'Here\'s the thing about Chegg: your professor probably has an account. They search the same questions and find the exact answers students submitted. Chegg even cooperated with universities to hand over user data. Clutched is different  -  every answer goes through our humanizer, making it unique and undetectable. No copy-paste, no matching answers, no getting caught.',
    features: [
      { name: 'AI-generated answers', clutched: 'yes', them: 'partial' },
      { name: 'Answers are unique/humanized', clutched: 'yes', them: 'no' },
      { name: 'Professors can\'t detect', clutched: 'yes', them: 'no' },
      { name: 'Works during exams', clutched: 'yes', them: 'no' },
      { name: 'Auto-completes assignments', clutched: 'yes', them: 'no' },
      { name: 'SMS bot', clutched: 'yes', them: 'no' },
      { name: 'Textbook solutions', clutched: 'partial', them: 'yes' },
      { name: 'User data privacy', clutched: 'yes', them: 'no' },
    ],
    whySwitch: [
      'Professors literally check Chegg to catch cheaters. It\'s the first place they look.',
      'Chegg has handed student data to universities before.',
      'Every Clutched answer is unique  -  humanized, never copy-pasted from a database.',
      'We don\'t store any data that could identify you or link you to answers.',
      'Plus Clutched works during proctored exams. Chegg is just a website.',
    ],
  },
  coursehero: {
    name: 'Course Hero',
    tagline: '$40/month for answers that get you caught.',
    lead: 'Course Hero charges premium prices for crowd-sourced answers that professors can find. Clutched gives you AI-generated, humanized answers for less.',
    status: 'Expensive',
    story: 'Course Hero costs $40/month for access to uploaded documents and answers. The problems: answers are often wrong, professors can find the same documents, and you still have to manually search and retype everything. Clutched Auto does the entire assignment for you, automatically, with humanized AI answers that are unique every time.',
    features: [
      { name: 'AI-powered answers', clutched: 'yes', them: 'partial' },
      { name: 'Unique humanized responses', clutched: 'yes', them: 'no' },
      { name: 'Auto-completes assignments', clutched: 'yes', them: 'no' },
      { name: 'Works during exams', clutched: 'yes', them: 'no' },
      { name: 'Affordable pricing', clutched: 'yes', them: 'no' },
      { name: 'SMS bot', clutched: 'yes', them: 'no' },
      { name: 'Document library', clutched: 'no', them: 'yes' },
      { name: 'Tutor access', clutched: 'no', them: 'yes' },
    ],
    whySwitch: [
      'Course Hero is $40/month. Clutched monthly is $29.99 and does 10x more.',
      'Their answers are from uploaded docs  -  professors can find the same ones.',
      'Clutched generates unique AI answers every time. Nothing to match against.',
      'We auto-complete entire assignments. Course Hero makes you do it manually.',
      'Plus we have exam support, SMS bot, deadline alerts, and email automation.',
    ],
  },
}

export function generateStaticParams() {
  return Object.keys(DATA).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const comp = DATA[slug]
  if (!comp) return {}
  return {
    title: `Clutched vs ${comp.name}  -  ${comp.tagline}`,
    description: comp.lead,
    openGraph: { title: `Clutched vs ${comp.name}`, description: comp.lead },
  }
}

function FeatureIcon({ status }: { status: 'yes' | 'no' | 'partial' }) {
  if (status === 'yes') return <Check className="size-5 text-success" strokeWidth={3} />
  if (status === 'no') return <XIcon className="size-5 text-danger" strokeWidth={3} />
  return <Minus className="size-5 text-warn" strokeWidth={3} />
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const comp = DATA[slug]
  if (!comp) notFound()

  return (
    <>
      <PageHero eyebrow={`Clutched vs ${comp.name}`} title={comp.tagline} lead={comp.lead}>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="ring">
            <Link href="/signup">Switch to Clutched</Link>
          </Button>
          <Badge tone="glass" className="text-danger">{comp.name}: {comp.status}</Badge>
        </div>
      </PageHero>

      <section className="relative z-10 -mt-8 pb-12">
        <div className="wrap max-w-[800px]">
          <div className="glass-panel p-6 md:p-8">
            <h2 className="t-h3 mb-4 text-ink">The story</h2>
            <p className="t-body text-ink-2">{comp.story}</p>
          </div>
        </div>
      </section>

      <section className="section-y relative z-10">
        <div className="wrap max-w-[800px]">
          <h2 className="t-h2 mb-6 text-center text-ink">Feature comparison</h2>
          <div className="glass-panel overflow-hidden">
            <div className="grid grid-cols-[1fr_auto_auto] items-center border-b border-divider px-4 py-3 md:px-6">
              <span className="t-label text-ink-3">Feature</span>
              <span className="t-label w-24 text-center text-accent">Clutched</span>
              <span className="t-label w-24 text-center text-ink-3">{comp.name}</span>
            </div>
            {comp.features.map((f, i) => (
              <div key={f.name} className={`grid grid-cols-[1fr_auto_auto] items-center px-4 py-3 md:px-6 ${i % 2 === 0 ? 'bg-glass-fill' : ''}`}>
                <span className="t-body-sm text-ink">{f.name}</span>
                <span className="flex w-24 justify-center"><FeatureIcon status={f.clutched} /></span>
                <span className="flex w-24 justify-center"><FeatureIcon status={f.them} /></span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y relative z-10">
        <div className="wrap max-w-[800px]">
          <h2 className="t-h2 mb-6 text-center text-ink">Why students switch</h2>
          <div className="flex flex-col gap-3">
            {comp.whySwitch.map((reason, i) => (
              <div key={i} className="glass-card flex gap-3 p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-violet to-brand-cyan text-xs font-bold text-on-accent">{i + 1}</span>
                <p className="t-body text-ink-2">{reason}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
