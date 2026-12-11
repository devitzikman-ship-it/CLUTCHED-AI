import { supabaseConfigured } from '@/lib/server/env'
import { authRequired, getSessionUser, guard, json, notConfigured, readJson } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/**
 * Saves message preferences. Turning SMS on is the opt-in: it stores the time as proof of consent.
 * The page must show the consent text next to the control that sends this.
 */
export function POST(request: Request) {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const body = await readJson(request)
    const sms = body?.sms
    const email = body?.email
    if ((sms !== undefined && typeof sms !== 'boolean') || (email !== undefined && typeof email !== 'boolean')) {
      return json({ error: 'bad_request' }, 400)
    }
    if (sms === true && !user.phone) return json({ error: 'phone_required' }, 400)

    const saved = await getStore().upsertProfile({
      userId: user.id,
      phone: user.phone,
      email: user.email,
      ...(sms !== undefined ? { smsOptIn: sms } : {}),
      ...(email !== undefined ? { emailOptIn: email } : {}),
      ...(sms === true ? { consentedAt: new Date().toISOString() } : {}),
    })
    return json({ prefs: { sms: saved.smsOptIn, email: saved.emailOptIn } })
  })
}
