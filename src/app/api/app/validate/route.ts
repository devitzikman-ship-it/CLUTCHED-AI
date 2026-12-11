import { normalizeKey, validateDevice } from '@/lib/server/licensing'
import { guard, readJson } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'
import { appResponse, badRequest, limited, noteFailure, str, versionGate } from '@/app/api/app/_shared'

export const dynamic = 'force-dynamic'

/** The app calls this on launch and every few hours. It returns a fresh signed token. */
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

    const result = await validateDevice({ store: getStore(), key, fingerprint: deviceId })
    noteFailure(request, result)
    return appResponse(result, deviceId)
  })
}
