import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/site/page-hero'
import { FinalCta } from '@/components/site/final-cta'
import { Button } from '@/components/ui/button'

type Subject = {
  name: string
  emoji: string
  desc: string
  questions: string[]
  tools: string[]
}

const SUBJECTS: Record<string, Subject> = {
  math: { name: 'Math', emoji: '📐', desc: 'Algebra, calculus, statistics, geometry  -  Clutched solves every math problem instantly. Show work or just the answer.', questions: ['What is the derivative of x³ + 2x?', 'Solve for x: 3x + 7 = 22', 'Find the area of a circle with radius 5', 'What is the standard deviation of [3, 7, 8, 12, 15]?'], tools: ['Step-by-step solver', 'Graphing calculator support', 'Statistics mode', 'LaTeX formatting'] },
  science: { name: 'Science', emoji: '🔬', desc: 'Biology, chemistry, physics, earth science  -  from molecular structures to quantum mechanics, Clutched nails every question.', questions: ['What is the powerhouse of the cell?', 'Balance: Fe + O₂ → Fe₂O₃', 'Calculate the velocity of a 2kg object with 10N force', 'What are the layers of the atmosphere?'], tools: ['Chemical equation balancer', 'Physics formula solver', 'Biology diagram reader', 'Lab report writer'] },
  english: { name: 'English', emoji: '📝', desc: 'Essays, literary analysis, grammar, creative writing  -  Clutched writes like a real student, not a robot. Every response is humanized.', questions: ['Analyze the symbolism in The Great Gatsby', 'Write a 5-paragraph essay on climate change', 'What is the difference between a simile and metaphor?', 'Correct the grammar: Him and me went to store'], tools: ['Essay writer with humanizer', 'Grammar checker', 'Citation generator', 'Thesis statement builder'] },
  history: { name: 'History', emoji: '📜', desc: 'World history, US history, AP history  -  dates, events, causes, effects. Clutched knows it all and writes analysis like your best student.', questions: ['What caused World War I?', 'Explain the significance of the Civil Rights Act of 1964', 'Compare the French and American Revolutions', 'What was the impact of the Industrial Revolution?'], tools: ['Timeline builder', 'DBQ essay writer', 'Primary source analyzer', 'Historical context generator'] },
  economics: { name: 'Economics', emoji: '📊', desc: 'Micro, macro, AP Econ  -  supply and demand, GDP, monetary policy. Clutched handles graphs, calculations, and essay questions.', questions: ['Explain the law of supply and demand', 'What is the GDP formula?', 'How does the Fed control inflation?', 'What is a price ceiling?'], tools: ['Graph interpreter', 'Formula calculator', 'FRQ essay writer', 'Economic model analyzer'] },
  psychology: { name: 'Psychology', emoji: '🧠', desc: 'AP Psych, abnormal psych, social psych  -  every theory, every study, every disorder. Clutched has the full DSM memorized.', questions: ['Explain classical conditioning', 'What are the stages of Erikson\'s psychosocial development?', 'Define the bystander effect', 'What is the difference between the id, ego, and superego?'], tools: ['Theory explainer', 'Case study analyzer', 'Research method identifier', 'Disorder classifier'] },
  'computer-science': { name: 'Computer Science', emoji: '💻', desc: 'AP CS, data structures, algorithms, Python, Java  -  Clutched writes code that actually works and explains it like a human.', questions: ['Write a function to reverse a linked list', 'What is the time complexity of binary search?', 'Explain the difference between a stack and a queue', 'Write a Python script to sort a list'], tools: ['Code writer', 'Bug debugger', 'Algorithm explainer', 'Big-O analyzer'] },
  spanish: { name: 'Spanish', emoji: '🇪🇸', desc: 'Spanish 1-4, AP Spanish  -  translations, conjugations, essays in Spanish. Clutched is basically fluent and writes at any level.', questions: ['Conjugate "hablar" in the preterite tense', 'Translate: "I went to the store yesterday"', 'Write a paragraph about your family in Spanish', 'What is the subjunctive mood?'], tools: ['Conjugation engine', 'Translation with context', 'Essay writer (adjustable level)', 'Grammar explainer'] },
  finance: { name: 'Finance', emoji: '💰', desc: 'Personal finance, corporate finance, accounting  -  TVM, NPV, financial statements. Clutched handles the numbers and the analysis.', questions: ['Calculate the NPV of a $10,000 investment at 8% over 5 years', 'What is the difference between assets and liabilities?', 'Explain the time value of money', 'How do you read a balance sheet?'], tools: ['TVM calculator', 'Financial statement analyzer', 'Ratio calculator', 'Investment model builder'] },
  physics: { name: 'Physics', emoji: '⚛️', desc: 'AP Physics 1, 2, C  -  mechanics, E&M, waves, thermodynamics. Clutched shows work and gives the right answer every time.', questions: ['Calculate the kinetic energy of a 5kg object at 10m/s', 'What is Ohm\'s Law?', 'Explain Newton\'s Third Law', 'Find the wavelength of light at 600nm frequency'], tools: ['Formula solver', 'Free body diagram reader', 'Unit converter', 'Lab data analyzer'] },
}

export function generateStaticParams() {
  return Object.keys(SUBJECTS).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const s = SUBJECTS[slug]
  if (!s) return {}
  return {
    title: `AI ${s.name} Homework Helper  -  Clutched`,
    description: `Get instant AI answers for ${s.name} questions. ${s.desc}`,
    openGraph: { title: `AI ${s.name} Helper  -  Clutched`, description: s.desc },
  }
}

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = SUBJECTS[slug]
  if (!s) notFound()

  return (
    <>
      <PageHero
        eyebrow={`${s.emoji} ${s.name}`}
        title={`${s.name} homework? Already done.`}
        lead={s.desc}
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="ring">
            <Link href="/signup">Start for free</Link>
          </Button>
          <Button asChild size="lg" variant="glass">
            <Link href="/auto">Learn more</Link>
          </Button>
        </div>
      </PageHero>

      <section className="relative z-10 -mt-8 pb-12">
        <div className="wrap max-w-[800px]">
          <h2 className="t-h2 mb-6 text-center text-ink">Try it  -  ask anything</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {s.questions.map(q => (
              <div key={q} className="glass-card p-4">
                <p className="t-body-sm text-ink-2">&ldquo;{q}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y relative z-10">
        <div className="wrap max-w-[800px]">
          <h2 className="t-h2 mb-6 text-center text-ink">{s.name} tools built in</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {s.tools.map(t => (
              <div key={t} className="glass-card flex items-center gap-3 p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-violet to-brand-cyan text-sm text-on-accent">✓</span>
                <span className="t-body text-ink">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
