import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/site/page-hero'
import { FinalCta } from '@/components/site/final-cta'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Reveal } from '@/components/site/reveal'

export const metadata: Metadata = {
  title: 'Text Us Your Homework — Clutched SMS Bot',
  description: 'Text our number, tell us what to do, and go to sleep. Wake up to a "done ✅" text. 24/7 AI homework assistant via SMS. No app needed.',
  openGraph: {
    title: 'Clutched SMS — Text Us Your Homework',
    description: 'Text our number and go to sleep. Wake up to "done ✅". 24/7 AI homework bot.',
  },
}

const FEATURES = [
  { icon: '📱', title: 'Just Text Us', desc: 'No app download needed. Text our number from any phone. "Do my calc homework" — that\'s it. We handle the rest.' },
  { icon: '🔥', title: 'Actually Does It', desc: 'We log into your account, navigate your course, complete assignments, and submit them. You get a "done ✅" text.' },
  { icon: '⏰', title: '24/7 Availability', desc: '3 AM panic about a deadline? Text us. Sunday night homework crisis? Text us. We never sleep.' },
  { icon: '🧠', title: 'AI-Powered Answers', desc: 'GPT-4o generates humanized answers. Brain cache serves instant answers for common questions. Undetectable.' },
  { icon: '📧', title: 'Email Your Teachers', desc: '"Email my professor saying I\'m sick" — we draft it, show you, and send it on your YES. That easy.' },
  { icon: '📋', title: 'Deadline Alerts', desc: 'We monitor your Canvas/Blackboard and text you when stuff is due. "Calc hw due in 3 hours — want me to do it?"' },
  { icon: '🎯', title: 'Priority Queue', desc: 'Say "urgent" or "exam" and your message gets processed first. We know what matters when it matters.' },
  { icon: '💰', title: 'Dirt Cheap', desc: 'Included in every Clutched plan. No extra charge for texting. Unlimited messages, unlimited assignments.' },
]

const CONVO = [
  { from: 'student', text: 'do my bio homework on canvas', time: '11:47 PM' },
  { from: 'clutch', text: 'On it 🔥 Logging in now. I\'ll text you when it\'s done — go do literally anything else.', time: '11:47 PM' },
  { from: 'clutch', text: 'Done ✅ 12 questions, all submitted. Got a 94% vibe on the answers. Want me to email your teacher about the late submission?', time: '12:03 AM' },
  { from: 'student', text: 'nah we good thanks', time: '12:04 AM' },
  { from: 'clutch', text: 'You\'re welcome fam! Now go sleep 😴', time: '12:04 AM' },
]

const COMMANDS = [
  { cmd: '"do my [course] homework"', desc: 'We log in and complete it' },
  { cmd: '"what\'s due"', desc: 'Get your upcoming deadlines' },
  { cmd: '"email my teacher [message]"', desc: 'We draft and send an email' },
  { cmd: '"status"', desc: 'See your stats and history' },
  { cmd: 'Any question', desc: 'AI answers it instantly' },
  { cmd: 'Send a screenshot', desc: 'AI reads and answers the image' },
  { cmd: '"help"', desc: 'See all commands' },
  { cmd: '"stop" / "start"', desc: 'Unsubscribe / resubscribe' },
]

export default function SmsPage() {
  return (
    <>
      <PageHero
        eyebrow="Clutched SMS"
        title="Text us. We do your homework."
        lead="No app needed. Text our number from any phone. Tell us what to do. Go to sleep. Wake up to &ldquo;done ✅&rdquo;."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="ring">
            <Link href="/signup">Get the number</Link>
          </Button>
          <Button asChild size="lg" variant="glass">
            <Link href="/pricing">See pricing</Link>
          </Button>
        </div>
      </PageHero>

      {/* Mock conversation */}
      <section className="relative z-10 -mt-8 pb-16">
        <div className="wrap flex justify-center">
          <div className="glass-panel w-full max-w-[400px] p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-divider pb-3">
              <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-brand-violet to-brand-cyan text-xs font-bold text-white">C</span>
              <div>
                <p className="t-label text-ink">Clutched</p>
                <p className="text-[11px] text-ink-3">iMessage</p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              {CONVO.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.from === 'student' ? 'items-end' : 'items-start'}`}>
                  <span className={`inline-block max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    msg.from === 'student'
                      ? 'rounded-tr-sm bg-accent text-on-accent'
                      : 'rounded-tl-sm bg-glass-fill text-ink'
                  }`}>
                    {msg.text}
                  </span>
                  <span className="mt-0.5 text-[10px] text-ink-3">{msg.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="text-center">
            <Badge tone="glass" className="mb-5">Features</Badge>
            <h2 className="t-h1 mx-auto max-w-[20ch]">Your homework assistant lives in your texts.</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} index={i}>
                <div className="glass-card flex h-full flex-col gap-3 p-6">
                  <span className="text-2xl">{f.icon}</span>
                  <h3 className="t-h4 text-ink">{f.title}</h3>
                  <p className="t-body-sm text-ink-3">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Commands */}
      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="glass-panel mx-auto max-w-[640px] p-8">
            <h2 className="t-h2 mb-6 text-center text-ink">What you can text us</h2>
            <div className="flex flex-col gap-3">
              {COMMANDS.map(c => (
                <div key={c.cmd} className="flex items-center gap-4 rounded-card bg-glass-fill p-3">
                  <code className="t-body-sm flex-1 font-mono text-brand-cyan">{c.cmd}</code>
                  <span className="t-caption text-ink-3">{c.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scale */}
      <section className="section-y relative z-10">
        <div className="wrap">
          <div className="glass-panel mx-auto max-w-[720px] p-8 text-center md:p-12">
            <h2 className="t-h2 text-ink">Built for scale.</h2>
            <p className="t-body mt-4 text-ink-2">
              Our SMS system handles 20,000+ concurrent users. Messages hit an async queue with priority routing —
              urgent texts (exams, deadlines) get processed first. Automatic retries, rate limiting per phone,
              dual-provider redundancy (SendBlue + Twilio fallback). Every message goes through the brain cache first
              so common questions get answered for free.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="rounded-card bg-glass-fill p-4">
                <span className="text-2xl font-black text-brand-violet">20k+</span>
                <p className="t-caption mt-1 text-ink-3">Concurrent users</p>
              </div>
              <div className="rounded-card bg-glass-fill p-4">
                <span className="text-2xl font-black text-brand-cyan">&lt;2s</span>
                <p className="t-caption mt-1 text-ink-3">Response time</p>
              </div>
              <div className="rounded-card bg-glass-fill p-4">
                <span className="text-2xl font-black text-brand-pink">24/7</span>
                <p className="t-caption mt-1 text-ink-3">Always on</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
