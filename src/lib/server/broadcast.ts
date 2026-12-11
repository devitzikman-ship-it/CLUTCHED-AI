import type { Notifier } from '@/lib/server/notify'
import type { Store } from '@/lib/server/store'
import * as T from '@/lib/server/templates'

export type BroadcastArgs = {
  store: Store
  notifier: Notifier
  channel: 'email' | 'sms'
  message: string
  subject?: string
  dryRun?: boolean
  /** Pause between sends in milliseconds. */
  delayMs?: number
}

/**
 * Product updates go only to people who opted in to that channel. SMS always carries the
 * opt-out line. A dry run counts recipients and sends nothing.
 */
export async function broadcast({ store, notifier, channel, message, subject, dryRun, delayMs = 60 }: BroadcastArgs) {
  const profiles = await store.listOptedIn(channel)
  const recipients = profiles.length
  if (dryRun) return { recipients, sent: 0, failed: 0 }

  let sent = 0
  let failed = 0
  for (const p of profiles) {
    const result =
      channel === 'email' && p.email
        ? await notifier.email({ to: p.email, ...T.productUpdate({ subject: subject ?? 'News from Clutched AI', message }) })
        : channel === 'sms' && p.phone
          ? await notifier.sms({ to: p.phone, body: T.smsUpdate(message) })
          : { ok: false }
    if (result.ok) sent++
    else failed++
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs))
  }
  return { recipients, sent, failed }
}
