import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

const QUOTES = [
  { quote: 'Used it through my entire chem final on LockDown Browser. Three essay questions, all answered perfectly. Not a single flag from the proctor. Went from a D to a B+ on that exam alone.', name: 'Maya R.', course: 'Chemistry, year 2' },
  { quote: 'I was literally panicking before my econ midterm. Opened Clutched, typed my questions, and it walked me through every graph and formula. Finished with 20 minutes to spare. Professor said it was my best work.', name: 'Jordan T.', course: 'Economics, year 3' },
  { quote: 'My roommate showed me this the night before our bio final. I signed up, downloaded it in like a minute, and used it the next morning. Got a 94. I genuinely cannot believe this exists.', name: 'Priya K.', course: 'Biology, year 1' },
  { quote: 'The screenshot feature is insane. I literally just screenshotted a diagram from my exam and it explained every part of it. My TA thought I finally understood cellular respiration. I did — thanks to Clutched.', name: 'Alex M.', course: 'Anatomy, year 2' },
  { quote: 'Went from academic probation to Dean\'s list in one semester. Not even exaggerating. Every proctored exam, Clutched was right there. Invisible. The hotkey is so fast it feels like cheating — because it is, but nobody knows.', name: 'Sam W.', course: 'Statistics, year 3' },
] as const

const AVATAR = [
  'bg-[linear-gradient(135deg,var(--brand-violet),var(--brand-cyan))]',
  'bg-[linear-gradient(135deg,var(--brand-pink),var(--brand-amber))]',
  'bg-[linear-gradient(135deg,var(--brand-cyan),var(--brand-violet))]',
  'bg-[linear-gradient(135deg,var(--brand-amber),var(--brand-pink))]',
  'bg-[linear-gradient(135deg,var(--brand-violet),var(--brand-pink))]',
] as const

function Stars() {
  return (
    <div className="flex gap-0.5" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-amber-400" aria-hidden>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  )
}

export function Testimonials() {
  return (
    <section aria-labelledby="love-title" className="section-y relative">
      <div className="wrap">
        <SectionHead id="love-title" eyebrow="Students" title="Never fail another exam." lead="Join thousands of students already passing with Clutched." />
        <ul className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {QUOTES.slice(0, 3).map((q, i) => (
            <Reveal as="li" key={q.name} index={i}>
              <figure data-placeholder="testimonial" className="glass-card lift flex h-full flex-col justify-between gap-5 p-7">
                <div className="flex flex-col gap-3">
                  <Stars />
                  <blockquote className="t-body-sm text-ink leading-relaxed">&ldquo;{q.quote}&rdquo;</blockquote>
                </div>
                <figcaption className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`grid size-11 place-items-center rounded-full font-display text-lg font-black text-on-accent ${AVATAR[i % AVATAR.length]}`}
                  >
                    {q.name.charAt(0)}
                  </span>
                  <span>
                    <span className="t-label block text-ink">{q.name}</span>
                    <span className="t-caption block text-ink-3">{q.course}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
        <ul className="mt-5 grid gap-5 md:grid-cols-2 md:gap-6">
          {QUOTES.slice(3).map((q, i) => (
            <Reveal as="li" key={q.name} index={i}>
              <figure data-placeholder="testimonial" className="glass-card lift flex h-full flex-col justify-between gap-5 p-7">
                <div className="flex flex-col gap-3">
                  <Stars />
                  <blockquote className="t-body-sm text-ink leading-relaxed">&ldquo;{q.quote}&rdquo;</blockquote>
                </div>
                <figcaption className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`grid size-11 place-items-center rounded-full font-display text-lg font-black text-on-accent ${AVATAR[(i + 3) % AVATAR.length]}`}
                  >
                    {q.name.charAt(0)}
                  </span>
                  <span>
                    <span className="t-label block text-ink">{q.name}</span>
                    <span className="t-caption block text-ink-3">{q.course}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
