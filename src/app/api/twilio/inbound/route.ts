import { siteUrl, smsConfigured, supabaseConfigured, twilio } from '@/lib/server/env'
import { parseSmsCommand, twiml, validateTwilioSignature } from '@/lib/server/twilio'
import { guard, notConfigured } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

const xml = (body: string, status = 200) => new Response(body, { status, headers: { 'Content-Type': 'text/xml' } })

/**
 * Twilio posts incoming texts here. STOP turns SMS updates off, START turns them back on, HELP replies.
 * Point your Twilio number or Messaging Service "incoming messages" webhook at this URL.
 */
export function POST(request: Request) {
  return guard(async () => {
    if (!supabaseConfigured() || !smsConfigured()) return notConfigured()

    const form = await request.formData()
    const params: Record<string, string> = {}
    form.forEach((value, key) => {
      if (typeof value === 'string') params[key] = value
    })

    const signed = validateTwilioSignature(`${siteUrl()}/api/twilio/inbound`, params, request.headers.get('x-twilio-signature'), twilio().authToken)
    if (!signed) return xml(twiml(), 403)

    const command = parseSmsCommand(params.Body ?? '')
    const from = params.From ?? ''
    const store = getStore()
    const profile = from ? await store.findProfileByPhone(from) : null

    if (command === 'stop') {
      if (profile) await store.upsertProfile({ userId: profile.userId, smsOptIn: false })
      return xml(twiml()) // Twilio already sends the standard confirmation.
    }
    if (command === 'start') {
      if (profile) await store.upsertProfile({ userId: profile.userId, smsOptIn: true, consentedAt: new Date().toISOString() })
      return xml(twiml('Clutched AI: you are back on. Reply STOP to opt out.'))
    }
    if (command === 'help') {
      return xml(twiml(`Clutched AI: help is at ${siteUrl().replace(/^https?:\/\//, '')}/account. Reply STOP to opt out.`))
    }
    return xml(twiml())
  })
}
