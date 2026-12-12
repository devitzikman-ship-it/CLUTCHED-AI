import Stripe from 'stripe'
import { lookupKey, type PackId } from '@/lib/plans'
import { NotConfiguredError, stripeConfigured, stripeSecret } from '@/lib/server/env'
import type { Store } from '@/lib/server/store'

let client: Stripe | null = null

export function getStripe(): Stripe {
  if (!stripeConfigured()) throw new NotConfiguredError('Stripe')
  client ??= new Stripe(stripeSecret())
  return client
}

const priceIds = new Map<string, string>()

export async function findPriceId(packId: PackId): Promise<string | null> {
  const key = lookupKey(packId)
  const cached = priceIds.get(key)
  if (cached) return cached
  const list = await getStripe().prices.list({ lookup_keys: [key], active: true, limit: 1 })
  const id = list.data[0]?.id ?? null
  if (id) priceIds.set(key, id)
  return id
}

const couponIds = new Map<string, string>()

export async function findCouponId(packId: PackId): Promise<string | null> {
  const key = `clutched_intro_${packId}`
  const cached = couponIds.get(key)
  if (cached) return cached
  try {
    const coupon = await getStripe().coupons.retrieve(key)
    if (coupon.valid) {
      couponIds.set(key, coupon.id)
      return coupon.id
    }
  } catch {
    // Coupon doesn't exist
  }
  return null
}

export async function ensureCustomer(store: Store, user: { id: string; email?: string; phone?: string }): Promise<string> {
  const profile = await store.getProfile(user.id)
  if (profile?.stripeCustomerId) return profile.stripeCustomerId
  const customer = await getStripe().customers.create({
    email: user.email,
    phone: user.phone,
    metadata: { user_id: user.id },
  })
  await store.upsertProfile({ userId: user.id, stripeCustomerId: customer.id, email: user.email, phone: user.phone })
  return customer.id
}
