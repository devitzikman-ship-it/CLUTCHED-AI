import { cronSecret, supabaseConfigured } from '@/lib/server/env'
import { effectiveStatus } from '@/lib/server/licensing'
import { liveNotifier } from '@/lib/server/notify'
import { bearerMatches, guard, json, notConfigured } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'
import * as T from '@/lib/server/templates'

export const dynamic = 'force-dynamic'

/**
 * Runs daily from vercel.json. Warns people whose pass ends in the next 24 hours.
 * Subscriptions that will renew are skipped. Each license is warned once.
 */
export function GET(request: Request) {
  return guard(async () => {
    if (!supabaseConfigured() || !cronSecret()) return notConfigured()
    if (!bearerMatches(request, cronSecret())) return json({ error: 'unauthorized' }, 401)

    const store = getStore()
    const now = new Date()
    const soon = await store.listExpiringBetween(now.toISOString(), new Date(now.getTime() + 24 * 3_600_000).toISOString())

    let notified = 0
    for (const license of soon) {
      if (!license.userId || effectiveStatus(license, now) === 'active' && license.mode === 'subscription') continue
      if (await store.hasNotification(license.userId, 'expiring', license.id)) continue
      const profile = await store.getProfile(license.userId)
      if (!profile) continue

      if (profile.email) await liveNotifier.email({ to: profile.email, ...T.expiringSoon({ planId: license.planId, expiresAt: license.expiresAt }) })
      if (profile.phone) await liveNotifier.sms({ to: profile.phone, body: T.smsExpiring(license.planId) })
      await store.recordNotification(license.userId, 'email+sms', 'expiring', license.id)
      notified++
    }
    return json({ checked: soon.length, notified })
  })
}
