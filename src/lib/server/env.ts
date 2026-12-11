/**
 * Environment access for server code. Everything is read lazily, so a missing variable never
 * breaks a build or an import. Each integration has a "configured" check the routes use to
 * answer 501 instead of crashing.
 */

const read = (name: string): string => (process.env[name] ?? '').trim()

export const stripeSecret = () => read('STRIPE_SECRET_KEY')
export const stripeWebhookSecret = () => read('STRIPE_WEBHOOK_SECRET')
export const supabaseUrl = () => read('NEXT_PUBLIC_SUPABASE_URL')
export const supabaseAnonKey = () => read('NEXT_PUBLIC_SUPABASE_ANON_KEY')
export const supabaseServiceKey = () => read('SUPABASE_SERVICE_ROLE_KEY')
/** Ed25519 private key (PEM, or base64 of the PEM). Server only. Made by scripts/gen-license-keys.mjs. */
export const licenseSigningKey = () => read('LICENSE_SIGNING_KEY')
export const licenseSigningConfigured = () => Boolean(read('LICENSE_SIGNING_KEY'))
/** Builds older than this are refused with 426. Use it to retire a cracked or leaked build. */
export const minAppVersion = () => read('MIN_APP_VERSION')
export const cronSecret = () => read('CRON_SECRET')
export const adminSecret = () => read('ADMIN_SECRET')
export const isProduction = () => process.env.NODE_ENV === 'production'

export const stripeConfigured = () => Boolean(stripeSecret())
export const webhookConfigured = () => Boolean(stripeSecret() && stripeWebhookSecret())
export const supabaseConfigured = () => Boolean(supabaseUrl() && supabaseAnonKey() && supabaseServiceKey())
export const emailConfigured = () => Boolean(read('RESEND_API_KEY') && read('EMAIL_FROM'))
export const smsConfigured = () =>
  Boolean(read('TWILIO_ACCOUNT_SID') && read('TWILIO_AUTH_TOKEN') && (read('TWILIO_MESSAGING_SERVICE_SID') || read('TWILIO_FROM')))

export function siteUrl(): string {
  return (read('NEXT_PUBLIC_SITE_URL') || 'https://clutched-ai.vercel.app').replace(/\/$/, '')
}

export const resend = () => ({ apiKey: read('RESEND_API_KEY'), from: read('EMAIL_FROM') })
export const twilio = () => ({
  accountSid: read('TWILIO_ACCOUNT_SID'),
  authToken: read('TWILIO_AUTH_TOKEN'),
  messagingServiceSid: read('TWILIO_MESSAGING_SERVICE_SID'),
  from: read('TWILIO_FROM'),
})

export class NotConfiguredError extends Error {
  constructor(what: string) {
    super(`${what} is not configured`)
    this.name = 'NotConfiguredError'
  }
}
