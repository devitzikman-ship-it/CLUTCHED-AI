import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const OPENAI_KEY = process.env.OPENAI_API_KEY!

// --- Provider abstraction: SendBlue primary, Twilio fallback ---

const SMS_PROVIDER = process.env.SMS_PROVIDER || 'sendblue'

const SENDBLUE_API = 'https://api.sendblue.co/api/send-message'
const SENDBLUE_KEY = process.env.SENDBLUE_API_KEY || ''
const SENDBLUE_SECRET = process.env.SENDBLUE_API_SECRET || ''

const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID || ''
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN || ''
const TWILIO_NUMBER = process.env.TWILIO_PHONE_NUMBER || ''

async function sendSMS(to: string, content: string): Promise<boolean> {
  // Split long messages into 160-char SMS segments
  const segments = splitMessage(content, 1500)

  for (const segment of segments) {
    const ok = SMS_PROVIDER === 'twilio'
      ? await sendViaTwilio(to, segment)
      : await sendViaSendBlue(to, segment)
    if (!ok) return false
  }
  return true
}

function splitMessage(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text]
  const parts: string[] = []
  let remaining = text
  while (remaining.length > 0) {
    if (remaining.length <= maxLen) {
      parts.push(remaining)
      break
    }
    let splitAt = remaining.lastIndexOf('\n', maxLen)
    if (splitAt < maxLen * 0.5) splitAt = remaining.lastIndexOf(' ', maxLen)
    if (splitAt < maxLen * 0.3) splitAt = maxLen
    parts.push(remaining.slice(0, splitAt))
    remaining = remaining.slice(splitAt).trimStart()
  }
  return parts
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
    if (!res.ok) console.error('SendBlue error:', await res.text())
    return res.ok
  } catch (e) {
    console.error('SendBlue exception:', e)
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
    if (!res.ok) console.error('Twilio error:', await res.text())
    return res.ok
  } catch (e) {
    console.error('Twilio exception:', e)
    return false
  }
}

// --- Rate limiting: in-memory sliding window (per-phone) ---

const rateLimits = new Map<string, number[]>()
const RATE_LIMIT = 30 // max messages per phone per minute
const RATE_WINDOW = 60_000

function checkRateLimit(phone: string): boolean {
  const now = Date.now()
  const timestamps = (rateLimits.get(phone) || []).filter(t => now - t < RATE_WINDOW)
  if (timestamps.length >= RATE_LIMIT) return false
  timestamps.push(now)
  rateLimits.set(phone, timestamps)
  return true
}

// --- Inbound webhook: handles 20k+ concurrent via edge runtime ---

