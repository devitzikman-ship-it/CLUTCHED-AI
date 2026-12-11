import { app, net } from 'electron'
import { createHash } from 'node:crypto'
import os from 'node:os'
import { machineIdSync } from 'node-machine-id'
import { verifyEntitlement } from '../../../src/lib/server/entitlement'
import { API_BASE, OFFLINE_GRACE_SECONDS } from './config'
import { LICENSE_PUBLIC_KEY } from './license-public-key'
import { secure } from './secure-store'
import type { ActivateReason, ActivateResult, ApiResult, LicenseState, PlanInfo } from '../shared/types'

declare const __DEMO__: boolean

/**
 * License handling. Everything that decides "may this person use the app" happens here, in the main
 * process, and is checked against a server-signed token. The renderer only ever sees the result.
 *
 * What stops a crack: the features that matter call our server (see api()), and the server checks the
 * license on every call. Patching this file only unlocks the empty shell.
 */

type Stored = { key: string; token: string; plan: PlanInfo; expiresAt: string; demo?: boolean; lastSeen: number }

const KEY = 'license'
const DEMO_KEY = 'MNTH-DEMO-0000-0001'

let cachedDeviceId: string | null = null
/** Stable per computer, hashed so the raw machine id never leaves it. */
function deviceId(): string {
  cachedDeviceId ??= createHash('sha256').update(`clutched-device:${machineIdSync(true)}`).digest('hex')
  return cachedDeviceId
}

const read = (): Stored | null => {
  const raw = secure.get(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Stored
  } catch {
    return null
  }
}
const write = (value: Stored) => secure.set(KEY, JSON.stringify(value))
const clear = () => secure.remove(KEY)

const nowSeconds = () => Math.floor(Date.now() / 1000)
const demoAllowed = () => __DEMO__ && !app.isPackaged && process.env.CLUTCHED_DEMO === '1'

function evaluate(rec: Stored | null): LicenseState {
  if (!rec) return { status: 'none' }
  const now = Date.now()
  if (Date.parse(rec.expiresAt) <= now) return { status: 'locked', reason: 'expired' }
  // A clock set backwards to stretch a token is caught until the next online check.
  if (now < rec.lastSeen - 10 * 60_000) return { status: 'locked', reason: 'clock' }

  if (rec.demo) {
    return demoAllowed() ? { status: 'active', plan: rec.plan, expiresAt: rec.expiresAt, offline: false, demo: true } : { status: 'locked', reason: 'invalid' }
  }

  const check = verifyEntitlement(rec.token, LICENSE_PUBLIC_KEY, { deviceId: deviceId(), nowSeconds: nowSeconds() })
  if (check.ok) return { status: 'active', plan: rec.plan, expiresAt: rec.expiresAt, offline: false, demo: false }
  if (check.reason === 'expired') {
    return nowSeconds() < check.claims.exp + OFFLINE_GRACE_SECONDS
      ? { status: 'active', plan: rec.plan, expiresAt: rec.expiresAt, offline: true, demo: false }
      : { status: 'locked', reason: 'offline_grace_over' }
  }
  return { status: 'locked', reason: 'invalid' }
}

export function state(): LicenseState {
  const rec = read()
  const result = evaluate(rec)
  if (rec && result.status === 'active') write({ ...rec, lastSeen: Math.max(rec.lastSeen, Date.now()) })
  return result
}

type ServerAnswer = { status: number; json: Record<string, unknown> | null }

async function post(path: string, body: unknown, headers: Record<string, string> = {}): Promise<ServerAnswer | null> {
  try {
    const res = await net.fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-clutched-version': app.getVersion(), ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
    const json = (await res.json().catch(() => null)) as Record<string, unknown> | null
    return { status: res.status, json }
  } catch {
    return null
  }
}

const KNOWN: ActivateReason[] = ['invalid_key', 'expired', 'revoked', 'device_limit', 'belongs_to_other', 'upgrade_required', 'rate_limited', 'auth_required', 'not_registered', 'bad_request']

