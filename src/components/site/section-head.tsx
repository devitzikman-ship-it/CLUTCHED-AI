import { Reveal } from '@/components/site/reveal'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/cn'

type Props = {
  eyebrow?: string
  title: string
  lead?: string
  className?: string
  id?: string
}

/** Centered section header. Headline max six words. */
export function SectionHead({ eyebrow, title, lead, className, id }: Props) {
  return (
    <Reveal className={cn('mx-auto flex max-w-[44rem] flex-col items-center text-center', className)}>
      {eyebrow ? (
        <Badge tone="glass" className="mb-4">
          {eyebrow}
        </Badge>
      ) : null}
      <h2 id={id} className="t-h2">
        {title}
      </h2>
      {lead ? <p className="t-lead mt-4 max-w-[36ch] text-ink-2">{lead}</p> : null}
    </Reveal>
  )
}
