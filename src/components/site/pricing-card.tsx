'use client'

import { Check } from 'lucide-react'
import { included, money, savingFor, smartQuestions, type CreditPack } from '@/lib/plans'
import { cn } from '@/lib/cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/site/auth-provider'

type Props = {
  pack: CreditPack
  className?: string
}

export function PricingCard({ pack, className }: Props) {
  const { startCheckout } = useAuth()
  const saving = savingFor(pack)
  const smart = smartQuestions(pack)

  return (
    <article
      aria-label={pack.name}
      data-featured={pack.featured || undefined}
      className={cn(
        'relative flex h-full flex-col items-center gap-6 p-7 text-center md:p-8',
        pack.featured ? 'glass-panel rainbow-ring lg:-my-3 lg:py-10' : 'glass-card lift',
        className,
      )}
    >
      {pack.featured ? (
        <p className="t-micro absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-solid px-3.5 py-1.5 text-on-solid shadow-[var(--shadow-md)]">
          {pack.note}
        </p>
      ) : null}

      <div>
        <h3 className="font-display text-[1.375rem] font-extrabold tracking-tight text-ink">{pack.name}</h3>
        <p className="t-body-sm mt-1 text-ink-2">{pack.blurb}</p>
      </div>

      <div>
        <p className="t-body-sm text-ink-3">
          Usually{' '}
          <s className="tabular" aria-label={`Usually ${money(pack.anchor)}`}>
            {money(pack.anchor)}
          </s>
        </p>
        <p className="t-numeral tabular mt-1 text-ink">{money(pack.price)}</p>
        <p className="t-body-sm mt-1 text-ink-2">{pack.credits} credits</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <Badge tone={pack.featured ? 'accent' : 'success'}>{saving}% off</Badge>
          <span className="t-caption text-ink-3">~{smart} smart questions</span>
        </div>
      </div>

      <Button size="lg" variant={pack.featured ? 'solid' : 'glass'} className="w-full" onClick={() => startCheckout(pack.id)}>
        Get {pack.credits} credits
      </Button>
      <p className="t-caption -mt-3 text-ink-3">One-time purchase. Credits never expire.</p>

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
