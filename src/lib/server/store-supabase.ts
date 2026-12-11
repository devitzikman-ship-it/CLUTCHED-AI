import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { PlanId, PurchaseMode } from '@/lib/plans'
import { NotConfiguredError, supabaseConfigured, supabaseServiceKey, supabaseUrl } from '@/lib/server/env'
import type { DeviceRow, LicenseRow, LicenseStatus, OrderRow, ProfileRow, Store } from '@/lib/server/store'

type ProfileDb = {
  user_id: string
  phone: string | null
  email: string | null
  sms_opt_in: boolean
  email_opt_in: boolean
  stripe_customer_id: string | null
  consented_at: string | null
}
type LicenseDb = {
  id: string
  key: string
  user_id: string | null
  plan_id: string
  mode: string
  status: string
  starts_at: string
  expires_at: string
  stripe_subscription_id: string | null
  stripe_session_id: string | null
  stripe_payment_intent_id: string | null
  created_at: string
}
type DeviceDb = {
  id: string
  license_id: string
  fingerprint: string
  name: string
  kind: string | null
  last_seen: string
  created_at: string
}
type OrderDb = {
  id: string
  user_id: string | null
  license_id: string | null
  stripe_session_id: string | null
  stripe_invoice_id: string | null
  plan_id: string
  mode: string
  amount_cents: number
  currency: string
  status: string
  created_at: string
}

const toProfile = (r: ProfileDb): ProfileRow => ({
  userId: r.user_id,
  phone: r.phone,
  email: r.email,
  smsOptIn: r.sms_opt_in,
  emailOptIn: r.email_opt_in,
  stripeCustomerId: r.stripe_customer_id,
  consentedAt: r.consented_at,
})
const toLicense = (r: LicenseDb): LicenseRow => ({
  id: r.id,
  key: r.key,
  userId: r.user_id,
  planId: r.plan_id as PlanId,
  mode: r.mode as PurchaseMode,
  status: r.status as LicenseStatus,
  startsAt: r.starts_at,
  expiresAt: r.expires_at,
  stripeSubscriptionId: r.stripe_subscription_id,
  stripeSessionId: r.stripe_session_id,
  stripePaymentIntentId: r.stripe_payment_intent_id,
  createdAt: r.created_at,
})
const toDevice = (r: DeviceDb): DeviceRow => ({
  id: r.id,
  licenseId: r.license_id,
  fingerprint: r.fingerprint,
  name: r.name,
  kind: r.kind === 'desktop' ? 'desktop' : 'laptop',
  lastSeen: r.last_seen,
  createdAt: r.created_at,
})
const toOrder = (r: OrderDb): OrderRow => ({
  id: r.id,
  userId: r.user_id,
  licenseId: r.license_id,
  stripeSessionId: r.stripe_session_id,
  stripeInvoiceId: r.stripe_invoice_id,
  planId: r.plan_id as PlanId,
  mode: r.mode as PurchaseMode,
  amountCents: r.amount_cents,
  currency: r.currency,
  status: r.status,
  createdAt: r.created_at,
})

function fail(context: string, error: { message: string } | null): never {
  throw new Error(`${context}: ${error?.message ?? 'unknown error'}`)
}

let admin: SupabaseClient | null = null
function client(): SupabaseClient {
  if (!supabaseConfigured()) throw new NotConfiguredError('Supabase')
  admin ??= createClient(supabaseUrl(), supabaseServiceKey(), { auth: { persistSession: false, autoRefreshToken: false } })
  return admin
}

