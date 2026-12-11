/**
 * License and device boundary. Mock backed by localStorage so the Account page is fully usable.
 * Swap the bodies for real API calls. The signatures are the contract.
 *
 * Demo keys (any four groups of four letters or digits work for format):
 *   DAYY-DEMO-0000-0001  Day Pass        WEEK-DEMO-0000-0001  Week Pass
 *   MNTH-DEMO-0000-0001  Month           SEMS-DEMO-0000-0001  Semester
 *   EXPD-DEMO-0000-0001  expired         USED-DEMO-0000-0001  already in use
 *   FAIL-DEMO-0000-0001  network error
 */

import { plans, type PlanId } from '@/lib/plans'

export type License = {
  key: string
  planId: PlanId
  activatedAt: string
  expiresAt: string
}

export type Device = {
  id: string
  name: string
  kind: 'laptop' | 'desktop'
  lastSeen: string
  current: boolean
}

export type LicenseErrorCode = 'invalid_format' | 'not_found' | 'already_used' | 'network'
export type LicenseResult<T> = { ok: true; data: T } | { ok: false; error: { code: LicenseErrorCode; message: string } }

export const MAX_DEVICES = 2
export const DEMO_KEY = 'MNTH-DEMO-0000-0001'

const LICENSE_KEY = 'clutched.license.v1'
const DEVICES_KEY = 'clutched.devices.v1'
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const DAY = 86_400_000

const PREFIX: Record<string, PlanId> = { DAYY: 'starter', WEEK: 'starter', MNTH: 'exam', SEMS: 'semester' }

function load<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}
function save(key: string, value: unknown): void {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked */
  }
}

export function normalizeKey(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16)
  return (raw.match(/.{1,4}/g) ?? []).join('-')
}
export const isKeyComplete = (key: string): boolean => /^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/.test(key)

function issue(key: string, planId: PlanId, expired = false): License {
  const now = Date.now()
  const days = 365
  return {
    key,
    planId,
    activatedAt: new Date(expired ? now - (days + 2) * DAY : now).toISOString(),
    expiresAt: new Date(expired ? now - 2 * DAY : now + days * DAY).toISOString(),
  }
}

export async function getLicense(): Promise<License | null> {
  await wait(350)
  return load<License>(LICENSE_KEY)
}

export async function activateLicense(input: string): Promise<LicenseResult<License>> {
  await wait(900)
  const key = normalizeKey(input)
  if (!isKeyComplete(key)) return { ok: false, error: { code: 'invalid_format', message: 'Keys have four groups of four characters.' } }
  const head = key.slice(0, 4)
  if (head === 'FAIL') return { ok: false, error: { code: 'network', message: 'We could not reach the server. Try again.' } }
  if (head === 'USED') return { ok: false, error: { code: 'already_used', message: 'That key is already on two other Macs.' } }
  const planId = PREFIX[head]
  if (!planId && head !== 'EXPD') return { ok: false, error: { code: 'not_found', message: 'We do not recognize that key. Check it and try again.' } }
  const license = issue(key, planId ?? 'starter', head === 'EXPD')
  save(LICENSE_KEY, license)
  ensureDevices()
  return { ok: true, data: license }
}

/** Checkout stub. Replace with your payment provider, then return the license it issues. */
export async function purchasePlan(planId: PlanId): Promise<LicenseResult<License>> {
  await wait(1200)
  const plan = plans.find((p) => p.id === planId)
  if (!plan) return { ok: false, error: { code: 'not_found', message: 'That plan does not exist.' } }
  const key = `${Object.keys(PREFIX).find((k) => PREFIX[k] === planId) ?? 'MNTH'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  const license = issue(key, planId)
  save(LICENSE_KEY, license)
  ensureDevices()
  return { ok: true, data: license }
}

export function clearLicense(): void {
  save(LICENSE_KEY, null)
  save(DEVICES_KEY, null)
}

function ensureDevices(): void {
  if (load<Device[]>(DEVICES_KEY)) return
  const now = Date.now()
  save(DEVICES_KEY, [
    { id: 'dev_this', name: 'MacBook Air', kind: 'laptop', lastSeen: new Date(now).toISOString(), current: true },
    { id: 'dev_imac', name: 'Studio iMac', kind: 'desktop', lastSeen: new Date(now - 2 * DAY).toISOString(), current: false },
  ] satisfies Device[])
}

export async function listDevices(): Promise<Device[]> {
  await wait(300)
  return load<Device[]>(DEVICES_KEY) ?? []
}

export async function removeDevice(id: string): Promise<LicenseResult<Device[]>> {
  await wait(600)
  const devices = load<Device[]>(DEVICES_KEY) ?? []
  const target = devices.find((d) => d.id === id)
  if (!target) return { ok: false, error: { code: 'not_found', message: 'That Mac is already removed.' } }
  if (target.current) return { ok: false, error: { code: 'invalid_format', message: 'You cannot remove the Mac you are using.' } }
  const next = devices.filter((d) => d.id !== id)
  save(DEVICES_KEY, next)
  return { ok: true, data: next }
}
