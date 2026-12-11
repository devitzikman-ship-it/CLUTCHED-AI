import { emailConfigured, smsConfigured, stripeConfigured, supabaseConfigured, webhookConfigured } from '@/lib/server/env'
import { json } from '@/lib/server/session'
import type { ServerStatus } from '@/lib/account-types'

export const dynamic = 'force-dynamic'

/** Which integrations are switched on. Booleans only, never secrets. */
export function GET() {
  const status: ServerStatus = {
    stripe: stripeConfigured(),
    supabase: supabaseConfigured(),
    email: emailConfigured(),
    sms: smsConfigured(),
    webhook: webhookConfigured(),
  }
  return json(status)
}
