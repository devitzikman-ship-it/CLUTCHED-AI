import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const OPENAI_KEY = process.env.OPENAI_API_KEY!
const SMS_PROVIDER = process.env.SMS_PROVIDER || 'sendblue'

const SENDBLUE_API = 'https://api.sendblue.co/api/send-message'
const SENDBLUE_KEY = process.env.SENDBLUE_API_KEY || ''
const SENDBLUE_SECRET = process.env.SENDBLUE_API_SECRET || ''
const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID || ''
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN || ''
const TWILIO_NUMBER = process.env.TWILIO_PHONE_NUMBER || ''

export const maxDuration = 60

export async function POST(req: NextRequest) {
  const isAdmin = req.headers.get('x-admin-key') === process.env.ADMIN_SECRET
  if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { limit = 20 } = await req.json().catch(() => ({}))

  // Grab pending messages from queue, oldest first, high priority first
  const { data: pending, error } = await supabase
    .from('sms_queue')
    .select('*')
    .eq('status', 'pending')
    .order('priority', { ascending: true }) // 'high' < 'normal' alphabetically
    .order('created_at', { ascending: true })
    .limit(Math.min(limit, 50))

  if (error || !pending || pending.length === 0) {
    return NextResponse.json({ processed: 0 })
  }

  // Mark as processing
  const ids = pending.map(p => p.id)
  await supabase
    .from('sms_queue')
    .update({ status: 'processing' })
    .in('id', ids)

  let processed = 0
  let failed = 0

  // Process concurrently in batches of 10 (don't overwhelm APIs)
  const BATCH_SIZE = 10

  for (let i = 0; i < pending.length; i += BATCH_SIZE) {
    const batch = pending.slice(i, i + BATCH_SIZE)

    const results = await Promise.allSettled(
      batch.map(async (msg) => {
        try {
          // Get user
          const { data: user } = await supabase
            .from('sms_users')
            .select('*')
            .eq('id', msg.user_id)
            .single()

          if (!user) throw new Error('User not found')

          // Generate response
          const response = await processMessageContent(msg.content, user)

          // Send SMS
          const sent = await sendSMS(msg.phone, response)

          if (sent) {
            // Log it
            try {
              await supabase.from('sms_log').insert({
                user_id: msg.user_id,
                direction: 'inbound',
                content: msg.content,
                response,
                provider: SMS_PROVIDER,
              })
            } catch { /* log failure non-critical */ }

            // Mark done
            await supabase
              .from('sms_queue')
              .update({ status: 'done', response, processed_at: new Date().toISOString() })
              .eq('id', msg.id)

            return true
          } else {
            throw new Error('SMS send failed')
          }
        } catch (e: unknown) {
          // Mark failed with retry
          await supabase
            .from('sms_queue')
            .update({
              status: (msg.retry_count || 0) >= 3 ? 'failed' : 'pending',
              retry_count: (msg.retry_count || 0) + 1,
              last_error: e instanceof Error ? e.message : "Unknown error",
            })
            .eq('id', msg.id)

          return false
        }
      }),
    )

    for (const r of results) {
      if (r.status === 'fulfilled' && r.value) processed++
      else failed++
    }
  }

  return NextResponse.json({
    processed,
    failed,
    total: pending.length,
    provider: SMS_PROVIDER,
  })
}

async function processMessageContent(message: string, user: Record<string, unknown>): Promise<string> {
  const lower = message.toLowerCase()

  if (lower.includes('do my') || lower.includes('finish my') || lower.includes('complete my')) {
    return "On it 🔥 Logging in now. I'll text you when it's done."
  }

  if (lower.includes('email') && (lower.includes('teacher') || lower.includes('professor'))) {
    const draft = await generateWithAI(`Draft a short student email based on: "${message}". Just the body.`)
    return `Draft:\n\n"${draft}"\n\nReply YES to send.`
  }

  if (lower.includes('what') && (lower.includes('due') || lower.includes('assignment'))) {
    return "Checking your assignments... texting back shortly 📋"
  }

  // Try solve endpoint (checks brain cache first)
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/auto/solve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.auth_token || ''}`,
      },
      body: JSON.stringify({ question: message, smartness: 5 }),
    })

    if (res.ok) {
      const { answer } = await res.json()
      if (answer) return answer.length > 1400 ? answer.slice(0, 1400) + '...' : answer
    }
  } catch {}

  return generateWithAI(`You're Clutched, a student's AI text assistant. Keep it short and casual. Student said: "${message}"`)
}

async function generateWithAI(prompt: string): Promise<string> {
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'Student assistant via text. Concise, natural, human.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
    })
    if (!res.ok) return "Something went wrong. Try again in a sec."
    const data = await res.json()
    return data.choices[0].message.content.trim()
  } catch {
    return "Having trouble. Try again in a minute."
  }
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
  } catch {
    return false
  }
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
  } catch {
    return false
  }
}
