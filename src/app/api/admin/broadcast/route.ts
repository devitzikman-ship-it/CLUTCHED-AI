import { adminSecret, supabaseConfigured } from '@/lib/server/env'
import { broadcast } from '@/lib/server/broadcast'
import { liveNotifier } from '@/lib/server/notify'
import { bearerMatches, guard, json, notConfigured, readJson } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * Send a product update to everyone who opted in. Protected by ADMIN_SECRET.
 *   curl -X POST https://your-site/api/admin/broadcast -H "Authorization: Bearer $ADMIN_SECRET" \
 *     -H "content-type: application/json" -d '{"channel":"email","subject":"New: Exam Day mode","message":"...","dryRun":true}'
 */
export function POST(request: Request) {
  return guard(async () => {
    if (!supabaseConfigured() || !adminSecret()) return notConfigured()
    if (!bearerMatches(request, adminSecret())) return json({ error: 'unauthorized' }, 401)

    const body = await readJson(request)
    const channel = body?.channel
    const message = typeof body?.message === 'string' ? body.message.trim() : ''
    if ((channel !== 'email' && channel !== 'sms') || !message) return json({ error: 'bad_request' }, 400)
    if (channel === 'sms' && message.length > 300) return json({ error: 'sms_too_long' }, 400)
    if (channel === 'email' && typeof body?.subject !== 'string') return json({ error: 'subject_required' }, 400)

    const result = await broadcast({
      store: getStore(),
      notifier: liveNotifier,
      channel,
      message,
      subject: typeof body?.subject === 'string' ? body.subject : undefined,
      dryRun: body?.dryRun === true,
    })
    return json(result)
  })
}