/** Supabase store. Uses the service role key, so it must only ever run on the server. */
export function createSupabaseStore(): Store {
  const db = client()

  const oneLicense = async (column: string, value: string): Promise<LicenseRow | null> => {
    const { data, error } = await db.from('licenses').select('*').eq(column, value).maybeSingle()
    if (error) fail(`licenses by ${column}`, error)
    return data ? toLicense(data as LicenseDb) : null
  }

  return {
    async getProfile(userId) {
      const { data, error } = await db.from('profiles').select('*').eq('user_id', userId).maybeSingle()
      if (error) fail('get profile', error)
      return data ? toProfile(data as ProfileDb) : null
    },
    async upsertProfile(patch) {
      const row: Partial<ProfileDb> & { user_id: string } = { user_id: patch.userId }
      if (patch.phone !== undefined) row.phone = patch.phone
      if (patch.email !== undefined) row.email = patch.email
      if (patch.smsOptIn !== undefined) row.sms_opt_in = patch.smsOptIn
      if (patch.emailOptIn !== undefined) row.email_opt_in = patch.emailOptIn
      if (patch.stripeCustomerId !== undefined) row.stripe_customer_id = patch.stripeCustomerId
      if (patch.consentedAt !== undefined) row.consented_at = patch.consentedAt
      const { data, error } = await db.from('profiles').upsert(row, { onConflict: 'user_id' }).select('*').single()
      if (error) fail('upsert profile', error)
      return toProfile(data as ProfileDb)
    },
    async findProfileByPhone(phone) {
      const { data, error } = await db.from('profiles').select('*').eq('phone', phone).limit(1).maybeSingle()
      if (error) fail('profile by phone', error)
      return data ? toProfile(data as ProfileDb) : null
    },
    async listOptedIn(channel) {
      const flag = channel === 'sms' ? 'sms_opt_in' : 'email_opt_in'
      const contact = channel === 'sms' ? 'phone' : 'email'
      const { data, error } = await db.from('profiles').select('*').eq(flag, true).not(contact, 'is', null)
      if (error) fail('list opted in', error)
      return ((data ?? []) as ProfileDb[]).map(toProfile)
    },

    async createLicense(l) {
      const { data, error } = await db
        .from('licenses')
        .insert({
          key: l.key,
          user_id: l.userId,
          plan_id: l.planId,
          mode: l.mode,
          status: l.status,
          starts_at: l.startsAt,
          expires_at: l.expiresAt,
          stripe_subscription_id: l.stripeSubscriptionId,
          stripe_session_id: l.stripeSessionId,
          stripe_payment_intent_id: l.stripePaymentIntentId,
        })
        .select('*')
        .single()
      if (error) fail('create license', error)
      return toLicense(data as LicenseDb)
    },
    getLicenseByKey: (key) => oneLicense('key', key),
    getLicenseById: (id) => oneLicense('id', id),
    getLicenseBySubscription: (id) => oneLicense('stripe_subscription_id', id),
    getLicenseBySession: (id) => oneLicense('stripe_session_id', id),
    getLicenseByPaymentIntent: (id) => oneLicense('stripe_payment_intent_id', id),
    async listLicensesByUser(userId) {
      const { data, error } = await db.from('licenses').select('*').eq('user_id', userId).order('created_at', { ascending: false })
      if (error) fail('list licenses', error)
      return ((data ?? []) as LicenseDb[]).map(toLicense)
    },
    async updateLicense(id, patch) {
      const row: Record<string, string | null> = {}
      if (patch.expiresAt !== undefined) row.expires_at = patch.expiresAt
      if (patch.status !== undefined) row.status = patch.status
      if (patch.userId !== undefined) row.user_id = patch.userId
      const { data, error } = await db.from('licenses').update(row).eq('id', id).select('*').single()
      if (error) fail('update license', error)
      return toLicense(data as LicenseDb)
    },
    async listExpiringBetween(fromIso, toIso) {
      const { data, error } = await db
        .from('licenses')
        .select('*')
        .neq('status', 'revoked')
        .gte('expires_at', fromIso)
        .lte('expires_at', toIso)
      if (error) fail('list expiring', error)
      return ((data ?? []) as LicenseDb[]).map(toLicense)
    },

    async listDevices(licenseId) {
      const { data, error } = await db.from('devices').select('*').eq('license_id', licenseId)
      if (error) fail('list devices', error)
      return ((data ?? []) as DeviceDb[]).map(toDevice)
    },
    async listDevicesByUser(userId) {
      const { data, error } = await db.from('devices').select('*, licenses!inner(key, user_id)').eq('licenses.user_id', userId)
      if (error) fail('list devices by user', error)
      return ((data ?? []) as (DeviceDb & { licenses: { key: string } })[]).map((r) => ({ ...toDevice(r), licenseKey: r.licenses.key }))
    },
    async upsertDevice({ licenseId, fingerprint, name, kind }) {
      const { data, error } = await db
        .from('devices')
        .upsert(
          { license_id: licenseId, fingerprint, name, kind, last_seen: new Date().toISOString() },
          { onConflict: 'license_id,fingerprint' },
        )
        .select('*')
        .single()
      if (error) fail('upsert device', error)
      return toDevice(data as DeviceDb)
    },
    async touchDevice(licenseId, fingerprint) {
      const { data, error } = await db
        .from('devices')
        .update({ last_seen: new Date().toISOString() })
        .eq('license_id', licenseId)
        .eq('fingerprint', fingerprint)
        .select('*')
        .maybeSingle()
      if (error) fail('touch device', error)
      return data ? toDevice(data as DeviceDb) : null
    },
    async removeDevice(deviceId, userId) {
      const { data, error } = await db.from('devices').select('id, licenses!inner(user_id)').eq('id', deviceId).maybeSingle()
      if (error) fail('find device', error)
      const owner = (data as { licenses: { user_id: string | null } } | null)?.licenses.user_id
      if (!data || owner !== userId) return false
      const { error: delError } = await db.from('devices').delete().eq('id', deviceId)
      if (delError) fail('remove device', delError)
      return true
    },

    async createOrder(o) {
      const { data, error } = await db
        .from('orders')
        .insert({
          user_id: o.userId,
          license_id: o.licenseId,
          stripe_session_id: o.stripeSessionId,
          stripe_invoice_id: o.stripeInvoiceId,
          plan_id: o.planId,
          mode: o.mode,
          amount_cents: o.amountCents,
          currency: o.currency,
          status: o.status,
        })
        .select('*')
        .single()
      if (error) fail('create order', error)
      return toOrder(data as OrderDb)
    },
    async getOrderByInvoice(invoiceId) {
      const { data, error } = await db.from('orders').select('*').eq('stripe_invoice_id', invoiceId).maybeSingle()
      if (error) fail('order by invoice', error)
      return data ? toOrder(data as OrderDb) : null
    },
    async getOrderBySession(sessionId) {
      const { data, error } = await db.from('orders').select('*').eq('stripe_session_id', sessionId).maybeSingle()
      if (error) fail('order by session', error)
      return data ? toOrder(data as OrderDb) : null
    },
    async listOrdersByUser(userId) {
      const { data, error } = await db.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false })
      if (error) fail('list orders', error)
      return ((data ?? []) as OrderDb[]).map(toOrder)
    },

    async recordEvent(eventId, type) {
      const { error } = await db.from('stripe_events').insert({ id: eventId, type })
      if (!error) return true
      if (error.code === '23505') return false
      return fail('record event', error)
    },
    async hasEvent(eventId) {
      const { data, error } = await db.from('stripe_events').select('id').eq('id', eventId).maybeSingle()
      if (error) fail('has event', error)
      return Boolean(data)
    },
    async hasNotification(userId, kind, refId) {
      const { data, error } = await db
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('kind', kind)
        .eq('ref_id', refId)
        .limit(1)
      if (error) fail('has notification', error)
      return (data ?? []).length > 0
    },
    async recordNotification(userId, channel, kind, refId) {
      const { error } = await db.from('notifications').insert({ user_id: userId, channel, kind, ref_id: refId })
      if (error) fail('record notification', error)
    },
  }
}

let cached: Store | null = null
/** The production store. Throws NotConfiguredError when Supabase keys are missing. */
export function getStore(): Store {
  cached ??= createSupabaseStore()
  return cached
}
