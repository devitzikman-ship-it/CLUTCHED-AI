import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/site/page-hero'
import { FinalCta } from '@/components/site/final-cta'
import { Button } from '@/components/ui/button'

type Platform = {
  name: string
  desc: string
  how: string
  features: string[]
}

const PLATFORMS: Record<string, Platform> = {
  canvas: { name: 'Canvas', desc: 'Clutched Auto works perfectly on Canvas LMS. Auto-answer quizzes, complete assignments, monitor deadlines, and submit everything  -  all automatically.', how: 'Clutched connects directly to the Canvas API using your encrypted credentials. It reads your courses, assignments, and due dates. When you turn on Auto mode, it navigates through quizzes, reads each question, generates a humanized answer, and fills it in. For timed quizzes, it works at human speed so it looks natural.', features: ['Auto-detect Canvas quiz questions', 'Fill in multiple choice, short answer, and essay responses', 'Monitor assignment deadlines via Canvas API', 'Submit assignments with randomized timing', 'Works with Canvas SpeedGrader', 'Supports Canvas New Quizzes and Classic Quizzes'] },
  edgenuity: { name: 'Edgenuity', desc: 'The ultimate Edgenuity auto-completer. Skip videos, answer quizzes, advance lessons  -  Clutched does your entire Edgenuity course while you sleep.', how: 'Clutched Auto detects Edgenuity\'s lesson structure and automatically progresses through content. It skips video content, answers quiz questions using AI, and advances to the next lesson. Set your speed (Careful, Fast, or Instant) and let it run.', features: ['Auto-skip Edgenuity videos', 'Answer all quiz types automatically', 'Progress through lessons hands-free', 'Adjustable speed settings', 'Works with Edgenuity virtual school', 'Handles cumulative exams'] },
  blackboard: { name: 'Blackboard', desc: 'Clutched Auto integrates with Blackboard Learn. Auto-complete assignments, answer discussion posts, and ace every Blackboard quiz.', how: 'The extension detects Blackboard\'s page structure and identifies questions, discussion prompts, and assignment forms. It generates humanized responses and fills them in automatically.', features: ['Auto-detect Blackboard quiz questions', 'Generate discussion post responses', 'Complete written assignments', 'Works with Blackboard Ultra and Original', 'Handles timed assessments', 'SafeAssign-proof humanized writing'] },
  'google-classroom': { name: 'Google Classroom', desc: 'Clutched Auto works with Google Classroom, Google Forms, and Google Docs assignments. Every question type supported.', how: 'The extension integrates with Google Classroom\'s web interface, detecting assignments and Forms quizzes. It reads questions from Google Forms and generates answers, filling them into the form fields automatically.', features: ['Auto-answer Google Forms quizzes', 'Complete Google Docs assignments', 'Detect questions in Google Slides presentations', 'Works with all Google Workspace education tools', 'Handles multiple question types in Forms', 'Supports file upload assignments'] },
  schoology: { name: 'Schoology', desc: 'Full Schoology support  -  quizzes, tests, assignments, discussion boards. Clutched Auto handles every Schoology assessment type.', how: 'Clutched detects Schoology\'s quiz and assignment interfaces, reading questions and generating AI-powered answers. It supports all question types including matching, ordering, and fill-in-the-blank.', features: ['Auto-answer Schoology assessments', 'Complete discussion board posts', 'Handle matching and ordering questions', 'Support for Schoology\'s built-in tools', 'Works with Schoology Plus', 'Handles timed assessments'] },
  'mcgraw-hill': { name: 'McGraw Hill Connect', desc: 'Clutched Auto works with McGraw Hill Connect, ALEKS, and SmartBook. Auto-complete homework, quizzes, and adaptive learning modules.', how: 'The extension detects McGraw Hill\'s question formats across Connect, ALEKS, and SmartBook interfaces. It reads the question content and uses AI to generate accurate answers.', features: ['Auto-answer Connect homework', 'Work through ALEKS topics', 'Complete SmartBook assignments', 'Handle adaptive learning questions', 'Support for all question types', 'Works with LearnSmart'] },
  pearson: { name: 'Pearson MyLab', desc: 'MyMathLab, MyAccountingLab, Mastering  -  Clutched Auto works across the entire Pearson ecosystem. Every math problem, every quiz.', how: 'Clutched detects Pearson\'s homework and quiz interfaces and uses AI to solve problems. For math-heavy platforms like MyMathLab, it shows the right work and enters answers in the correct format.', features: ['Auto-solve MyMathLab problems', 'Complete Mastering assignments', 'Handle Pearson\'s math input format', 'Work through practice problems', 'Support for all Pearson platforms', 'Shows work when required'] },
  webassign: { name: 'WebAssign', desc: 'Clutched Auto tackles WebAssign homework and quizzes. Math, science, engineering  -  every problem type solved with work shown.', how: 'The extension detects WebAssign\'s problem interface, reads the question and any given values, then uses AI to solve the problem. It enters answers in WebAssign\'s specific input format.', features: ['Auto-solve WebAssign problems', 'Handle mathematical notation input', 'Show work for multi-step problems', 'Support for all STEM subjects', 'Handle randomized problem values', 'Works with Cengage integration'] },
}

export function generateStaticParams() {
  return Object.keys(PLATFORMS).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = PLATFORMS[slug]
  if (!p) return {}
  return {
    title: `AI ${p.name} Auto-Completer  -  Clutched Auto`,
    description: p.desc,
    openGraph: { title: `Clutched Auto for ${p.name}`, description: p.desc },
  }
}

export default async function PlatformPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = PLATFORMS[slug]
  if (!p) notFound()

  return (
    <>
      <PageHero
        eyebrow={p.name}
        title={`${p.name} on autopilot.`}
        lead={p.desc}
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="ring">
            <Link href="/signup">Get Clutched Auto</Link>
          </Button>
        </div>
      </PageHero>

      <section className="relative z-10 -mt-8 pb-12">
        <div className="wrap max-w-[800px]">
          <div className="glass-panel p-6 md:p-8">
            <h2 className="t-h3 mb-4 text-ink">How it works on {p.name}</h2>
            <p className="t-body text-ink-2">{p.how}</p>
          </div>
        </div>
      </section>

      <section className="section-y relative z-10">
        <div className="wrap max-w-[800px]">
          <h2 className="t-h2 mb-6 text-center text-ink">{p.name} features</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {p.features.map(f => (
              <div key={f} className="glass-card flex items-center gap-3 p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-cyan to-brand-violet text-sm text-on-accent">✓</span>
                <span className="t-body text-ink">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
