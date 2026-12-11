import { Reveal } from '@/components/site/reveal'
import { SectionHead } from '@/components/site/section-head'

/** Invented until replaced with real quotes. Every card carries data-placeholder. */
const QUOTES = [
  { quote: 'Used it through my entire chem final on LockDown Browser. Not a single flag.', name: 'Maya', course: 'Chemistry, year 2' },
  { quote: 'I went from failing to a B+ in one semester. This thing is insane.', name: 'Jordan', course: 'Economics, year 3' },
  { quote: 'Fifty credits got me through finals week. Best ten bucks I have ever spent.', name: 'Priya', course: 'Biology, year 1' },
] as const

const AVATAR = [
  'bg-[linear-gradient(135deg,var(--brand-violet),var(--brand-cyan))]',
  'bg-[linear-gradient(135deg,var(--brand-pink),var(--brand-amber))]',
  'bg-[linear-gradient(135deg,var(--brand-cyan),var(--brand-violet))]',
] as const

export function Testimonials() {
  return (
    <section aria-labelledby="love-title" className="section-y relative">
      <div className="wrap">
        <SectionHead id="love-title" eyebrow="Students" title="Students are passing." />
        <ul className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {QUOTES.map((q, i) => (
            <Reveal as="li" key={q.name} index={i}>
              <figure data-placeholder="testimonial" className="glass-card lift flex h-full flex-col justify-between gap-6 p-7">
                <blockquote className="t-title text-ink">&ldquo;{q.quote}&rdquo;</blockquote>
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
      </div>
    </section>
  )
}
