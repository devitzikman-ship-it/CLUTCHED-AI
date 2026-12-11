import type Stripe from 'stripe'
import { stripeWebhookSecret, supabaseConfigured, webhookConfigured } from '@/lib/server/env'
import { handleStripeEvent } from '@/lib/server/fulfillment'
import { liveNotifier } from '@/lib/server/notify'
import { json, notConfigured } from '@/lib/server/session'
import { getStripe } from '@/lib/server/stripe'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/**
 * Stripe calls this after every payment event. The raw body is needed to verify the signature,
 * so it is read as text and never parsed first. A failure returns 500 so Stripe retries.
 */
export async function POST(request: Request) {
  if (!webhookConfigured() || !supabaseConfigured()) return notConfigured()

  const signature = request.headers.get('stripe-signature')
  if (!signature) return json({ error: 'no_signature' }, 400)
  const raw = await request.text()

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, stripeWebhookSecret())
  } catch {
    return json({ error: 'bad_signature' }, 400)
  }

  try {
    const outcome = await handleStripeEvent(event, { store: getStore(), notifier: liveNotifier })
    return json({ received: true, outcome })
  } catch (error) {
    console.error('[stripe webhook]', event.type, event.id, error)
    return json({ error: 'processing_failed' }, 500)
  }
}
