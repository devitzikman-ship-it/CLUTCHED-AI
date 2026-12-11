import { emailConfigured, isProduction, resend, smsConfigured, twilio } from '@/lib/server/env'

export type SendResult = { ok: boolean; skipped?: boolean; error?: string }
export type Email = { to: string; subject: string; html: string; text: string }
export type Sms = { to: string; body: string }

/** The two senders the rest of the server talks to. Tests swap in a fake. */
export type Notifier = {
  email: (message: Email) => Promise<SendResult>
  sms: (message: Sms) => Promise<SendResult>
}

/** Resend over HTTPS. Never throws. Logs instead of sending when not configured outside production. */
export async function sendEmail(message: Email): Promise<SendResult> {
  if (!emailConfigured()) {
    if (!isProduction()) console.log(`[email skipped] to=${message.to} subject="${message.subject}"`)
    return { ok: false, skipped: true }
  }
  const { apiKey, from } = resend()
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text }),
    })
    return res.ok ? { ok: true } : { ok: false, error: `resend ${res.status}` }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'email failed' }
  }
}

/** Twilio over HTTPS. Never throws. Logs instead of sending when not configured outside production. */
export async function sendSms(message: Sms): Promise<SendResult> {
  if (!smsConfigured()) {
    if (!isProduction()) console.log(`[sms skipped] to=${message.to} body="${message.body}"`)
    return { ok: false, skipped: true }
  }
  const { accountSid, authToken, messagingServiceSid, from } = twilio()
  const form = new URLSearchParams({ To: message.to, Body: message.body })
  if (messagingServiceSid) form.set('MessagingServiceSid', messagingServiceSid)
  else form.set('From', from)
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form,
    })
    return res.ok ? { ok: true } : { ok: false, error: `twilio ${res.status}` }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'sms failed' }
  }
}

export const liveNotifier: Notifier = { email: sendEmail, sms: sendSms }

export const STOP_LINE = 'Reply STOP to opt out.'
