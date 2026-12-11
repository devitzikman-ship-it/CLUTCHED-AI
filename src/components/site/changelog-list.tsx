'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { formatDate, releases, type ChangeTag } from '@/lib/changelog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Field } from '@/components/ui/field'
import { StateView } from '@/components/ui/state-view'
import { Reveal } from '@/components/site/reveal'

const TAGS: readonly ('All' | ChangeTag)[] = ['All', 'New', 'Improved', 'Fixed']
const TONE = { New: 'accent', Improved: 'solid', Fixed: 'success' } as const

/** Reverse-chronological versions with tag filters, search and an empty state. */
export function ChangelogList() {
  const [tag, setTag] = useState<'All' | ChangeTag>('All')
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return releases
      .map((r) => {
        const titleHit = q && (r.title.toLowerCase().includes(q) || r.version.includes(q))
        const changes = r.changes.filter(
          (c) => (tag === 'All' || c.tag === tag) && (!q || titleHit || c.text.toLowerCase().includes(q)),
        )
        return { ...r, changes }
      })
      .filter((r) => r.changes.length > 0)
  }, [tag, query])

  return (
    <div>
      <div className="glass-card flex flex-col gap-4 p-4 md:flex-row md:items-end md:justify-between md:p-5">
        <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <Chip key={t} selected={tag === t} onClick={() => setTag(t)}>
              {t}
            </Chip>
          ))}
        </div>
        <Field
          label="Search releases"
          labelHidden
          type="search"
          placeholder="Search releases"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leading={<Search className="size-4 text-ink-3" aria-hidden />}
          wrapperClassName="md:w-72"
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'release' : 'releases'} shown
      </p>

      {shown.length === 0 ? (
        <div className="glass-card mt-8">
          <StateView
            state="empty"
            title="Nothing matches"
            description="Try another word or clear the filters."
            action={
              <Button
                variant="glass"
                onClick={() => {
                  setTag('All')
                  setQuery('')
                }}
              >
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <ol className="mt-10 grid gap-8 md:gap-10">
          {shown.map((r, i) => (
            <Reveal as="li" key={r.version} index={Math.min(i, 2)}>
              <article id={`v${r.version.replaceAll('.', '-')}`} className="grid gap-4 md:grid-cols-[170px_1fr] md:gap-8">
                <header className="md:sticky md:top-[calc(var(--nav-h)+16px)] md:self-start">
                  <p className="t-h3 tabular text-ink">v{r.version}</p>
                  <time dateTime={r.date} className="t-caption text-ink-3">
                    {formatDate(r.date)}
                  </time>
                </header>
                <div className="glass-card p-6 md:p-7">
                  <h2 className="t-title text-ink">{r.title}</h2>
                  <p className="t-body-sm mt-1 text-ink-2">{r.summary}</p>
                  <ul className="mt-5 grid gap-3">
                    {r.changes.map((c) => (
                      <li key={c.text} className="flex items-start gap-3">
                        <Badge tone={TONE[c.tag]} className="mt-0.5 w-[78px] justify-center">
                          {c.tag}
                        </Badge>
                        <span className="t-body-sm text-ink-2">{c.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </ol>
      )}
    </div>
  )
}
