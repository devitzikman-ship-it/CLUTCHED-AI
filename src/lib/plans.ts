/**
 * Subscription pricing - the single source of truth.
 *
 * Students subscribe monthly. Each AI question costs credits:
 *   Fast (Haiku)  = 1 credit
 *   Smart (Sonnet) = 3 credits
 *
 * Monthly plans include credits that refresh each cycle.
 * Need more? Buy credit add-ons anytime.
 */

export type PackId = 'starter' | 'exam' | 'semester'

export type CreditPack = {
  id: PackId
  name: string
  blurb: string
  credits: number
  price: number
  anchor: number
  featured?: boolean
  note?: string
  recurring?: boolean
  unlimited?: boolean
}

export const packs: readonly CreditPack[] = [
  {
    id: 'starter',
    name: 'Starter',
    blurb: 'Light study sessions and homework help.',
    credits: 100,
    price: 9.99,
    anchor: 19.99,
    recurring: true,
  },
  {
    id: 'exam',
    name: 'Pro',
    blurb: 'Every exam, covered. The plan most students pick.',
    credits: 300,
    price: 19.99,
    anchor: 39.99,
    featured: true,
    note: 'Most popular',
    recurring: true,
  },
  {
    id: 'semester',
    name: 'All-In',
    blurb: 'No limits. No stress. Just answers.',
    credits: 1000,
    price: 34.99,
    anchor: 59.99,
    recurring: true,
    unlimited: true,
  },
]

export const DEFAULT_PACK: PackId = 'exam'

export const included = [
  'Instant AI explanations',
  'Fast and Smart modes',
  'Credits refresh monthly',
  'Works during exams',
  'Cancel anytime',
  'Priority support',
] as const

export function getPack(id: string | null | undefined): CreditPack {
  return packs.find((p) => p.id === id) ?? packs.find((p) => p.id === DEFAULT_PACK) ?? packs[0]!
}

export function isPackId(value: unknown): value is PackId {
  return packs.some((p) => p.id === value)
}

export function perCredit(pack: CreditPack): number {
  return pack.price / pack.credits
}

export function savingFor(pack: CreditPack): number {
  return savePercent(pack.price, pack.anchor)
}

export function smartQuestions(pack: CreditPack): number {
  return Math.floor(pack.credits / 3)
}

export function fastQuestions(pack: CreditPack): number {
  return pack.credits
}

export function cents(dollars: number): number {
  return Math.round(dollars * 100)
}

export function lookupKey(packId: PackId): string {
  return `clutched_credits_${packId}`
}

export function money(n: number): string {
  return `$${n.toFixed(2)}`
}

export function savePercent(price: number, anchor: number): number {
  return Math.round(((anchor - price) / anchor) * 100)
}

// Backwards compat - old license-key code still imports these
/** @deprecated Use PackId */
export type PlanId = PackId
/** @deprecated Use CreditPack */
export type Plan = CreditPack
/** @deprecated No longer applicable */
export type PurchaseMode = 'once' | 'subscription'
/** @deprecated Use packs */
export const plans = packs
/** @deprecated Use getPack */
export const getPlan = getPack
/** @deprecated Use isPackId */
export const isPlanId = isPackId
/** @deprecated Always false for credit packs */
export function canSubscribe(_pack?: CreditPack): boolean { return false }
/** @deprecated Returns pack.price for credit packs */
export function subscribePrice(pack: CreditPack): number { return pack.price }
/** @deprecated Returns 'once' for credit packs */
export function effectiveMode(_pack?: CreditPack, _mode?: PurchaseMode): PurchaseMode { return 'once' }
/** @deprecated Returns pack.price for credit packs */
export function priceFor(pack: CreditPack, _mode?: PurchaseMode): number { return pack.price }
/** @deprecated Returns 0 for credit packs */
export function subscribeSaving(_pack?: CreditPack): number { return 0 }
/** @deprecated Credits never expire; old code uses this for license expiry math */
export function planDays(_packId?: PackId): number { return 365 }
/** @deprecated Use PackId */
export const DEFAULT_PLAN: PackId = DEFAULT_PACK
/** @deprecated Always 'once' */
export const DEFAULT_MODE: PurchaseMode = 'once'
