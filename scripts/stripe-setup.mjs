// Creates the Stripe products, prices, webhook and billing portal for Clutched AI.
// Safe to run again. It reuses anything that already exists.
//
//   STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-setup.mjs
//   STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-setup.mjs --webhook https://clutched-ai.vercel.app/api/stripe/webhook --portal
//
// Refuses a live key unless you pass --live.

import Stripe from 'stripe'

const key = process.env.STRIPE_SECRET_KEY ?? ''
const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const value = (name) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

if (!key) {
  console.error('Set STRIPE_SECRET_KEY first. Use a test key (sk_test_...).')
  process.exit(1)
}
if (!key.startsWith('sk_test_') && !flag('--live')) {
  console.error('That is not a test key. Pass --live only when you mean it.')
  process.exit(1)
}

// Mirrors src/lib/plans.ts. If you change a price there, change it here and run this again.
const PACKS = [
  { id: 'starter', name: 'Starter', credits: 50, price: 9.99 },
  { id: 'exam', name: 'Exam Pack', credits: 150, price: 24.99 },
  { id: 'semester', name: 'Semester', credits: 500, price: 59.99 },
]
const cents = (dollars) => Math.round(dollars * 100)

const stripe = new Stripe(key)
const summary = []

async function ensureProduct(pack) {
  const found = await stripe.products.search({ query: `metadata['pack_id']:'${pack.id}' AND active:'true'`, limit: 1 })
  if (found.data[0]) return found.data[0]
  return stripe.products.create({
    name: `Clutched AI — ${pack.name} (${pack.credits} credits)`,
    description: `${pack.credits} AI credits for Clutched AI. Credits never expire.`,
    metadata: { pack_id: pack.id, credits: String(pack.credits) },
  })
}

async function ensurePrice(product, lookupKey, amount) {
  const existing = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 })
  const current = existing.data[0]
  if (current && current.unit_amount === amount) return { price: current, action: 'kept' }
  const price = await stripe.prices.create({
    product: product.id,
    currency: 'usd',
    unit_amount: amount,
    lookup_key: lookupKey,
    transfer_lookup_key: Boolean(current),
    metadata: { source: 'clutched-setup' },
  })
  return { price, action: current ? 'replaced (amount changed)' : 'created' }
}

for (const pack of PACKS) {
  const product = await ensureProduct(pack)
  const result = await ensurePrice(product, `clutched_credits_${pack.id}`, cents(pack.price))
  summary.push(`${pack.name.padEnd(12)} ${pack.credits} credits  $${pack.price.toFixed(2).padStart(6)}  ${result.action}  ${result.price.id}`)
}

console.log('\nCredit packs\n' + summary.map((l) => '  ' + l).join('\n'))

const EVENTS = ['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'charge.refunded']
const hook = value('--webhook')
if (hook) {
  const endpoints = await stripe.webhookEndpoints.list({ limit: 100 })
  const existing = endpoints.data.find((e) => e.url === hook)
  if (existing) {
    await stripe.webhookEndpoints.update(existing.id, { enabled_events: EVENTS })
    console.log(`\nWebhook already exists for ${hook}. Events refreshed.`)
    console.log('The signing secret is only shown when an endpoint is created.')
    console.log('Find it in the Stripe dashboard, Developers, Webhooks, and set STRIPE_WEBHOOK_SECRET.')
  } else {
    const created = await stripe.webhookEndpoints.create({ url: hook, enabled_events: EVENTS, description: 'Clutched AI credit purchases' })
    console.log(`\nWebhook created for ${hook}`)
    console.log(`STRIPE_WEBHOOK_SECRET=${created.secret}`)
  }
}

if (flag('--portal')) {
  const configs = await stripe.billingPortal.configurations.list({ is_default: true, limit: 1 })
  const settings = {
    business_profile: { headline: 'Manage your Clutched AI account' },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ['email', 'phone'] },
    },
  }
  if (configs.data[0]) {
    await stripe.billingPortal.configurations.update(configs.data[0].id, settings)
    console.log('\nBilling portal updated.')
  } else {
    await stripe.billingPortal.configurations.create(settings)
    console.log('\nBilling portal created.')
  }
}

console.log('\nNext: set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in Vercel. See BACKEND.md.\n')
