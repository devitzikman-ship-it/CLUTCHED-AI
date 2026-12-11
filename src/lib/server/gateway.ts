import { licenseSigningConfigured, licenseSigningKey } from '@/lib/server/env'
import { verifyEntitlement, type EntitlementClaims } from '@/lib/server/entitlement'
import { isUsable } from '@/lib/server/licensing'
import { clientIp, rateLimit } from '@/lib/server/ratelimit'
import { json } from '@/lib/server/session'
import type { LicenseRow, Store } from '@/lib/server/store'

export type Entitled = { ok: true; claims: EntitlementClaims; license: LicenseRow } | { ok: false; response: Response }

type Options = {
  /** Requests allowed per license per minute. */
  perMinute?: number
  /** Requests allowed per license per day. */
  perDay?: number
}

/**
 * The front door for anything the app asks the server to DO. This is where the value lives.
 *
 * It proves three things on every call: the token is signed by us and unexpired, the license
 * behind it is still valid right now (so revoking a key takes effect within one request), and the
 * caller is within its rate limit and daily quota. Third-party API keys stay on the server and
 * are used only after this passes. The app never holds them.
 *
 *   const gate = await requireEntitlement(request, getStore())
 *   if (!gate.ok) return gate.response
 *   // call your AI provider here with the server's key, then return the answer
 */
export async function requireEntitlement(request: Request, store: Store, options: Options = {}): Promise<Entitled> {
  if (!licenseSigningConfigured()) return { ok: false, response: json({ error: 'not_configured' }, 501) }

  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const verified = token ? verifyEntitlement(token, licenseSigningKey()) : null
  if (!verified || !verified.ok) return { ok: false, response: json({ error: 'invalid_token', reason: verified?.reason ?? 'missing' }, 401) }

  const license = await store.getLicenseById(verified.claims.lic)
  if (!license || !isUsable(license)) return { ok: false, response: json({ error: 'license_inactive' }, 403) }

  const minute = rateLimit(`gw:min:${license.id}`, options.perMinute ?? 30, 60_000)
  const day = rateLimit(`gw:day:${license.id}`, options.perDay ?? 2000, 86_400_000)
  const ip = rateLimit(`gw:ip:${clientIp(request)}`, 120, 60_000)
  const hit = [minute, day, ip].find((r) => !r.ok)
  if (hit) return { ok: false, response: json({ error: 'rate_limited' }, 429, { 'Retry-After': String(hit.retryAfter) }) }

  return { ok: true, claims: verified.claims, license }
}
