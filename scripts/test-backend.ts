// Offline tests for the money path. No network, no database, no Stripe account.
// Run: pnpm test:backend

import Stripe from 'stripe'
import {
  canSubscribe, cents, effectiveMode, getPlan, lookupKey, plans, priceFor, savingFor, subscribePrice, subscribeSaving,
} from '../src/lib/plans'
import { broadcast } from '../src/lib/server/broadcast'
import { handleStripeEvent } from '../src/lib/server/fulfillment'
import {
  MAX_DEVICES, activateDevice, effectiveStatus, extendLicense, generateKey, isKeyShape, issueLicense, normalizeKey, validateDevice,
} from '../src/lib/server/licensing'
import type { Email, Notifier, Sms } from '../src/lib/server/notify'
import { rateLimit } from '../src/lib/server/ratelimit'
import { createMemoryStore } from '../src/lib/server/store-memory'
import * as T from '../src/lib/server/templates'
import { parseSmsCommand, twilioSignature, validateTwilioSignature } from '../src/lib/server/twilio'

const results: { name: string; ok: boolean; note?: string }[] = []
async function test(name: string, run: () => Promise<void> | void) {
  try {
    await run()
    results.push({ name, ok: true })
  } catch (error) {
    results.push({ name, ok: false, note: error instanceof Error ? error.message : String(error) })
  }
}
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
const eq = <A>(actual: A, expected: A, label: string) => check(Object.is(actual, expected), `${label}: expected ${String(expected)}, got ${String(actual)}`)

const DAY = 86_400_000
let now = new Date('2026-12-10T12:00:00Z')
const clock = () => now
const setNow = (iso: string) => {
  now = new Date(iso)
}

function fakeNotifier() {
  const emails: Email[] = []
  const texts: Sms[] = []
  const notifier: Notifier = {
    email: async (m) => (emails.push(m), { ok: true }),
    sms: async (m) => (texts.push(m), { ok: true }),
  }
  return { emails, texts, notifier }
}

const asEvent = (e: object) => e as unknown as Stripe.Event
const sessionEvent = (id: string, overrides: Record<string, unknown> = {}, type = 'checkout.session.completed') =>
  asEvent({
    id,
    type,
    data: {
      object: {
        id: 'cs_1',
        object: 'checkout.session',
        payment_status: 'paid',
        metadata: { plan_id: 'month', purchase_mode: 'subscription', user_id: 'u1' },
        client_reference_id: 'u1',
        subscription: 'sub_1',
        payment_intent: null,
        invoice: 'in_1',
        amount_total: 9999,
        currency: 'usd',
        customer_details: { email: 'a@school.edu', phone: '+15551234567' },
        ...overrides,
      },
    },
  })
const invoiceEvent = (id: string, invoiceId: string, reason: string, sub = 'sub_1') =>
  asEvent({
    id,
    type: 'invoice.paid',
    data: { object: { id: invoiceId, billing_reason: reason, parent: { subscription_details: { subscription: sub } }, amount_paid: 9999, currency: 'usd', customer_email: 'a@school.edu' } },
  })

