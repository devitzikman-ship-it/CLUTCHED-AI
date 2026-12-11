import type { AccountResponse } from '@/lib/account-types'
import { supabaseConfigured } from '@/lib/server/env'
import { effectiveStatus } from '@/lib/server/licensing'
import { authRequired, getSessionUser, guard, json, notConfigured } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/** Everything the account page shows: keys, Macs, orders and message preferences. */
export function GET() {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const store = getStore()
    // Keep the profile in step with the auth user so receipts and texts have somewhere to go.
    const profile = await store.upsertProfile({ userId: user.id, phone: user.phone, email: user.email })
    const [licenses, devices, orders] = await Promise.all([
      store.listLicensesByUser(user.id),
      store.listDevicesByUser(user.id),
      store.listOrdersByUser(user.id),
    ])

    const body: AccountResponse = {
      user,
      licenses: licenses.map((l) => {
        const status = effectiveStatus(l)
        return {
          key: l.key,
          planId: l.planId,
          status,
          mode: l.mode,
          startsAt: l.startsAt,
          expiresAt: l.expiresAt,
          renews: l.mode === 'subscription' && status === 'active',
        }
      }),
      devices: devices.map((d) => ({ id: d.id, name: d.name, kind: d.kind, lastSeen: d.lastSeen, current: false, licenseKey: d.licenseKey })),
      orders: orders.map((o) => ({
        id: o.id,
        planId: o.planId,
        mode: o.mode,
        amountCents: o.amountCents,
        currency: o.currency,
        createdAt: o.createdAt,
      })),
      prefs: { sms: profile.smsOptIn, email: profile.emailOptIn },
    }
    return json(body)
  })
}
