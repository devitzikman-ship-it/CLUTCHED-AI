'use client'

import { Check, Sparkles, Zap } from 'lucide-react'
import { included, money, perCredit, savingFor, smartQuestions, type CreditPack } from '@/lib/plans'
import { cn } from '@/lib/cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/site/auth-provider'

const PERIOD_LABEL: Record<string, string> = {
  day: '/day',
  week: '/wk',
  month: '/mo',
}

type Props = {
  pack: CreditPack
  className?: string
}

export function PricingCard({ pack, className }: Props) {
  const { startCheckout } = useAuth()
  const saving = savingFor(pack)
  const smart = smartQuestions(pack)
  const suffix = PERIOD_LABEL[pack.period ?? 'month'] ?? ''

  return (
    <article
      aria-label={pack.name}
      data-featured={pack.featured || undefined}
      className={cn(
        'relative flex h-full flex-col items-center gap-5 text-center',
        pack.featured
          ? 'glass-panel rainbow-ring px-8 py-10 lg:-my-5 lg:px-10 lg:py-12'
          : 'glass-card lift p-7 md:p-8',
        className,
      )}
      style={pack.featured ? {
        background: 'linear-gradient(170deg, color-mix(in srgb, var(--brand-violet) 8%, var(--c-glass-fill-strong)), var(--c-glass-fill-strong) 60%)',
      } : undefined}
    >
      {pack.featured ? (
        <span
          className="t-micro absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-4 py-1.5 text-on-accent"
          style={{ boxShadow: '0 4px 24px -4px var(--c-accent)' }}
        >
          {pack.note}
        </span>
      ) : null}

      <div>
        <h3 className="t-h3 text-ink">{pack.name}</h3>
        <p className="t-body-sm mt-1.5 text-ink-3">{pack.blurb}</p>
      </div>

      <div>
        {pack.introPrice ? (
          <>
            <p className="t-caption text-ink-3">
              First month only
            </p>
            <div className="mt-1 flex items-baseline justify-center gap-1">
              <p className="t-numeral tabular text-ink">{money(pack.introPrice)}</p>
              <span className="t-body-sm font-medium text-ink-3">{suffix}</span>
            </div>
            <p className="t-caption mt-1.5 text-ink-3">
              Then {money(pack.price)}{suffix}
            </p>
          </>
        ) : (
          <>
            <p className="t-caption text-ink-3">
              Usually{' '}
              <s className="tabular" aria-label={`Usually ${money(pack.anchor)}${suffix}`}>
                {money(pack.anchor)}{suffix}
              </s>
            </p>
            <div className="mt-1 flex items-baseline justify-center gap-1">
              <p className="t-numeral tabular text-ink">{money(pack.price)}</p>
              <span className="t-body-sm font-medium text-ink-3">{suffix}</span>
            </div>
          </>
        )}
        <p className="t-body-sm mt-1.5 font-medium text-ink-2">
          {pack.credits} credits included
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {pack.introPrice ? (
            <Badge tone="accent">{Math.round(((pack.price - pack.introPrice) / pack.price) * 100)}% off first month</Badge>
          ) : (
            <Badge tone={pack.featured ? 'accent' : 'success'}>{saving}% off</Badge>
          )}
          <span className="t-caption text-ink-3">~{smart} smart questions</span>
        </div>
      </div>

      <div className="mt-auto w-full space-y-2.5">
        <Button
          size="lg"
          variant={pack.featured ? 'ring' : 'glass'}
          className="w-full"
          onClick={() => startCheckout(pack.id)}
        >
          {pack.featured ? <Sparkles className="size-[18px]" aria-hidden /> : null}
          {!pack.featured && pack.period === 'month' ? <Zap className="size-[18px]" aria-hidden /> : null}
          Get {pack.name}
        </Button>
        <p className="t-caption text-ink-3">
          Auto-renews · Cancel anytime
        </p>
      </div>

      <ul className="flex w-full flex-col gap-2.5 text-left">
        {included.slice(0, pack.featured ? 6 : 4).map((item) => (
          <li key={item} className="t-body-sm flex items-start gap-2.5 text-ink-2">
            <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={3} aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </article>
  )
}