function failure(answer: ServerAnswer | null): { ok: false; reason: ActivateReason } {
  if (!answer) return { ok: false, reason: 'network' }
  const reason = answer.json?.reason
  if (typeof reason === 'string' && (KNOWN as string[]).includes(reason)) return { ok: false, reason: reason as ActivateReason }
  if (answer.status === 501 || answer.json?.error === 'not_configured') return { ok: false, reason: 'not_configured' }
  if (answer.status === 429) return { ok: false, reason: 'rate_limited' }
  if (answer.status === 401) return { ok: false, reason: 'auth_required' }
  return { ok: false, reason: 'network' }
}

/** Accept a server answer only if its token is signed by us, for this computer, and not expired. */
function accept(key: string, answer: ServerAnswer): ActivateResult {
  const body = answer.json
  const token = typeof body?.token === 'string' ? body.token : ''
  const plan = body?.plan as PlanInfo | undefined
  const expiresAt = typeof body?.expiresAt === 'string' ? body.expiresAt : ''
  if (!body?.valid || !token || !plan || !expiresAt) return { ok: false, reason: 'unsigned' }
  const check = verifyEntitlement(token, LICENSE_PUBLIC_KEY, { deviceId: deviceId() })
  if (!check.ok) return { ok: false, reason: 'unsigned' }
  write({ key, token, plan, expiresAt, lastSeen: Date.now() })
  return { ok: true, state: evaluate(read()) }
}

export async function activate(rawKey: string, accessToken: string): Promise<ActivateResult> {
  const key = rawKey.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{4})(?=.)/g, '$1-').slice(0, 19)
  if (!/^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/.test(key)) return { ok: false, reason: 'invalid_key' }

  if (demoAllowed() && key === DEMO_KEY) {
    write({ key, token: 'demo', plan: { id: 'month', name: 'Month' }, expiresAt: new Date(Date.now() + 27 * 86_400_000).toISOString(), demo: true, lastSeen: Date.now() })
    return { ok: true, state: evaluate(read()) }
  }

  const answer = await post('/api/app/activate', { key, deviceId: deviceId(), deviceName: os.hostname(), kind: os.platform() === 'win32' ? 'desktop' : 'laptop' }, { authorization: `Bearer ${accessToken}` })
  if (!answer || answer.status >= 400 || !answer.json?.valid) return failure(answer)
  return accept(key, answer)
}

/** Fetches a fresh token. Offline keeps the current one until the grace period ends. */
export async function refresh(): Promise<ActivateResult> {
  const rec = read()
  if (!rec) return { ok: false, reason: 'invalid_key' }
  if (rec.demo) return { ok: true, state: evaluate(rec) }

  const answer = await post('/api/app/validate', { key: rec.key, deviceId: deviceId() })
  if (!answer) return { ok: true, state: evaluate(rec) }
  if (answer.status >= 400 || !answer.json?.valid) {
    const result = failure(answer)
    // A definite "no" removes the license. Anything else (rate limit, outage) leaves it alone.
    if (['expired', 'revoked', 'invalid_key', 'not_registered', 'device_limit'].includes(result.reason)) clear()
    return result
  }
  return accept(rec.key, answer)
}

export function deactivate(): void {
  clear()
}

/**
 * Calls a server feature on behalf of the renderer. Only /api/ai/* is reachable. The signed token is
 * attached here, so the page never holds it, and the server re-checks the license on every request.
 */
export async function api(path: string, body: unknown): Promise<ApiResult> {
  if (!/^\/api\/ai\/[a-z0-9/_-]*$/i.test(path) || path.includes('..')) return { ok: false, status: 400, body: { error: 'path_not_allowed' } }
  let rec = read()
  if (rec && !rec.demo && verifyEntitlement(rec.token, LICENSE_PUBLIC_KEY, { deviceId: deviceId() }).ok === false) {
    await refresh()
    rec = read()
  }
  if (!rec) return { ok: false, status: 401, body: { error: 'not_activated' } }
  if (rec.demo) return { ok: true, status: 200, body: { ok: true, demo: true } }

  const answer = await post(path, body ?? {}, { authorization: `Bearer ${rec.token}` })
  if (!answer) return { ok: false, status: 0, body: { error: 'network' } }
  return { ok: answer.status < 400, status: answer.status, body: answer.json }
}
