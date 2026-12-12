import { isPackId } from '@/lib/plans'
import { supabaseConfigured, supabaseServiceKey, supabaseUrl } from '@/lib/server/env'
import { authRequired, getSessionUser, guard, json, notConfigured, readJson } from '@/lib/server/session'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

function kolaClient() {
  return createClient(supabaseUrl(), supabaseServiceKey())
}

export function GET() {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const { data, error } = await kolaClient().rpc('get_auto_topup', { p_user_id: user.id })
    if (error || !data?.[0]) return json({ enabled: false, pack: 'starter', threshold: 10, hasPaymentMethod: false })

    const row = data[0]
    return json({
      enabled: row.enabled,
      pack: row.pack,
      threshold: row.threshold,
      hasPaymentMethod: Boolean(row.stripe_customer_id),
    })
  })
}

export function POST(request: Request) {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const body = await readJson(request)
    const enabled = typeof body?.enabled === 'boolean' ? body.enabled : false
    const pack = isPackId(body?.pack) ? body.pack : 'starter'
    const threshold = typeof body?.threshold === 'number' && body.threshold >= 1 && body.threshold <= 100
      ? Math.round(body.threshold)
      : 10

    const { error } = await kolaClient().rpc('set_auto_topup', {
      p_user_id: user.id,
      p_enabled: enabled,
      p_pack: pack,
      p_threshold: threshold,
    })

    if (error) {
      console.error('set_auto_topup failed:', error.message)
      return json({ error: 'update_failed' }, 500)
    }

    return json({ ok: true, enabled, pack, threshold })
  })
}
