import { supabaseConfigured } from '@/lib/server/env'
import { authRequired, getSessionUser, guard, json, notConfigured } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/** Frees a Mac slot. Only the owner of the key can remove its devices. */
export function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()
    const { id } = await context.params
    const store = getStore()
    if (!(await store.removeDevice(id, user.id))) return json({ error: 'not_found' }, 404)
    const devices = await store.listDevicesByUser(user.id)
    return json({
      devices: devices.map((d) => ({ id: d.id, name: d.name, kind: d.kind, lastSeen: d.lastSeen, current: false, licenseKey: d.licenseKey })),
    })
  })
}
