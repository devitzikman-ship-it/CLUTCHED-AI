import { randomUUID } from 'node:crypto'
import type {
  DeviceRow,
  LicenseRow,
  OrderRow,
  ProfileRow,
  Store,
} from '@/lib/server/store'

/** In-memory store for tests and local experiments. Not for production. */
export function createMemoryStore(now: () => Date = () => new Date()): Store {
  const profiles = new Map<string, ProfileRow>()
  const licenses = new Map<string, LicenseRow>()
  const devices = new Map<string, DeviceRow>()
  const orders = new Map<string, OrderRow>()
  const events = new Set<string>()
  const notes = new Set<string>()
  const iso = () => now().toISOString()
  const findLicense = (pick: (l: LicenseRow) => boolean) => [...licenses.values()].find(pick) ?? null

  return {
    async getProfile(userId) {
      return profiles.get(userId) ?? null
    },
    async upsertProfile(patch) {
      const current = profiles.get(patch.userId)
      const next: ProfileRow = {
        userId: patch.userId,
        phone: patch.phone ?? current?.phone ?? null,
        email: patch.email ?? current?.email ?? null,
        smsOptIn: patch.smsOptIn ?? current?.smsOptIn ?? false,
        emailOptIn: patch.emailOptIn ?? current?.emailOptIn ?? true,
        stripeCustomerId: patch.stripeCustomerId ?? current?.stripeCustomerId ?? null,
        consentedAt: patch.consentedAt ?? current?.consentedAt ?? null,
      }
      profiles.set(next.userId, next)
      return next
    },
    async findProfileByPhone(phone) {
      return [...profiles.values()].find((p) => p.phone === phone) ?? null
    },
    async listOptedIn(channel) {
      return [...profiles.values()].filter((p) => (channel === 'sms' ? p.smsOptIn && p.phone : p.emailOptIn && p.email))
    },

    async createLicense(input) {
      const row: LicenseRow = { ...input, id: randomUUID(), createdAt: iso() }
      licenses.set(row.id, row)
      return row
    },
    async getLicenseByKey(key) {
      return findLicense((l) => l.key === key)
    },
    async getLicenseById(id) {
      return licenses.get(id) ?? null
    },
    async getLicenseBySubscription(subscriptionId) {
      return findLicense((l) => l.stripeSubscriptionId === subscriptionId)
    },
    async getLicenseBySession(sessionId) {
      return findLicense((l) => l.stripeSessionId === sessionId)
    },
    async getLicenseByPaymentIntent(paymentIntentId) {
      return findLicense((l) => l.stripePaymentIntentId === paymentIntentId)
    },
    async listLicensesByUser(userId) {
      return [...licenses.values()].filter((l) => l.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async updateLicense(id, patch) {
      const current = licenses.get(id)
      if (!current) throw new Error('license not found')
      const next = { ...current, ...patch }
      licenses.set(id, next)
      return next
    },
    async listExpiringBetween(fromIso, toIso) {
      return [...licenses.values()].filter((l) => l.status !== 'revoked' && l.expiresAt >= fromIso && l.expiresAt <= toIso)
    },

    async listDevices(licenseId) {
      return [...devices.values()].filter((d) => d.licenseId === licenseId)
    },
    async listDevicesByUser(userId) {
      const mine = new Map([...licenses.values()].filter((l) => l.userId === userId).map((l) => [l.id, l.key]))
      return [...devices.values()].filter((d) => mine.has(d.licenseId)).map((d) => ({ ...d, licenseKey: mine.get(d.licenseId) ?? '' }))
    },
    async upsertDevice({ licenseId, fingerprint, name, kind }) {
      const existing = [...devices.values()].find((d) => d.licenseId === licenseId && d.fingerprint === fingerprint)
      const row: DeviceRow = existing
        ? { ...existing, name, kind, lastSeen: iso() }
        : { id: randomUUID(), licenseId, fingerprint, name, kind, lastSeen: iso(), createdAt: iso() }
      devices.set(row.id, row)
      return row
    },
    async touchDevice(licenseId, fingerprint) {
      const existing = [...devices.values()].find((d) => d.licenseId === licenseId && d.fingerprint === fingerprint)
      if (!existing) return null
      const row = { ...existing, lastSeen: iso() }
      devices.set(row.id, row)
      return row
    },
    async removeDevice(deviceId, userId) {
      const device = devices.get(deviceId)
      if (!device) return false
      const owner = licenses.get(device.licenseId)?.userId
      if (owner !== userId) return false
      return devices.delete(deviceId)
    },

    async createOrder(input) {
      const row: OrderRow = { ...input, id: randomUUID(), createdAt: iso() }
      orders.set(row.id, row)
      return row
    },
    async getOrderByInvoice(invoiceId) {
      return [...orders.values()].find((o) => o.stripeInvoiceId === invoiceId) ?? null
    },
    async getOrderBySession(sessionId) {
      return [...orders.values()].find((o) => o.stripeSessionId === sessionId) ?? null
    },
    async listOrdersByUser(userId) {
      return [...orders.values()].filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },

    async recordEvent(eventId) {
      if (events.has(eventId)) return false
      events.add(eventId)
      return true
    },
    async hasEvent(eventId) {
      return events.has(eventId)
    },
    async hasNotification(userId, kind, refId) {
      return notes.has(`${userId}:${kind}:${refId}`)
    },
    async recordNotification(userId, _channel, kind, refId) {
      notes.add(`${userId}:${kind}:${refId}`)
    },
  }
}
