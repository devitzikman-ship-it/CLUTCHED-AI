import { siteUrl, stripeConfigured, supabaseConfigured } from '@/lib/server/env'
import { authRequired, getSessionUser, guard, json, notConfigured } from '@/lib/server/session'
import { getStripe } from '@/lib/server/stripe'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/** Opens the Stripe customer portal so someone can cancel, switch card or read invoices. */
export function POST() {
  return guard(async () => {
    if (!stripeConfigured() || !supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()
    const profile = await getStore().getProfile(user.id)
    if (!profile?.stripeCustomerId) return json({ error: 'no_customer' }, 404)
    const portal = await getStripe().billingPortal.sessions.create({
      customer: profile.stripeCustomerId,
      return_url: `${siteUrl()}/account`,
    })
    return json({ url: portal.url })
  })
}
