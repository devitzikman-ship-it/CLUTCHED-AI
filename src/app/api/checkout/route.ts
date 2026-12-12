import { getPack, isPackId } from '@/lib/plans'
import { siteUrl, stripeConfigured, supabaseConfigured } from '@/lib/server/env'
import { authRequired, getSessionUser, guard, json, notConfigured, readJson } from '@/lib/server/session'
import { ensureCustomer, findPriceId, findCouponId, getStripe } from '@/lib/server/stripe'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

export function POST(request: Request) {
  return guard(async () => {
    if (!stripeConfigured() || !supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const body = await readJson(request)
    const packId = body?.packId
    if (!isPackId(packId)) return json({ error: 'bad_request' }, 400)

    const pack = getPack(packId)
    const priceId = await findPriceId(packId)
    if (!priceId) return json({ error: 'price_missing', hint: 'Run scripts/stripe-setup.mjs' }, 501)

    const customer = await ensureCustomer(getStore(), user)
    const metadata = { pack_id: packId, credits: String(pack.credits), user_id: user.id }
    const base = siteUrl()

    const discounts: { coupon: string }[] = []
    if (pack.introPrice) {
      const couponId = await findCouponId(packId)
      if (couponId) discounts.push({ coupon: couponId })
    }

    const session = await getStripe().checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        metadata,
      },
      metadata,
      ...(discounts.length > 0 ? { discounts } : {}),
      payment_method_collection: 'always',
      phone_number_collection: { enabled: true },
      billing_address_collection: 'auto',
      success_url: `${base}/account?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/pricing?checkout=cancelled`,
    })

    return session.url ? json({ url: session.url }) : json({ error: 'no_session_url' }, 502)
  })
}
