import type { ReactNode } from 'react'
import { Cloud } from '@/components/site/cloud'
import { Sky } from '@/components/site/sky'
import { Badge } from '@/components/ui/badge'

type Props = {
  eyebrow: string
  title: string
  lead?: string
  children?: ReactNode
}

/** Header block for every inner page. Sky, two clouds, centered h1. */
export function PageHero({ eyebrow, title, lead, children }: Props) {
  return (
    <section className="relative isolate overflow-x-clip pb-24 pt-[calc(var(--nav-h)+56px)] md:pb-32 md:pt-[calc(var(--nav-h)+80px)]">
      <Sky variant="hero" />
      <Cloud name="c" eager speed={0.05} className="-left-[14%] bottom-[-14%] w-[min(60vw,720px)]" drift={80} />
      <Cloud name="b" eager speed={0.08} className="-right-[16%] bottom-[-18%] w-[min(66vw,860px)]" drift={95} delay={30} />
      <div className="wrap relative z-10 flex flex-col items-center text-center">
        <Badge tone="glass" className="rise-in mb-5">
          {eyebrow}
        </Badge>
        <h1 className="t-h1 rise-in max-w-[16ch]" style={{ animationDelay: '60ms' }}>
          {title}
        </h1>
        {lead ? (
          <p className="t-lead rise-in mt-5 max-w-[34ch] text-ink-2" style={{ animationDelay: '140ms' }}>
            {lead}
          </p>
        ) : null}
        {children ? (
          <div className="rise-in mt-8 w-full" style={{ animationDelay: '220ms' }}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  )
}
