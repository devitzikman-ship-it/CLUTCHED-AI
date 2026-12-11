import { createHash, createPrivateKey, createPublicKey, randomUUID, sign, verify, type KeyObject } from 'node:crypto'
import type { PlanId } from '@/lib/plans'

/**
 * Entitlement tokens. The server signs a short-lived statement "this device may use this license".
 * The desktop app embeds only the PUBLIC key, so it can check a token offline but can never mint one.
 * Format: base64url(header).base64url(claims).base64url(signature), algorithm Ed25519 (EdDSA).
 */

export const TOKEN_TTL_SECONDS = 24 * 3600

export type EntitlementClaims = {
  v: 1
  iss: 'clutched'
  /** The account the license belongs to, when it has one. */
  sub: string | null
  /** License id, never the license key itself. */
  lic: string
  plan: PlanId
  /** SHA-256 of the device id, so the token only works on the Mac or PC it was issued to. */
  did: string
  iat: number
  exp: number
  jti: string
}

export type VerifyResult =
  | { ok: true; claims: EntitlementClaims }
  | { ok: false; reason: 'malformed' | 'bad_signature' }
  /** The signature is good but the token cannot be used. The claims are included so callers can apply a grace period. */
  | { ok: false; reason: 'expired' | 'wrong_device' | 'not_yet_valid'; claims: EntitlementClaims }

const b64u = (input: Buffer | string) => Buffer.from(input).toString('base64url')
const HEADER = b64u(JSON.stringify({ alg: 'EdDSA', typ: 'CLT' }))

export const hashDevice = (deviceId: string): string => createHash('sha256').update(`clutched:${deviceId}`).digest('hex').slice(0, 32)

/** Accepts a PEM, or a PEM that was base64 encoded so it fits in one environment variable line. */
export function parsePem(value: string): string {
  const v = value.trim()
  return v.includes('-----BEGIN') ? v : Buffer.from(v, 'base64').toString('utf8')
}

export const privateKeyFrom = (pem: string): KeyObject => createPrivateKey(parsePem(pem))
export const publicKeyFrom = (pem: string): KeyObject => (pem.includes('PRIVATE') || !pem.includes('BEGIN') ? createPublicKey(privateKeyFrom(pem)) : createPublicKey(parsePem(pem)))

export function signEntitlement(
  input: { sub: string | null; lic: string; plan: PlanId; deviceId: string },
  privatePem: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  ttl: number = TOKEN_TTL_SECONDS,
): string {
  const claims: EntitlementClaims = {
    v: 1,
    iss: 'clutched',
    sub: input.sub,
    lic: input.lic,
    plan: input.plan,
    did: hashDevice(input.deviceId),
    iat: nowSeconds,
    exp: nowSeconds + ttl,
    jti: randomUUID(),
  }
  const body = `${HEADER}.${b64u(JSON.stringify(claims))}`
  const signature = sign(null, Buffer.from(body), privateKeyFrom(privatePem))
  return `${body}.${b64u(signature)}`
}

export function verifyEntitlement(
  token: string,
  keyPem: string,
  options: { deviceId?: string; nowSeconds?: number; skewSeconds?: number } = {},
): VerifyResult {
  const parts = token.split('.')
  if (parts.length !== 3 || parts[0] !== HEADER) return { ok: false, reason: 'malformed' }
  const [header, payload, signature] = parts as [string, string, string]

  let valid = false
  try {
    valid = verify(null, Buffer.from(`${header}.${payload}`), publicKeyFrom(keyPem), Buffer.from(signature, 'base64url'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (!valid) return { ok: false, reason: 'bad_signature' }

  let claims: EntitlementClaims
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as EntitlementClaims
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (claims.v !== 1 || claims.iss !== 'clutched' || typeof claims.exp !== 'number' || typeof claims.iat !== 'number') {
    return { ok: false, reason: 'malformed' }
  }

  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000)
  const skew = options.skewSeconds ?? 120
  if (claims.iat > now + skew) return { ok: false, reason: 'not_yet_valid', claims }
  // A token for another computer is never usable, even inside a grace period, so check it first.
  if (options.deviceId !== undefined && claims.did !== hashDevice(options.deviceId)) return { ok: false, reason: 'wrong_device', claims }
  if (claims.exp <= now) return { ok: false, reason: 'expired', claims }
  return { ok: true, claims }
}
