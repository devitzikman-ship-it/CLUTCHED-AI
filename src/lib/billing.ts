import type { PackId } from '@/lib/plans'
import type { ServerStatus } from '@/lib/account-types'

export type CheckoutOutcome =
  | { kind: 'redirect'; url: string }
  | { kind: 'demo' }
  | { kind: 'auth_required' }
  | { kind: 'error'; message: string }

export async function beginCheckout(packId: PackId): Promise<CheckoutOutcome> {
  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packId }),
    })
    if (res.status === 501) return { kind: 'demo' }
    if (res.status === 401) return { kind: 'auth_required' }
    const body = (await res.json().catch(() => null)) as { url?: string; error?: string } | null
    if (res.ok && body?.url) return { kind: 'redirect', url: body.url }
    return { kind: 'error', message: 'We could not start checkout. Try again.' }
  } catch {
    return { kind: 'error', message: 'Check your connection and try again.' }
  }
}

export async function openBillingPortal(): Promise<string | null> {
  try {
    const res = await fetch('/api/billing/portal', { method: 'POST' })
    const body = (await res.json().catch(() => null)) as { url?: string } | null
    return res.ok && body?.url ? body.url : null
  } catch {
    return null
  }
}

let cached: Promise<ServerStatus | null> | null = null
export function serverStatus(): Promise<ServerStatus | null> {
  cached ??= fetch('/api/status')
    .then((r) => (r.ok ? (r.json() as Promise<ServerStatus>) : null))
    .catch(() => null)
  return cached
}