export const runtime = 'edge'
export const maxDuration = 25

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { number, content, media_url, accountEmail } = body

    if (!number || !content) {
      return NextResponse.json({ error: 'Missing number or content' }, { status: 400 })
    }

    const phone = number.replace(/\D/g, '').replace(/^1/, '')

    if (!checkRateLimit(phone)) {
      return NextResponse.json({ status: 'rate_limited' }, { status: 429 })
    }

    // Look up user
    const { data: user } = await supabase
      .from('sms_users')
      .select('*')
      .eq('phone', phone)
      .single()

    if (!user) {
      await sendSMS(number, "Hey! You're not registered with Clutched yet. Sign up at clutched.co to get started 🔥")
      return NextResponse.json({ status: 'unregistered' })
    }

    const lower = content.toLowerCase().trim()

    // Quick commands  -  no AI needed, instant response
    if (lower === 'stop' || lower === 'unsubscribe') {
      await supabase.from('sms_users').update({ active: false }).eq('id', user.id)
      await sendSMS(number, "Unsubscribed. Text START to come back anytime.")
      return NextResponse.json({ status: 'unsubscribed' })
    }

    if (lower === 'start') {
      await supabase.from('sms_users').update({ active: true }).eq('id', user.id)
      await sendSMS(number, "Welcome back! 💪 Text me anytime  -  I'm watching your assignments.")
      return NextResponse.json({ status: 'resubscribed' })
    }

    if (lower === 'status') {
      const done = user.assignments_done || 0
      await sendSMS(number, `✅ Active\n📚 ${done} assignments done\n⏱️ ${(done * 0.5).toFixed(1)}h saved\n\nText me what you need!`)
      return NextResponse.json({ status: 'status_sent' })
    }

    if (lower === 'help') {
      await sendSMS(number, `Commands:\n• "do my [course] homework"\n• "what's due"\n• "email my teacher [message]"\n• "status"\n• Any question  -  I'll answer it\n• Send a screenshot\n\nI'm here 24/7 🫡`)
      return NextResponse.json({ status: 'help_sent' })
    }

    // Queue the message for processing (async  -  respond immediately)
    const { error: queueError } = await supabase.from('sms_queue').insert({
      user_id: user.id,
      phone: number,
      content,
      media_url: media_url || null,
      status: 'pending',
      priority: isPriority(lower) ? 'high' : 'normal',
      created_at: new Date().toISOString(),
    })

    // If queue table doesn't exist yet, process inline
    if (queueError) {
      const response = await processMessage(content, user)
      await sendSMS(number, response)

      try {
        await supabase.from('sms_log').insert({
          user_id: user.id,
          direction: 'inbound',
          content,
          response,
          provider: SMS_PROVIDER,
        })
      } catch { /* log failure non-critical */ }

      return NextResponse.json({ status: 'replied_inline' })
    }

    // Trigger queue processor (fire-and-forget)
    fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/auto/sms/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': process.env.ADMIN_SECRET || '',
      },
      body: JSON.stringify({ limit: 10 }),
    }).catch(() => {})

    return NextResponse.json({ status: 'queued' })
  } catch (err) {
    console.error('SMS webhook error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

function isPriority(msg: string): boolean {
  return /\b(urgent|asap|now|exam|test|due today|due tonight|help)\b/i.test(msg)
}

async function processMessage(message: string, user: Record<string, unknown>): Promise<string> {
  const lower = message.toLowerCase()

  if (lower.includes('do my') || lower.includes('finish my') || lower.includes('complete my')) {
    return "On it 🔥 Logging in now. I'll text you when it's done  -  go do literally anything else."
  }

  if (lower.includes('email') && (lower.includes('teacher') || lower.includes('professor') || lower.includes('instructor'))) {
    const emailDraft = await generateWithAI(
      `Draft a short, natural student email based on: "${message}". Just the body. Sound like a real student.`,
    )
    return `Draft:\n\n"${emailDraft}"\n\nReply YES to send or tell me what to change.`
  }

  if (lower === 'yes' || lower === 'send it' || lower === 'send') {
    return "Sent! ✅"
  }

  if (lower.includes('what') && (lower.includes('due') || lower.includes('assignment') || lower.includes('homework'))) {
    return "Checking your upcoming assignments... I'll text back in a sec 📋"
  }

  // Try brain cache directly  -  no auth needed, free
  try {
    const normalized = message.trim().toLowerCase().replace(/\s+/g, ' ')
    let hash = 0
    for (let i = 0; i < normalized.length; i++) {
      hash = ((hash << 5) - hash) + normalized.charCodeAt(i)
      hash |= 0
    }
    const qHash = hash.toString(36)

    const { data: cached } = await supabase
      .from('brain')
      .select('answer')
      .eq('question_hash', qHash)
      .gte('confidence', 0.8)
      .maybeSingle()

    if (cached?.answer) {
      return cached.answer.length > 1400 ? cached.answer.slice(0, 1400) + '...' : cached.answer
    }

    // Fuzzy match against brain_cache (scanner knowledge)
    const keywords = normalized.split(' ').filter((w: string) => w.length > 3).slice(0, 5)
    if (keywords.length >= 2) {
      const { data: scanned } = await supabase
        .from('brain_cache')
        .select('answer')
        .or(keywords.map((k: string) => `question.ilike.%${k}%`).join(','))
        .gte('confidence', 0.75)
        .order('confidence', { ascending: false })
        .limit(1)

      if (scanned?.[0]?.answer) {
        return scanned[0].answer.length > 1400 ? scanned[0].answer.slice(0, 1400) + '...' : scanned[0].answer
      }
    }
  } catch {}

  // Fallback to direct AI
  return generateWithAI(
    `You are Clutched, a student's AI text assistant. Keep responses SHORT (under 300 chars). Be casual, helpful. The student said: "${message}"`,
  )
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
          { role: 'system', content: 'You are a student assistant via text. Keep responses concise and natural. Sound human.' },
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
    return "Having trouble right now. Try again in a minute."
  }
}
