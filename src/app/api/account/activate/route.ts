import type { AccountLicense } from '@/lib/account-types'
import { supabaseConfigured } from '@/lib/server/env'
import { effectiveStatus, isKeyShape, normalizeKey } from '@/lib/server/licensing'
import { clientIp, rateLimit } from '@/lib/server/ratelimit'
import { authRequired, getSessionUser, guard, json, notConfigured, readJson } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/** Attaches a key you were given, such as a gift or a support replacement, to your account. */
export function POST(request: Request) {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const limit = rateLimit(`claim:${user.id}:${clientIp(request)}`, 10, 10 * 60_000)
    if (!limit.ok) return json({ error: 'rate_limited' }, 429, { 'Retry-After': String(limit.retryAfter) })

    const body = await readJson(request)
    const key = normalizeKey(typeof body?.key === 'string' ? body.key : '')
    if (!isKeyShape(key)) return json({ error: 'not_found' }, 404)

    const store = getStore()
    const license = await store.getLicenseByKey(key)
    if (!license) return json({ error: 'not_found' }, 404)
    if (license.userId && license.userId !== user.id) return json({ error: 'already_claimed' }, 409)

    const claimed = license.userId ? license : await store.updateLicense(license.id, { userId: user.id })
    const status = effectiveStatus(claimed)
    const out: AccountLicense = {
      key: claimed.key,
      planId: claimed.planId,
      status,
      mode: claimed.mode,
      startsAt: claimed.startsAt,
      expiresAt: claimed.expiresAt,
      renews: claimed.mode === 'subscription' && status === 'active',
    }
    return json({ license: out })
  })
}
