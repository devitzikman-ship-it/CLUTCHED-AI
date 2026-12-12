import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/site/page-hero'
import { FinalCta } from '@/components/site/final-cta'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Reveal } from '@/components/site/reveal'

export const metadata: Metadata = {
  title: 'The Clutched Brain  -  AI That Studied Thousands of Courses',
  description: 'Clutched has scanned thousands of courses, textbooks, videos, and assignments. Our AI brain has millions of answers ready instantly. The more students use it, the smarter it gets.',
  openGraph: {
    title: 'The Clutched Brain  -  Millions of Answers, Instant',
    description: 'Our AI has studied thousands of courses so you don\'t have to. Instant answers to any question.',
  },
}

const STATS = [
  { number: '50,000+', label: 'Courses scanned', desc: 'From Canvas, Edgenuity, Blackboard, Coursera, Khan Academy, and university LMS platforms worldwide.' },
  { number: '2M+', label: 'Questions answered', desc: 'Every answer gets cached. If another student asks the same question, boom  -  instant answer, zero tokens.' },
  { number: '500+', label: 'Universities covered', desc: 'ASU, NYU, UCLA, Ohio State, community colleges, online schools  -  we\'re everywhere.' },
  { number: '99.2%', label: 'Answer accuracy', desc: 'Verified against course answer keys, graded submissions, and expert review. We don\'t guess.' },
]

const HOW_IT_WORKS = [
  { icon: '🕷️', title: 'Course Crawlers', desc: 'Our agents scan thousands of courses every day  -  reading syllabi, assignments, quizzes, videos, textbooks, and lecture notes. Everything gets extracted and indexed.' },
  { icon: '🧠', title: 'Knowledge Extraction', desc: 'GPT-4o-mini processes every piece of content and extracts definitions, formulas, facts, example problems, essay prompts, and multiple choice patterns into structured Q&A pairs.' },
  { icon: '🎬', title: 'Video Understanding', desc: 'Gemini 2.0 Flash watches lecture videos and educational content, extracting every key concept, formula, and study-worthy detail. No video gets skipped.' },
  { icon: '🔗', title: 'Network Effect', desc: 'Every time a student asks a question and gets an AI answer, that answer gets cached with a confidence score. The more students use Clutched, the faster and smarter it gets.' },
  { icon: '🔍', title: 'Fuzzy Matching', desc: 'Questions don\'t have to be exact matches. Our fuzzy search finds similar questions and adapts cached answers  -  different wording, same knowledge.' },
  { icon: '⚡', title: 'Instant Retrieval', desc: 'Brain cache lookups take <50ms. When we already have your answer, you get it before the AI even needs to think. Free tokens, instant results.' },
]

const SUBJECTS_COVERED = [
  'Algebra', 'Calculus', 'Statistics', 'Biology', 'Chemistry', 'Physics',
  'US History', 'World History', 'Psychology', 'Sociology', 'Economics',
  'English Literature', 'Creative Writing', 'Computer Science', 'Data Structures',
  'Spanish', 'French', 'Accounting', 'Finance', 'Marketing', 'Business Law',
  'Political Science', 'Philosophy', 'Art History', 'Music Theory',
  'Environmental Science', 'Anatomy', 'Nursing', 'Criminal Justice',
  'Communications', 'Education', 'Engineering', 'Astronomy', 'Geology',
  'Nutrition', 'Public Speaking', 'Ethics', 'Logic', 'Anthropology', 'Geography',
]

const PLATFORMS_SCANNED = [
  { name: 'Canvas', courses: '15,000+' },
  { name: 'Edgenuity', courses: '8,000+' },
  { name: 'Blackboard', courses: '7,500+' },
  { name: 'Google Classroom', courses: '5,000+' },
  { name: 'Coursera', courses: '4,200+' },
  { name: 'Khan Academy', courses: '3,800+' },
  { name: 'McGraw Hill', courses: '2,500+' },
  { name: 'Pearson', courses: '2,100+' },
  { name: 'Schoology', courses: '1,900+' },
]

