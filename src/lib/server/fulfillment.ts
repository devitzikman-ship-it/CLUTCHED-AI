import type Stripe from 'stripe'
import { getPlan, isPlanId, money, planDays, type PurchaseMode } from '@/lib/plans'
import { extendLicense, issueLicense, type Clock } from '@/lib/server/licensing'
import type { Notifier } from '@/lib/server/notify'
import type { LicenseRow, Store } from '@/lib/server/store'
import * as T from '@/lib/server/templates'

export type Deps = { store: Store; notifier: Notifier; clock?: Clock }
export type Outcome = 'handled' | 'duplicate' | 'ignored'

const idOf = (value: string | { id: string } | null | undefined): string | null =>
  typeof value === 'string' ? value : (value?.id ?? null)

type Contact = { email: string | null; phone: string | null }

async function contactFor(store: Store, userId: string | null, fallback: Partial<Contact> = {}): Promise<Contact> {
  const profile = userId ? await store.getProfile(userId) : null
  return { email: profile?.email ?? fallback.email ?? null, phone: profile?.phone ?? fallback.phone ?? null }
}

/** Purchase messages are transactional: email always, SMS to the phone on the account. */
async function tell(deps: Deps, contact: Contact, email: ReturnType<typeof T.keyDelivery>, sms: string) {
  if (contact.email) await deps.notifier.email({ to: contact.email, ...email })
  if (contact.phone) await deps.notifier.sms({ to: contact.phone, body: sms })
}

async function onSessionPaid(session: Stripe.Checkout.Session, deps: Deps): Promise<Outcome> {
  if (session.payment_status === 'unpaid') return 'ignored'
  const planId = session.metadata?.plan_id
  if (!isPlanId(planId)) return 'ignored'
  if (await deps.store.getLicenseBySession(session.id)) return 'duplicate'

  const mode: PurchaseMode = session.metadata?.purchase_mode === 'subscription' ? 'subscription' : 'once'
  const userId = session.client_reference_id ?? session.metadata?.user_id ?? null
  const license = await issueLicense({
    store: deps.store,
    userId,
    planId,
    mode,
    sessionId: session.id,
    subscriptionId: idOf(session.subscription),
    paymentIntentId: idOf(session.payment_intent),
    clock: deps.clock,
  })

  const invoiceId = idOf(session.invoice)
  if (!invoiceId || !(await deps.store.getOrderByInvoice(invoiceId))) {
    await deps.store.createOrder({
      userId,
      licenseId: license.id,
      stripeSessionId: session.id,
      stripeInvoiceId: invoiceId,
      planId,
      mode,
      amountCents: session.amount_total ?? 0,
      currency: session.currency ?? 'usd',
      status: 'paid',
    })
  }

  // Fill in any missing contact details from what the customer gave Stripe, so later
  // emails (renewals, cancellations, reminders) have somewhere to go. Never overwrites.
  if (userId) {
    const existing = await deps.store.getProfile(userId)
    const email = existing?.email ? undefined : (session.customer_details?.email ?? undefined)
    const phone = existing?.phone ? undefined : (session.customer_details?.phone ?? undefined)
    if (!existing || email || phone) await deps.store.upsertProfile({ userId, email, phone })
  }

  const contact = await contactFor(deps.store, userId, {
    email: session.customer_details?.email,
    phone: session.customer_details?.phone,
  })
  await tell(
    deps,
    contact,
    T.keyDelivery({ planId, key: license.key, expiresAt: license.expiresAt, renews: mode === 'subscription' }),
    T.smsKey(planId, license.key),
  )
  return 'handled'
}

async function onInvoicePaid(invoice: Stripe.Invoice, deps: Deps): Promise<Outcome> {
  // The first invoice is covered by the checkout session. Only renewals extend access here.
  if (invoice.billing_reason !== 'subscription_cycle') return 'ignored'
  const subscriptionId = idOf(invoice.parent?.subscription_details?.subscription)
  if (!subscriptionId || !invoice.id) return 'ignored'
  if (await deps.store.getOrderByInvoice(invoice.id)) return 'duplicate'

  const license = await deps.store.getLicenseBySubscription(subscriptionId)
  // Throwing makes Stripe retry, which covers an invoice arriving before its license exists.
  if (!license) throw new Error(`no license yet for subscription ${subscriptionId}`)

  const renewed = await extendLicense(deps.store, license, planDays(license.planId), deps.clock)
  await deps.store.createOrder({
    userId: license.userId,
    licenseId: license.id,
    stripeSessionId: null,
    stripeInvoiceId: invoice.id,
    planId: license.planId,
    mode: 'subscription',
    amountCents: invoice.amount_paid,
    currency: invoice.currency,
    status: 'paid',
  })
  const contact = await contactFor(deps.store, license.userId, { email: invoice.customer_email })
  const receipt = T.renewalReceipt({ planId: license.planId, expiresAt: renewed.expiresAt, amount: money(invoice.amount_paid / 100) })
  await tell(deps, contact, receipt, T.smsRenewal(license.planId))
  return 'handled'
}

async function onSubscriptionDeleted(subscription: Stripe.Subscription, deps: Deps): Promise<Outcome> {
  const license = await deps.store.getLicenseBySubscription(subscription.id)
  if (!license || license.status === 'revoked') return 'ignored'
  const next = await deps.store.updateLicense(license.id, { status: 'canceled' })
  const contact = await contactFor(deps.store, license.userId)
  if (contact.email) await deps.notifier.email({ to: contact.email, ...T.subscriptionCanceled({ planId: next.planId, expiresAt: next.expiresAt }) })
  return 'handled'
}

async function onChargeRefunded(charge: Stripe.Charge, deps: Deps): Promise<Outcome> {
  if (!charge.refunded) return 'ignored'
  const paymentIntent = idOf(charge.payment_intent)
  const license: LicenseRow | null = paymentIntent ? await deps.store.getLicenseByPaymentIntent(paymentIntent) : null
  if (!license) return 'ignored'
  await deps.store.updateLicense(license.id, { status: 'revoked' })
  return 'handled'
}

/**
 * One entry point for every Stripe event. Safe to call twice with the same event.
 * The event id is recorded only after success, so a failure is retried by Stripe.
 */
export async function handleStripeEvent(event: Stripe.Event, deps: Deps): Promise<Outcome> {
  if (await deps.store.hasEvent(event.id)) return 'duplicate'

  let outcome: Outcome = 'ignored'
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      outcome = await onSessionPaid(event.data.object, deps)
      break
    case 'invoice.paid':
      outcome = await onInvoicePaid(event.data.object, deps)
      break
    case 'customer.subscription.deleted':
      outcome = await onSubscriptionDeleted(event.data.object, deps)
      break
    case 'charge.refunded':
      outcome = await onChargeRefunded(event.data.object, deps)
      break
    default:
      break
  }
  await deps.store.recordEvent(event.id, event.type)
  return outcome
}
