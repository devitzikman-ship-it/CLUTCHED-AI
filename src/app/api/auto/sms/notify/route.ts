import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const SMS_PROVIDER = process.env.SMS_PROVIDER || 'sendblue'
const SENDBLUE_API = 'https://api.sendblue.co/api/send-message'
const SENDBLUE_KEY = process.env.SENDBLUE_API_KEY || ''
const SENDBLUE_SECRET = process.env.SENDBLUE_API_SECRET || ''
const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID || ''
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN || ''
const TWILIO_NUMBER = process.env.TWILIO_PHONE_NUMBER || ''

export async function POST(req: NextRequest) {
  const isAdmin = req.headers.get('x-admin-key') === process.env.ADMIN_SECRET
  if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { type, user_ids, message, phone_numbers } = await req.json()

  if (!type || !message) {
    return NextResponse.json({ error: 'type and message required' }, { status: 400 })
  }

  let targets: { phone: string; user_id?: string }[] = []

  if (phone_numbers && Array.isArray(phone_numbers)) {
    targets = phone_numbers.map((p: string) => ({ phone: p }))
  } else if (user_ids && Array.isArray(user_ids)) {
    const { data: users } = await supabase
      .from('sms_users')
      .select('id, phone')
      .in('id', user_ids)
      .eq('active', true)

    targets = (users || []).map(u => ({ phone: u.phone, user_id: u.id }))
  } else if (type === 'broadcast') {
    const { data: users } = await supabase
      .from('sms_users')
      .select('id, phone')
      .eq('active', true)
      .limit(1000)

    targets = (users || []).map(u => ({ phone: u.phone, user_id: u.id }))
  }

  if (targets.length === 0) {
    return NextResponse.json({ error: 'No targets found', sent: 0 })
  }

  let sent = 0
  let failed = 0

  // Send in batches of 20 to avoid rate limits
  for (let i = 0; i < targets.length; i += 20) {
    const batch = targets.slice(i, i + 20)

    const results = await Promise.allSettled(
      batch.map(async (t) => {
        const ok = await sendSMS(t.phone, message)
        if (ok) {
          try {
            await supabase.from('sms_log').insert({
              user_id: t.user_id || null,
              direction: 'outbound',
              content: message,
              response: null,
              provider: SMS_PROVIDER,
              notification_type: type,
            })
          } catch { /* log failure non-critical */ }
        }
        return ok
      }),
    )

    for (const r of results) {
      if (r.status === 'fulfilled' && r.value) sent++
      else failed++
    }

    // Brief pause between batches to respect rate limits
    if (i + 20 < targets.length) {
      await new Promise(r => setTimeout(r, 200))
    }
  }

  return NextResponse.json({ sent, failed, total: targets.length, type })
}

async function sendSMS(to: string, content: string): Promise<boolean> {
  if (SMS_PROVIDER === 'twilio') return sendViaTwilio(to, content)
  return sendViaSendBlue(to, content)
}

async function sendViaSendBlue(to: string, content: string): Promise<boolean> {
  try {
    const res = await fetch(SENDBLUE_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'sb-api-key-id': SENDBLUE_KEY,
        'sb-api-secret-key': SENDBLUE_SECRET,
      },
      body: JSON.stringify({ number: to, content, send_style: 'invisible' }),
    })
    return res.ok
  } catch { return false }
}

async function sendViaTwilio(to: string, content: string): Promise<boolean> {
  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`
    const body = new URLSearchParams({
      To: to.startsWith('+') ? to : `+1${to.replace(/\D/g, '')}`,
      From: TWILIO_NUMBER,
      Body: content,
    })
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${TWILIO_SID}:${TWILIO_TOKEN}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    })
    return res.ok
  } catch { return false }
}
