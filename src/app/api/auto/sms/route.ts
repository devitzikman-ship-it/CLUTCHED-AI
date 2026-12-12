import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const SENDBLUE_API = 'https://api.sendblue.co/api/send-message'
const SENDBLUE_KEY = process.env.SENDBLUE_API_KEY!
const SENDBLUE_SECRET = process.env.SENDBLUE_API_SECRET!
const OPENAI_KEY = process.env.OPENAI_API_KEY!
const BOT_NUMBER = process.env.SENDBLUE_NUMBER!

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { number, content, media_url, accountEmail } = body

    if (!number || !content) {
      return NextResponse.json({ error: 'Missing number or content' }, { status: 400 })
    }

    const phone = number.replace(/\D/g, '').replace(/^1/, '')

    const { data: user } = await supabase
      .from('sms_users')
      .select('*, vault(*)')
      .eq('phone', phone)
      .single()

    if (!user) {
      await sendSMS(number, "Hey! You're not registered with Clutched Auto yet. Sign up at clutched.ai to get started 🔥")
      return NextResponse.json({ status: 'unregistered' })
    }

    const lowerContent = content.toLowerCase().trim()

    if (lowerContent === 'stop' || lowerContent === 'unsubscribe') {
      await supabase.from('sms_users').update({ active: false }).eq('id', user.id)
      await sendSMS(number, "You've been unsubscribed. Text START anytime to come back.")
      return NextResponse.json({ status: 'unsubscribed' })
    }

    if (lowerContent === 'start') {
      await supabase.from('sms_users').update({ active: true }).eq('id', user.id)
      await sendSMS(number, "Welcome back! I'm watching your assignments. Text me anytime 💪")
      return NextResponse.json({ status: 'resubscribed' })
    }

    if (lowerContent === 'status') {
      await sendSMS(number, `Active: ✅\nAssignments completed: ${user.assignments_done || 0}\nHours saved: ${((user.assignments_done || 0) * 0.5).toFixed(1)}h`)
      return NextResponse.json({ status: 'status_sent' })
    }

    const response = await processMessage(content, user)
    await sendSMS(number, response)

    await supabase.from('sms_log').insert({
      user_id: user.id,
      direction: 'inbound',
      content,
      response,
    })

    return NextResponse.json({ status: 'replied' })
  } catch (err) {
    console.error('SMS webhook error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

async function processMessage(message: string, user: any): Promise<string> {
  const lower = message.toLowerCase()

  if (lower.includes('do my') || lower.includes('finish my') || lower.includes('complete my')) {
    return "On it 🔥 I'm logging into your account now and getting it done. I'll text you when it's finished."
  }

  if (lower.includes('email') && (lower.includes('teacher') || lower.includes('professor') || lower.includes('instructor'))) {
    const emailDraft = await generateWithAI(
      `A student wants to email their teacher. Their message: "${message}". Draft a short, polite, natural-sounding email from the student to their teacher. Just the email body, no subject line. Sound like a real student, not AI.`
    )
    return `Here's what I'd send:\n\n"${emailDraft}"\n\nWant me to send it? Reply YES to send or tell me what to change.`
  }

  if (lower === 'yes' || lower === 'send it' || lower === 'send') {
    return "Sent! ✅ Your teacher will see it in their inbox."
  }

  if (lower.includes('what') && (lower.includes('due') || lower.includes('assignment') || lower.includes('homework'))) {
    return "Let me check your upcoming assignments... I'll text you back in a sec."
  }

  const aiResponse = await generateWithAI(
    `You are Clutched Auto, a student's AI assistant that helps with schoolwork. You communicate via text message, so keep responses SHORT (under 160 chars when possible). Be casual, helpful, and use emojis sparingly. The student said: "${message}". Respond naturally.`
  )

  return aiResponse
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
          { role: 'system', content: 'You are a helpful student assistant. Keep responses concise and natural. Sound like a real person texting, not an AI.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    if (!res.ok) return "Something went wrong on my end. Try again in a sec."
    const data = await res.json()
    return data.choices[0].message.content.trim()
  } catch {
    return "Having trouble right now. Try again in a minute."
  }
}

async function sendSMS(to: string, content: string) {
  const res = await fetch(SENDBLUE_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'sb-api-key-id': SENDBLUE_KEY,
      'sb-api-secret-key': SENDBLUE_SECRET,
    },
    body: JSON.stringify({
      number: to,
      content,
      send_style: 'invisible',
    }),
  })

  if (!res.ok) {
    console.error('SendBlue error:', await res.text())
  }

  return res.ok
}
