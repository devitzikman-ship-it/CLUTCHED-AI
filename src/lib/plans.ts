/**
 * Time-based plans with credit allowances.
 *
 * Each plan gives access for a time period + a credit budget.
 * When credits run out, students buy add-on packs.
 *   Fast (Haiku)  = 1 credit
 *   Smart (Sonnet) = 3 credits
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
  period?: string
  interval?: 'day' | 'week' | 'month'
  introPrice?: number
}

export const packs: readonly CreditPack[] = [
  {
    id: 'starter',
    name: 'Day Pass',
    blurb: 'Cram night before the exam.',
    credits: 50,
    price: 4.99,
    anchor: 9.99,
    recurring: true,
    period: 'day',
    interval: 'day',
  },
  {
    id: 'exam',
    name: 'Weekly',
    blurb: 'Finals week, covered.',
    credits: 200,
    price: 14.99,
    anchor: 29.99,
    recurring: true,
    period: 'week',
    interval: 'week',
  },
  {
    id: 'semester',
    name: 'Monthly',
    blurb: 'Full semester access. Best price per credit.',
    credits: 600,
    price: 99.99,
    anchor: 199.99,
    introPrice: 29.99,
    featured: true,
    note: 'Best value',
    recurring: true,
    period: 'month',
    interval: 'month',
  },
]

export const DEFAULT_PACK: PackId = 'exam'

export const included = [
  'Instant AI explanations',
  'Fast and Smart modes',
  'Works during exams',
  'Buy more credits anytime',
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
