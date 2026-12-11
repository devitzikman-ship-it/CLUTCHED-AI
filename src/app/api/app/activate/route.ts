import { activateDevice, normalizeKey } from '@/lib/server/licensing'
import { getBearerUser, guard, json, readJson } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'
import { appResponse, badRequest, limited, noteFailure, str, versionGate } from '@/app/api/app/_shared'

export const dynamic = 'force-dynamic'

/**
 * The desktop app registers a computer against a key. Up to two computers per key.
 * The person must be signed in. The first activation binds the key to their account, and nobody
 * else can use that key afterwards.
 */
export function POST(request: Request) {
  return guard(async () => {
    const outdated = versionGate(request)
    if (outdated) return outdated

    const body = await readJson(request)
    const key = normalizeKey(str(body?.key, 40))
    const deviceId = str(body?.deviceId, 120)
    if (!body || !key || !deviceId) return badRequest()

    const blocked = limited(request, key)
    if (blocked) return blocked

    const user = await getBearerUser(request)
    if (!user) return json({ valid: false, reason: 'auth_required' }, 401)

    const store = getStore()
    const existing = await store.getLicenseByKey(key)
    if (existing?.userId && existing.userId !== user.id) return json({ valid: false, reason: 'belongs_to_other' }, 403)
    if (existing && !existing.userId) await store.updateLicense(existing.id, { userId: user.id })

    const result = await activateDevice({
      store,
      key,
      fingerprint: deviceId,
      name: str(body.deviceName, 60) || 'Computer',
      kind: body.kind === 'desktop' ? 'desktop' : 'laptop',
    })
    noteFailure(request, result)
    return appResponse(result, deviceId)
  })
}