async function main() {
  /* ---------------- pricing ---------------- */
  await test('pricing: month once 129.99, sub 99.99, anchor 199.99', () => {
    const m = getPlan('month')
    eq(m.price, 129.99, 'once')
    eq(subscribePrice(m), 99.99, 'sub')
    eq(m.anchor, 199.99, 'anchor')
    eq(savingFor(m, 'subscription'), 50, 'sub saving vs anchor')
    eq(cents(priceFor(m, 'subscription')), 9999, 'sub cents')
  })
  await test('pricing: day cannot subscribe and falls back to once', () => {
    const d = getPlan('day')
    check(!canSubscribe(d), 'day should not subscribe')
    eq(effectiveMode(d, 'subscription'), 'once', 'effective mode')
    eq(priceFor(d, 'subscription'), 14.99, 'price')
  })
  await test('pricing: subscribing always saves, month is featured', () => {
    for (const p of plans) if (canSubscribe(p)) check(subscribeSaving(p) >= 14, `${p.id} saves ${subscribeSaving(p)}`)
    eq(plans.filter((p) => p.featured).map((p) => p.id).join(','), 'month', 'featured')
    eq(lookupKey('week', 'subscription'), 'clutched_week_sub', 'lookup key')
  })

  /* ---------------- keys ---------------- */
  await test('keys: format, plan prefix, no ambiguous characters', () => {
    const k = generateKey('month')
    check(isKeyShape(k), `bad shape ${k}`)
    check(k.startsWith('MNTH-'), 'prefix')
    check(!/[01OIL]/.test(k.slice(5)), 'ambiguous char')
    eq(normalizeKey(' mnth abcd-efgh_jkmn '), 'MNTH-ABCD-EFGH-JKMN', 'normalize')
  })
  await test('keys: 5000 generated, none collide', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 5000; i++) seen.add(generateKey('week'))
    eq(seen.size, 5000, 'unique')
  })

  /* ---------------- licensing ---------------- */
  await test('license: day pass lasts 24 hours then expires', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const lic = await issueLicense({ store, userId: 'u1', planId: 'day', mode: 'once', clock })
    eq(Date.parse(lic.expiresAt) - Date.parse(lic.startsAt), DAY, 'duration')
    eq(effectiveStatus(lic, now), 'active', 'now')
    eq(effectiveStatus(lic, new Date(now.getTime() + DAY + 1)), 'expired', 'later')
  })
  await test('license: extend adds from the later of now and expiry', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const lic = await issueLicense({ store, userId: 'u1', planId: 'month', mode: 'subscription', clock })
    const early = await extendLicense(store, lic, 30, clock)
    eq(Date.parse(early.expiresAt) - Date.parse(lic.expiresAt), 30 * DAY, 'early renewal keeps unused time')
    setNow('2027-03-01T00:00:00Z')
    const late = await extendLicense(store, early, 30, clock)
    eq(Date.parse(late.expiresAt), now.getTime() + 30 * DAY, 'lapsed renewal starts from now')
  })

  /* ---------------- devices ---------------- */
  await test('devices: two Macs, third refused, same Mac idempotent, removal frees a slot', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const lic = await issueLicense({ store, userId: 'u1', planId: 'month', mode: 'once', clock })
    const a = await activateDevice({ store, key: lic.key, fingerprint: 'mac-a', name: 'Air', clock })
    const b = await activateDevice({ store, key: lic.key, fingerprint: 'mac-b', name: 'iMac', kind: 'desktop', clock })
    const c = await activateDevice({ store, key: lic.key, fingerprint: 'mac-c', clock })
    check(a.ok && b.ok, 'first two register')
    check(!c.ok && c.reason === 'device_limit', 'third refused')
    const again = await activateDevice({ store, key: lic.key, fingerprint: 'mac-a', clock })
    check(again.ok && again.devicesUsed === MAX_DEVICES, 'same Mac again is fine')
    const [first] = await store.listDevices(lic.id)
    check(first && (await store.removeDevice(first.id, 'u1')), 'owner removes')
    const d = await activateDevice({ store, key: lic.key, fingerprint: 'mac-c', clock })
    check(d.ok, 'slot freed')
    check(!(await store.removeDevice((await store.listDevices(lic.id))[0]?.id ?? '', 'someone-else')), 'stranger cannot remove')
  })
  await test('devices: expired, revoked, unknown and unregistered are rejected', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const lic = await issueLicense({ store, userId: 'u1', planId: 'day', mode: 'once', clock })
    const bad = await activateDevice({ store, key: 'MNTH-AAAA-BBBB-CCCC', fingerprint: 'x', clock })
    check(!bad.ok && bad.reason === 'invalid_key', 'unknown key')
    const unreg = await validateDevice({ store, key: lic.key, fingerprint: 'never-seen', clock })
    check(!unreg.ok && unreg.reason === 'not_registered', 'not registered')
    await activateDevice({ store, key: lic.key, fingerprint: 'mac-a', clock })
    setNow('2026-12-12T12:00:00Z')
    const exp = await validateDevice({ store, key: lic.key, fingerprint: 'mac-a', clock })
    check(!exp.ok && exp.reason === 'expired', 'expired')
    setNow('2026-12-10T13:00:00Z')
    await store.updateLicense(lic.id, { status: 'revoked' })
    const rev = await validateDevice({ store, key: lic.key, fingerprint: 'mac-a', clock })
    check(!rev.ok && rev.reason === 'revoked', 'revoked')
  })

  /* ---------------- stripe fulfilment ---------------- */
  await test('webhook: subscription checkout issues one license, order and key messages', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const { emails, texts, notifier } = fakeNotifier()
    const out = await handleStripeEvent(sessionEvent('evt_1'), { store, notifier, clock })
    eq(out, 'handled', 'outcome')
    const [lic] = await store.listLicensesByUser('u1')
    check(lic, 'license issued')
    eq(lic.planId, 'month', 'plan')
    eq(lic.mode, 'subscription', 'mode')
    eq(lic.stripeSubscriptionId, 'sub_1', 'subscription id')
    eq((await store.listOrdersByUser('u1')).length, 1, 'orders')
    eq(emails.length, 1, 'emails')
    check(emails[0]?.text.includes(lic.key) ?? false, 'email carries the key')
    eq(texts.length, 1, 'texts')
    check(texts[0]?.body.includes(lic.key) ?? false, 'text carries the key')
  })
  await test('webhook: same event twice, and same session under a new event, issue one license', async () => {
    const store = createMemoryStore(clock)
    const { emails, notifier } = fakeNotifier()
    await handleStripeEvent(sessionEvent('evt_1'), { store, notifier, clock })
    eq(await handleStripeEvent(sessionEvent('evt_1'), { store, notifier, clock }), 'duplicate', 'same event')
    eq(await handleStripeEvent(sessionEvent('evt_2'), { store, notifier, clock }), 'duplicate', 'same session')
    eq((await store.listLicensesByUser('u1')).length, 1, 'licenses')
    eq(emails.length, 1, 'emails')
  })
  await test('webhook: one-time Day Pass is a once license that lasts a day', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const { notifier } = fakeNotifier()
    const ev = sessionEvent('evt_d', { id: 'cs_day', metadata: { plan_id: 'day', purchase_mode: 'once', user_id: 'u9' }, client_reference_id: 'u9', subscription: null, payment_intent: 'pi_9', invoice: null, amount_total: 1499 })
    await handleStripeEvent(ev, { store, notifier, clock })
    const [lic] = await store.listLicensesByUser('u9')
    check(lic, 'license')
    eq(lic.mode, 'once', 'mode')
    eq(Date.parse(lic.expiresAt) - now.getTime(), DAY, 'one day')
    eq(lic.stripePaymentIntentId, 'pi_9', 'payment intent stored')
  })
  await test('webhook: first invoice never double extends, renewal extends exactly once', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const { emails, notifier } = fakeNotifier()
    // Invoice arrives BEFORE the session. It must not throw and must not extend.
    eq(await handleStripeEvent(invoiceEvent('evt_i0', 'in_1', 'subscription_create'), { store, notifier, clock }), 'ignored', 'first invoice')
    await handleStripeEvent(sessionEvent('evt_1'), { store, notifier, clock })
    const [issued] = await store.listLicensesByUser('u1')
    check(issued, 'license')
    setNow('2027-01-09T12:00:00Z')
    eq(await handleStripeEvent(invoiceEvent('evt_i1', 'in_2', 'subscription_cycle'), { store, notifier, clock }), 'handled', 'renewal')
    eq(await handleStripeEvent(invoiceEvent('evt_i1b', 'in_2', 'subscription_cycle'), { store, notifier, clock }), 'duplicate', 'same invoice again')
    const [renewed] = await store.listLicensesByUser('u1')
    check(renewed, 'license')
    eq(Date.parse(renewed.expiresAt) - Date.parse(issued.expiresAt), 30 * DAY, 'extended by one month once')
    eq((await store.listOrdersByUser('u1')).length, 2, 'two orders')
    check(emails.some((e) => e.subject.includes('renewed')), 'renewal receipt sent')
  })
  await test('webhook: renewal before its license exists throws so Stripe retries', async () => {
    const store = createMemoryStore(clock)
    const { notifier } = fakeNotifier()
    let threw = false
    try {
      await handleStripeEvent(invoiceEvent('evt_x', 'in_9', 'subscription_cycle', 'sub_missing'), { store, notifier, clock })
    } catch {
      threw = true
    }
    check(threw, 'should throw')
    check(!(await store.hasEvent('evt_x')), 'event not recorded, so a retry is processed')
  })
  await test('webhook: cancel keeps access until expiry, refund revokes', async () => {
    setNow('2026-12-10T12:00:00Z')
    const store = createMemoryStore(clock)
    const { emails, notifier } = fakeNotifier()
    await handleStripeEvent(sessionEvent('evt_1'), { store, notifier, clock })
    await handleStripeEvent(asEvent({ id: 'evt_c', type: 'customer.subscription.deleted', data: { object: { id: 'sub_1' } } }), { store, notifier, clock })
    const [canceled] = await store.listLicensesByUser('u1')
    check(canceled, 'license')
    eq(effectiveStatus(canceled, now), 'canceled', 'canceled but usable')
    check((await activateDevice({ store, key: canceled.key, fingerprint: 'mac', clock })).ok, 'still activates')
    check(emails.some((e) => e.subject.includes('canceled')), 'cancel email')

    const once = sessionEvent('evt_p', { id: 'cs_p', metadata: { plan_id: 'week', purchase_mode: 'once', user_id: 'u2' }, client_reference_id: 'u2', subscription: null, payment_intent: 'pi_7', invoice: null })
    await handleStripeEvent(once, { store, notifier, clock })
    await handleStripeEvent(asEvent({ id: 'evt_r', type: 'charge.refunded', data: { object: { refunded: true, payment_intent: 'pi_7' } } }), { store, notifier, clock })
    const [refunded] = await store.listLicensesByUser('u2')
    check(refunded, 'license')
    eq(effectiveStatus(refunded, now), 'revoked', 'revoked')
  })
  await test('webhook: unpaid or unknown sessions and unknown events are ignored safely', async () => {
    const store = createMemoryStore(clock)
    const { notifier } = fakeNotifier()
    eq(await handleStripeEvent(sessionEvent('e1', { payment_status: 'unpaid' }), { store, notifier, clock }), 'ignored', 'unpaid')
    eq(await handleStripeEvent(sessionEvent('e2', { metadata: {} }), { store, notifier, clock }), 'ignored', 'no plan')
    eq(await handleStripeEvent(asEvent({ id: 'e3', type: 'customer.created', data: { object: {} } }), { store, notifier, clock }), 'ignored', 'other')
    eq((await store.listLicensesByUser('u1')).length, 0, 'nothing issued')
  })
  await test('stripe signature: valid header passes, tampered body fails', () => {
    const stripe = new Stripe('sk_test_dummy')
    const secret = 'whsec_test_secret'
    const payload = JSON.stringify({ id: 'evt_sig', object: 'event', type: 'customer.created', data: { object: {} } })
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret })
    eq(stripe.webhooks.constructEvent(payload, header, secret).id, 'evt_sig', 'verified')
    let threw = false
    try {
      stripe.webhooks.constructEvent(payload.replace('evt_sig', 'evt_bad'), header, secret)
    } catch {
      threw = true
    }
    check(threw, 'tampered payload must fail')
  })

  /* ---------------- messaging ---------------- */
  await test('broadcast: only opted-in people, sms carries the STOP line, dry run sends nothing', async () => {
    const store = createMemoryStore(clock)
    await store.upsertProfile({ userId: 'a', phone: '+15550000001', email: 'a@x.com', smsOptIn: true, emailOptIn: true })
    await store.upsertProfile({ userId: 'b', phone: '+15550000002', email: 'b@x.com', smsOptIn: false, emailOptIn: false })
    await store.upsertProfile({ userId: 'c', phone: '+15550000003', email: 'c@x.com', smsOptIn: true, emailOptIn: false })
    const { emails, texts, notifier } = fakeNotifier()
    const dry = await broadcast({ store, notifier, channel: 'sms', message: 'Exam Day mode is here.', dryRun: true, delayMs: 0 })
    eq(dry.recipients, 2, 'dry recipients')
    eq(texts.length, 0, 'dry sends nothing')
    const sms = await broadcast({ store, notifier, channel: 'sms', message: 'Exam Day mode is here.', delayMs: 0 })
    eq(sms.sent, 2, 'sms sent')
    check(texts.every((t) => t.body.endsWith('Reply STOP to opt out.')), 'STOP line')
    const mail = await broadcast({ store, notifier, channel: 'email', subject: 'New', message: 'Hello.', delayMs: 0 })
    eq(mail.sent, 1, 'email sent to the one opted in')
    check(emails[0]?.to === 'a@x.com', 'right recipient')
  })
  await test('twilio: signature validates, tampering fails, STOP and START parse', () => {
    const url = 'https://clutched-ai.vercel.app/api/twilio/inbound'
    const params = { Body: 'STOP', From: '+15551234567', To: '+15557654321' }
    const sig = twilioSignature(url, params, 'token123')
    check(validateTwilioSignature(url, params, sig, 'token123'), 'valid')
    check(!validateTwilioSignature(url, { ...params, Body: 'START' }, sig, 'token123'), 'tampered')
    check(!validateTwilioSignature(url, params, null, 'token123'), 'missing header')
    eq(parseSmsCommand(' stop '), 'stop', 'stop')
    eq(parseSmsCommand('Unsubscribe'), 'stop', 'unsubscribe')
    eq(parseSmsCommand('yes'), 'start', 'start')
    eq(parseSmsCommand('help'), 'help', 'help')
    eq(parseSmsCommand('thanks'), 'other', 'other')
  })
  await test('copy: no em dashes or banned words, key text is short, emails escape html', () => {
    const sample = [
      T.keyDelivery({ planId: 'month', key: 'MNTH-ABCD-EFGH-JKMN', expiresAt: '2027-01-09T12:00:00Z', renews: true }),
      T.renewalReceipt({ planId: 'week', expiresAt: '2027-01-09T12:00:00Z', amount: '$34.99' }),
      T.expiringSoon({ planId: 'day', expiresAt: '2027-01-09T12:00:00Z' }),
      T.subscriptionCanceled({ planId: 'month', expiresAt: '2027-01-09T12:00:00Z' }),
      T.productUpdate({ subject: 'New: Exam Day mode', message: 'Hello <b>there</b>.' }),
    ]
    const banned = /(—|–|seamless|unleash|elevate|delve|bypass|undetectable)/i
    for (const b of sample) check(!banned.test(b.subject + b.text + b.html), `banned text in "${b.subject}"`)
    check(!(sample[4]?.html ?? '').includes('<b>there</b>'), 'html is escaped')
    check(T.smsKey('month', 'MNTH-ABCD-EFGH-JKMN').length <= 160, 'sms under 160')
    check(T.smsUpdate('Exam Day mode is here.').endsWith('Reply STOP to opt out.'), 'marketing sms opt-out')
  })
  await test('rate limit: allows the limit, blocks the next, recovers after the window', () => {
    const t0 = 1_000_000
    for (let i = 0; i < 3; i++) check(rateLimit('k', 3, 1000, t0 + i).ok, `hit ${i}`)
    check(!rateLimit('k', 3, 1000, t0 + 10).ok, 'blocked')
    check(rateLimit('k', 3, 1000, t0 + 2000).ok, 'recovered')
  })

  /* ---------------- report ---------------- */
  const width = Math.max(...results.map((r) => r.name.length))
  console.log('')
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(width)}${r.note ? `  ${r.note}` : ''}`)
  const failed = results.filter((r) => !r.ok).length
  console.log(`\n${results.length - failed}/${results.length} passed`)
  process.exit(failed ? 1 : 0)
}

void main()
