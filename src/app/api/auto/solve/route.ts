import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const OPENAI_KEY = process.env.OPENAI_API_KEY!

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
    }

    const { question, choices = [], context = '' } = await req.json()
    if (!question) {
      return NextResponse.json({ error: 'No question provided' }, { status: 400 })
    }

    let prompt = ''
    if (choices.length > 0) {
      const choiceList = choices.map((c: string, i: number) =>
        `${String.fromCharCode(65 + i)}) ${c}`
      ).join('\n')
      prompt = `Answer this multiple choice question. Reply with ONLY the letter of the correct answer (A, B, C, D, etc), nothing else.\n\nQuestion: ${question}\n\n${choiceList}`
    } else {
      prompt = `Answer this question directly and concisely. Give only the answer, no explanation. Write like a real student — natural, slightly informal, not robotic.\n\nQuestion: ${question}`
    }

    if (context) {
      prompt = `Context: ${context}\n\n${prompt}`
    }

    const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert academic assistant helping a student. Answer accurately and concisely. For multiple choice, respond with ONLY the letter. For short answer, give just the answer. For essays or longer responses, write naturally like a real student would — use casual language, vary sentence length, occasionally use contractions, and avoid overly formal or AI-sounding phrasing. Never start with "Sure" or "Certainly" or "Of course". Never use bullet points unless the question asks for a list. Sound human.`,
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 2048,
      }),
    })

    if (!aiRes.ok) {
      const err = await aiRes.json().catch(() => ({}))
      console.error('OpenAI error:', err)
      return NextResponse.json({ error: 'AI service error' }, { status: 502 })
    }

    const data = await aiRes.json()
    const answer = data.choices[0].message.content.trim()

    return NextResponse.json({ answer })
  } catch (err) {
    console.error('Solve error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
