import { getPlan } from '@/lib/plans'
import { licenseSigningConfigured, licenseSigningKey, minAppVersion } from '@/lib/server/env'
import { signEntitlement, TOKEN_TTL_SECONDS } from '@/lib/server/entitlement'
import { MAX_DEVICES, type DeviceResult } from '@/lib/server/licensing'
import { clientIp, rateLimit } from '@/lib/server/ratelimit'
import { json } from '@/lib/server/session'

const REASON_STATUS = {
  invalid_key: 404,
  expired: 403,
  revoked: 403,
  device_limit: 403,
  not_registered: 403,
} as const

/** True when version a is older than version b. Plain dotted numbers only. */
export function isOlder(a: string, b: string): boolean {
  const pa = a.split('.').map((n) => Number.parseInt(n, 10) || 0)
  const pb = b.split('.').map((n) => Number.parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0
    const y = pb[i] ?? 0
    if (x !== y) return x < y
  }
  return false
}

/** Kill switch for old builds. Set MIN_APP_VERSION to retire a leaked or cracked release. */
export function versionGate(request: Request): Response | null {
  const minimum = minAppVersion()
  if (!minimum) return null
  const version = request.headers.get('x-clutched-version') ?? '0'
  return isOlder(version, minimum) ? json({ valid: false, reason: 'upgrade_required', minimum }, 426) : null
}

/**
 * Throttles key guessing. Every call counts against the address. Failed guesses cost much more,
 * so an attacker gets a handful of tries per hour. Keys carry about 59 bits, so this is plenty.
 */
export function limited(request: Request, key: string): Response | null {
  const ip = clientIp(request)
  const checks = [rateLimit(`app:ip:${ip}`, 30, 60_000), rateLimit(`app:fail:${ip}`, 10, 3_600_000, Date.now(), true)]
  if (key) checks.push(rateLimit(`app:key:${key}`, 20, 60_000))
  const blocked = checks.find((c) => !c.ok)
  if (!blocked) return null
  return json({ valid: false, reason: 'rate_limited' }, 429, { 'Retry-After': String(blocked.retryAfter) })
}

/** Call when a key guess fails, so repeated misses from one address get locked out. */
export function noteFailure(request: Request, result: DeviceResult): void {
  if (!result.ok && result.reason === 'invalid_key') rateLimit(`app:fail:${clientIp(request)}`, 10, 3_600_000)
}

/** The one response shape the apps read. Includes a signed token when signing is configured. */
export function appResponse(result: DeviceResult, deviceId: string): Response {
  if (!result.ok) return json({ valid: false, reason: result.reason }, REASON_STATUS[result.reason])
  const plan = getPlan(result.license.planId)
  const token = licenseSigningConfigured()
    ? signEntitlement({ sub: result.license.userId, lic: result.license.id, plan: plan.id, deviceId }, licenseSigningKey())
    : null
  return json({
    valid: true,
    plan: { id: plan.id, name: plan.name },
    expiresAt: result.license.expiresAt,
    renews: result.license.mode === 'subscription' && result.license.status === 'active',
    devicesUsed: result.devicesUsed,
    devicesMax: MAX_DEVICES,
    token,
    tokenTtl: TOKEN_TTL_SECONDS,
  })
}

export const badRequest = () => json({ valid: false, reason: 'bad_request' }, 400)

export const str = (value: unknown, max = 200): string => (typeof value === 'string' ? value.trim().slice(0, max) : '')