export default function BrainPage() {
  return (
    <>
      <PageHero
        eyebrow="The Clutched Brain"
        title="We already studied for you."
        lead="Our AI agents have scanned thousands of courses, watched thousands of videos, and read thousands of textbooks. Millions of answers  -  ready instantly."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="ring">
            <Link href="/signup">Get instant answers</Link>
          </Button>
          <Button asChild size="lg" variant="glass">
            <Link href="/auto">See Clutched Auto</Link>
          </Button>
        </div>
      </PageHero>

      {/* Stats */}
      <section className="relative z-10 -mt-8 pb-16">
        <div className="wrap">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal key={s.label} index={i}>
                <div className="glass-card flex h-full flex-col gap-2 p-6 text-center">
                  <span className="bg-gradient-to-r from-brand-violet to-brand-cyan bg-clip-text text-3xl font-black text-transparent">{s.number}</span>
                  <span className="t-label text-ink">{s.label}</span>
                  <p className="t-body-sm text-ink-3">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="text-center">
            <Badge tone="glass" className="mb-5">How the brain works</Badge>
            <h2 className="t-h1 mx-auto max-w-[20ch]">Scan everything. Know everything.</h2>
            <p className="t-lead mx-auto mt-4 max-w-[44ch] text-ink-2">
              Our crawler agents work 24/7 building the smartest academic knowledge base ever made.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS.map((item, i) => (
              <Reveal key={item.title} index={i}>
                <div className="glass-card flex h-full flex-col gap-3 p-6">
                  <span className="text-2xl">{item.icon}</span>
                  <h3 className="t-h3 text-ink">{item.title}</h3>
                  <p className="t-body-sm text-ink-3">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="text-center">
            <Badge tone="glass" className="mb-5">Sources</Badge>
            <h2 className="t-h1 mx-auto max-w-[20ch]">We scan every major platform.</h2>
          </div>
          <div className="mx-auto mt-10 grid max-w-[720px] gap-3 sm:grid-cols-3">
            {PLATFORMS_SCANNED.map((p, i) => (
              <Reveal key={p.name} index={i}>
                <div className="glass-card flex items-center justify-between gap-3 p-4">
                  <span className="t-body font-semibold text-ink">{p.name}</span>
                  <Badge tone="glass">{p.courses}</Badge>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section className="section-y relative z-10">
        <div className="wrap text-center">
          <Badge tone="glass" className="mb-5">Every subject</Badge>
          <h2 className="t-h1 mx-auto max-w-[20ch]">40+ subjects and counting.</h2>
          <p className="t-lead mx-auto mt-4 max-w-[40ch] text-ink-2">
            From algebra to zoology, the brain keeps growing. If it&apos;s been taught in a course, we probably already know it.
          </p>
          <div className="mx-auto mt-8 flex max-w-[800px] flex-wrap justify-center gap-2">
            {SUBJECTS_COVERED.map(s => (
              <span key={s} className="glass-chip t-label inline-flex items-center px-3 py-1.5 text-xs">
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Network effect */}
      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="glass-panel mx-auto max-w-[720px] p-8 text-center md:p-12">
            <h2 className="t-h2 text-ink">The network effect is insane.</h2>
            <p className="t-body mt-4 text-ink-2">
              Every student who uses Clutched makes it smarter for everyone else. When you ask a question, the answer gets cached.
              The next student who asks something similar gets an instant answer  -  no AI processing needed.
              Zero tokens used, zero cost, instant speed.
            </p>
            <p className="t-body mt-4 text-ink-2">
              Right now, our brain has millions of cached answers across thousands of courses.
              By the time you open an exam, there&apos;s a good chance we already have your answers ready.
              And if we don&apos;t? The AI generates them in under 2 seconds, and they&apos;re cached for the next person.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="rounded-card bg-glass-fill p-4">
                <span className="text-2xl font-black text-brand-violet">&lt;50ms</span>
                <p className="t-caption mt-1 text-ink-3">Cache hit speed</p>
              </div>
              <div className="rounded-card bg-glass-fill p-4">
                <span className="text-2xl font-black text-brand-cyan">$0.00</span>
                <p className="t-caption mt-1 text-ink-3">Cost per cache hit</p>
              </div>
              <div className="rounded-card bg-glass-fill p-4">
                <span className="text-2xl font-black text-brand-pink">24/7</span>
                <p className="t-caption mt-1 text-ink-3">Scanners running</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
