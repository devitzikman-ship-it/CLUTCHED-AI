import { randomInt } from 'node:crypto'
import { getPlan, planDays, type PlanId, type PurchaseMode } from '@/lib/plans'
import type { DeviceRow, LicenseRow, Store } from '@/lib/server/store'

export const MAX_DEVICES = 2
const DAY_MS = 86_400_000

/** No 0, O, 1, I or L, so a key read off a screen is hard to mistype. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const PREFIX: Record<PlanId, string> = { starter: 'STRT', exam: 'EXAM', semester: 'SEMS' }

export type Clock = () => Date
const systemClock: Clock = () => new Date()

function group(length: number): string {
  let out = ''
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)]
  return out
}

/** XXXX-XXXX-XXXX-XXXX. The first group names the plan. */
export function generateKey(planId: PlanId): string {
  return `${PREFIX[planId]}-${group(4)}-${group(4)}-${group(4)}`
}

export function normalizeKey(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16)
  return (raw.match(/.{1,4}/g) ?? []).join('-')
}

export const isKeyShape = (key: string): boolean => /^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/.test(key)

export async function uniqueKey(store: Store, planId: PlanId): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const key = generateKey(planId)
    if (!(await store.getLicenseByKey(key))) return key
  }
  throw new Error('could not generate a unique license key')
}

export type EffectiveStatus = 'active' | 'expired' | 'canceled' | 'revoked'

/** Canceled means a subscription that will not renew. Access continues until it expires. */
export function effectiveStatus(license: LicenseRow, now: Date = new Date()): EffectiveStatus {
  if (license.status === 'revoked') return 'revoked'
  if (Date.parse(license.expiresAt) <= now.getTime()) return 'expired'
  return license.status === 'canceled' ? 'canceled' : 'active'
}

export const isUsable = (license: LicenseRow, now: Date = new Date()): boolean => {
  const s = effectiveStatus(license, now)
  return s === 'active' || s === 'canceled'
}

type IssueArgs = {
  store: Store
  userId: string | null
  planId: PlanId
  mode: PurchaseMode
  sessionId?: string | null
  subscriptionId?: string | null
  paymentIntentId?: string | null
  clock?: Clock
}

export async function issueLicense(args: IssueArgs): Promise<LicenseRow> {
  const clock = args.clock ?? systemClock
  const plan = getPlan(args.planId)
  const start = clock()
  return args.store.createLicense({
    key: await uniqueKey(args.store, args.planId),
    userId: args.userId,
    planId: args.planId,
    mode: args.mode,
    status: 'active',
    startsAt: start.toISOString(),
    expiresAt: new Date(start.getTime() + planDays(args.planId) * DAY_MS).toISOString(),
    stripeSubscriptionId: args.subscriptionId ?? null,
    stripeSessionId: args.sessionId ?? null,
    stripePaymentIntentId: args.paymentIntentId ?? null,
  })
}

/** Adds days from the later of now and the current expiry, so early renewals never lose time. */
export async function extendLicense(store: Store, license: LicenseRow, days: number, clock: Clock = systemClock): Promise<LicenseRow> {
  const base = Math.max(clock().getTime(), Date.parse(license.expiresAt))
  return store.updateLicense(license.id, {
    expiresAt: new Date(base + days * DAY_MS).toISOString(),
    status: license.status === 'revoked' ? 'revoked' : 'active',
  })
}

export type DeviceResult =
  | { ok: true; license: LicenseRow; device: DeviceRow; devicesUsed: number }
  | { ok: false; reason: 'invalid_key' | 'expired' | 'revoked' | 'device_limit' | 'not_registered' }

async function usableLicense(store: Store, rawKey: string, clock: Clock) {
  const key = normalizeKey(rawKey)
  if (!isKeyShape(key)) return { ok: false as const, reason: 'invalid_key' as const }
  const license = await store.getLicenseByKey(key)
  if (!license) return { ok: false as const, reason: 'invalid_key' as const }
  const status = effectiveStatus(license, clock())
  if (status === 'revoked') return { ok: false as const, reason: 'revoked' as const }
  if (status === 'expired') return { ok: false as const, reason: 'expired' as const }
  return { ok: true as const, license }
}

type DeviceArgs = {
  store: Store
  key: string
  fingerprint: string
  name?: string
  kind?: DeviceRow['kind']
  clock?: Clock
}

/** Registers a Mac against a key. The same Mac again is fine. A third Mac is refused. */
export async function activateDevice({ store, key, fingerprint, name = 'Mac', kind = 'laptop', clock = systemClock }: DeviceArgs): Promise<DeviceResult> {
  const found = await usableLicense(store, key, clock)
  if (!found.ok) return found
  const existing = await store.listDevices(found.license.id)
  const known = existing.some((d) => d.fingerprint === fingerprint)
  if (!known && existing.length >= MAX_DEVICES) return { ok: false, reason: 'device_limit' }
  const device = await store.upsertDevice({ licenseId: found.license.id, fingerprint, name: name.slice(0, 60), kind })
  return { ok: true, license: found.license, device, devicesUsed: known ? existing.length : existing.length + 1 }
}

/** The Mac app calls this on launch. The device must already be registered. */
export async function validateDevice({ store, key, fingerprint, clock = systemClock }: Omit<DeviceArgs, 'name' | 'kind'>): Promise<DeviceResult> {
  const found = await usableLicense(store, key, clock)
  if (!found.ok) return found
  const device = await store.touchDevice(found.license.id, fingerprint)
  if (!device) return { ok: false, reason: 'not_registered' }
  const devices = await store.listDevices(found.license.id)
  return { ok: true, license: found.license, device, devicesUsed: devices.length }
}
