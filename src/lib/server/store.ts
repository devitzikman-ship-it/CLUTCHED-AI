import type { PlanId, PurchaseMode } from '@/lib/plans'

export type LicenseStatus = 'active' | 'canceled' | 'revoked'

export type ProfileRow = {
  userId: string
  phone: string | null
  email: string | null
  smsOptIn: boolean
  emailOptIn: boolean
  stripeCustomerId: string | null
  consentedAt: string | null
}

export type LicenseRow = {
  id: string
  key: string
  userId: string | null
  planId: PlanId
  mode: PurchaseMode
  status: LicenseStatus
  startsAt: string
  expiresAt: string
  stripeSubscriptionId: string | null
  stripeSessionId: string | null
  stripePaymentIntentId: string | null
  createdAt: string
}

export type DeviceRow = {
  id: string
  licenseId: string
  fingerprint: string
  name: string
  kind: 'laptop' | 'desktop'
  lastSeen: string
  createdAt: string
}

export type OrderRow = {
  id: string
  userId: string | null
  licenseId: string | null
  stripeSessionId: string | null
  stripeInvoiceId: string | null
  planId: PlanId
  mode: PurchaseMode
  amountCents: number
  currency: string
  status: string
  createdAt: string
}

export type NewLicense = Omit<LicenseRow, 'id' | 'createdAt'>
export type NewOrder = Omit<OrderRow, 'id' | 'createdAt'>
export type LicensePatch = Partial<Pick<LicenseRow, 'expiresAt' | 'status' | 'userId'>>
export type ProfilePatch = Partial<Omit<ProfileRow, 'userId'>> & { userId: string }

/** Every database operation the server needs. Supabase in production, memory in tests. */
export interface Store {
  getProfile(userId: string): Promise<ProfileRow | null>
  upsertProfile(patch: ProfilePatch): Promise<ProfileRow>
  findProfileByPhone(phone: string): Promise<ProfileRow | null>
  listOptedIn(channel: 'sms' | 'email'): Promise<ProfileRow[]>

  createLicense(license: NewLicense): Promise<LicenseRow>
  getLicenseByKey(key: string): Promise<LicenseRow | null>
  getLicenseById(id: string): Promise<LicenseRow | null>
  getLicenseBySubscription(subscriptionId: string): Promise<LicenseRow | null>
  getLicenseBySession(sessionId: string): Promise<LicenseRow | null>
  getLicenseByPaymentIntent(paymentIntentId: string): Promise<LicenseRow | null>
  listLicensesByUser(userId: string): Promise<LicenseRow[]>
  updateLicense(id: string, patch: LicensePatch): Promise<LicenseRow>
  listExpiringBetween(fromIso: string, toIso: string): Promise<LicenseRow[]>

  listDevices(licenseId: string): Promise<DeviceRow[]>
  listDevicesByUser(userId: string): Promise<(DeviceRow & { licenseKey: string })[]>
  upsertDevice(device: { licenseId: string; fingerprint: string; name: string; kind: DeviceRow['kind'] }): Promise<DeviceRow>
  touchDevice(licenseId: string, fingerprint: string): Promise<DeviceRow | null>
  removeDevice(deviceId: string, userId: string): Promise<boolean>

  createOrder(order: NewOrder): Promise<OrderRow>
  getOrderByInvoice(invoiceId: string): Promise<OrderRow | null>
  getOrderBySession(sessionId: string): Promise<OrderRow | null>
  listOrdersByUser(userId: string): Promise<OrderRow[]>

  /** Returns false if this event id was already recorded. */
  recordEvent(eventId: string, type: string): Promise<boolean>
  hasEvent(eventId: string): Promise<boolean>
  hasNotification(userId: string, kind: string, refId: string): Promise<boolean>
  recordNotification(userId: string, channel: string, kind: string, refId: string): Promise<void>
}
