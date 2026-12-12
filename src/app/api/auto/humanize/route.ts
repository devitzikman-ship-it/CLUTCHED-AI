import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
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

    const { text } = await req.json()
    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 })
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
            content: `You are a humanizer. Rewrite the given text so it sounds like a real student wrote it. Rules:
- Use natural, slightly informal language
- Vary sentence length  -  mix short punchy sentences with longer ones
- Use contractions (don't, it's, they're)
- Occasionally use filler words naturally (like, basically, pretty much)
- Never use bullet points unless the original has them
- Never start with "In conclusion" or "To summarize"
- Avoid words AI typically uses: "crucial", "utilize", "furthermore", "moreover", "delve", "tapestry", "multifaceted", "nuanced", "landscape", "paradigm", "leverage", "robust", "comprehensive", "facilitate", "pivotal", "intricate", "delve into", "it's worth noting", "it's important to note", "in today's world", "plays a vital role", "at the end of the day", "a testament to", "underscores", "underpin", "navigating", "realm", "foster", "embark", "garnered", "notably", "essentially", "overarching", "myriad"
- Keep the same meaning and facts
- Match the apparent grade level (don't make a high schooler sound like a PhD)
- Add minor imperfections that humans make  -  but nothing that changes meaning
- Output ONLY the rewritten text, nothing else`,
          },
          { role: 'user', content: text },
        ],
        temperature: 0.7,
        max_tokens: 4096,
      }),
    })

    if (!aiRes.ok) {
      return NextResponse.json({ error: 'AI service error' }, { status: 502 })
    }

    const data = await aiRes.json()
    const humanized = data.choices[0].message.content.trim()

    return NextResponse.json({ text: humanized })
  } catch (err) {
    console.error('Humanize error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
