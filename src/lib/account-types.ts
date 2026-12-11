import type { PlanId, PurchaseMode } from '@/lib/plans'

/** Shapes shared by the API routes and the account page. Safe to import anywhere. */

export type ServerStatus = {
  stripe: boolean
  supabase: boolean
  email: boolean
  sms: boolean
  webhook: boolean
}

export type LicenseState = 'active' | 'expired' | 'canceled' | 'revoked'

export type AccountLicense = {
  key: string
  planId: PlanId
  status: LicenseState
  mode: PurchaseMode
  startsAt: string
  expiresAt: string
  /** True for an active subscription that will renew. */
  renews: boolean
}

export type AccountDevice = {
  id: string
  name: string
  kind: 'laptop' | 'desktop'
  lastSeen: string
  current: boolean
  licenseKey: string
}

export type AccountOrder = {
  id: string
  planId: PlanId
  mode: PurchaseMode
  amountCents: number
  currency: string
  createdAt: string
}

export type AccountPrefs = { sms: boolean; email: boolean }

export type AccountResponse = {
  user: { id: string; phone?: string; email?: string }
  licenses: AccountLicense[]
  devices: AccountDevice[]
  orders: AccountOrder[]
  prefs: AccountPrefs
}
