import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const OPENAI_KEY = process.env.OPENAI_API_KEY!

async function getUser(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '')
  if (!token) return null
  const { data: { user } } = await supabase.auth.getUser(token)
  return user
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { action, to, subject, body, intent, context } = await req.json()

  if (action === 'draft') {
    const draft = await draftEmail(intent, context)
    return NextResponse.json({ draft })
  }

  if (action === 'summarize') {
    const summary = await summarizeEmail(body)
    return NextResponse.json({ summary })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}

async function draftEmail(intent: string, context?: string): Promise<{ subject: string; body: string }> {
  const prompt = `Draft a short, natural email from a student to their teacher/professor.

The student's intent: "${intent}"
${context ? `Additional context: ${context}` : ''}

Write like a real college student  -  casual but respectful. Use contractions. Keep it short (2-4 sentences max). No fancy words, no "I hope this email finds you well" nonsense.

Respond in JSON: {"subject": "...", "body": "..."}`

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You draft emails for college students. Keep them natural and short. Respond only with valid JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) return { subject: 'Quick question', body: intent }
  const data = await res.json()
  try {
    return JSON.parse(data.choices[0].message.content)
  } catch {
    return { subject: 'Quick question', body: intent }
  }
}

async function summarizeEmail(emailBody: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Summarize this email in one casual sentence, like you\'re telling a friend what it says. Under 100 characters.' },
        { role: 'user', content: emailBody },
      ],
      temperature: 0.5,
      max_tokens: 100,
    }),
  })

  if (!res.ok) return 'Got an email from your teacher'
  const data = await res.json()
  return data.choices[0].message.content.trim()
}
