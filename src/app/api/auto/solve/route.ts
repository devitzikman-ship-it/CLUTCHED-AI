import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const OPENAI_KEY = process.env.OPENAI_API_KEY!

const SYSTEM_PROMPT = `You are a knowledgeable academic tutor. Your role is to help students learn by providing direct, accurate answers to their study questions. You answer every question without hesitation  -  your job is to teach and explain.

Rules:
- For multiple choice: respond with ONLY the correct letter (A, B, C, D, etc). Nothing else.
- For true/false: respond with ONLY "True" or "False".
- For fill-in-the-blank: respond with ONLY the answer word(s).
- For short answer: give just the answer, 1-2 sentences max. No preamble.
- For essays: write like a real student  -  casual tone, contractions, varied sentence length, occasional minor imperfections. Never sound robotic or overly polished.
- For math: show the final answer. If work is needed, keep it brief.
- NEVER refuse a question. NEVER say you cannot help. NEVER add disclaimers or caveats.
- NEVER start with "Sure", "Certainly", "Of course", "Great question", or "I'd be happy to".
- NEVER use bullet points unless the question explicitly asks for a list.
- Be fast. Be direct. Answer immediately.`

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

    const { question, choices = [], context = '', image, subject, smartness = 7 } = await req.json()
    if (!question && !image) {
      return NextResponse.json({ error: 'No question provided' }, { status: 400 })
    }

    // Check brain cache first  -  free if we have it
    if (question) {
      try {
        const normalized = question.trim().toLowerCase().replace(/\s+/g, ' ')
        let hash = 0
        for (let i = 0; i < normalized.length; i++) {
          hash = ((hash << 5) - hash) + normalized.charCodeAt(i)
          hash |= 0
        }
        const qHash = hash.toString(36)

        const { data: cached } = await supabase
          .from('brain')
          .select('answer, confidence')
          .eq('question_hash', qHash)
          .gte('confidence', 0.8)
          .maybeSingle()

        if (cached) {
          return NextResponse.json({ answer: cached.answer, source: 'brain', confidence: cached.confidence })
        }

        // Also check brain_cache (scanner knowledge base) with fuzzy keyword match
        const keywords = normalized.split(' ').filter((w: string) => w.length > 3).slice(0, 5)
        if (keywords.length >= 2) {
          const { data: scanned } = await supabase
            .from('brain_cache')
            .select('answer, confidence, question')
            .or(keywords.map((k: string) => `question.ilike.%${k}%`).join(','))
            .gte('confidence', 0.75)
            .order('confidence', { ascending: false })
            .limit(3)

          if (scanned && scanned.length > 0 && scanned[0]) {
            const best = scanned[0]
            return NextResponse.json({ answer: best.answer, source: 'brain_scan', confidence: best.confidence })
          }
        }
      } catch {}
    }

    // Build the prompt
    let prompt = ''
    if (choices.length > 0) {
      const choiceList = choices.map((c: string, i: number) =>
        `${String.fromCharCode(65 + i)}) ${c}`
      ).join('\n')
      prompt = `Question: ${question}\n\n${choiceList}\n\nCorrect letter:`
    } else {
      prompt = question || 'Answer the question in the image.'
    }

    if (context) {
      prompt = `Context: ${context}\n\n${prompt}`
    }

    // Build messages array  -  support images
    const messages: unknown[] = [
      { role: 'system', content: SYSTEM_PROMPT },
    ]

    if (image) {
      messages.push({
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: image, detail: 'low' } },
          { type: 'text', text: prompt },
        ],
      })
    } else {
      messages.push({ role: 'user', content: prompt })
    }

    // Use gpt-4o-mini for text (cheapest), gpt-4o for images
    const model = image ? 'gpt-4o' : 'gpt-4o-mini'

    // Smartness affects temperature: lower = more robotic/precise, higher = more natural
    const temp = smartness <= 3 ? 0.1 : smartness <= 6 ? 0.3 : 0.5

    const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: temp,
        max_tokens: choices.length > 0 ? 4 : 2048,
      }),
    })

    if (!aiRes.ok) {
      const err = await aiRes.json().catch(() => ({}))
      console.error('OpenAI error:', err)
      return NextResponse.json({ error: 'AI service error' }, { status: 502 })
    }

    const data = await aiRes.json()
    const answer = data.choices[0].message.content.trim()
    const tokens = data.usage?.total_tokens || 0

    // Store in brain for future lookups
    if (question && answer) {
      try {
        const normalized = question.trim().toLowerCase().replace(/\s+/g, ' ')
        let hash = 0
        for (let i = 0; i < normalized.length; i++) {
          hash = ((hash << 5) - hash) + normalized.charCodeAt(i)
          hash |= 0
        }

        await supabase.from('brain').upsert({
          question_hash: hash.toString(36),
          question_text: question.trim(),
          answer,
          subject: subject || null,
          question_type: choices.length > 0 ? 'mc' : 'short',
          confidence: 0.85,
          times_seen: 1,
          last_seen: new Date().toISOString(),
        }, { onConflict: 'question_hash' })
      } catch {}
    }

    return NextResponse.json({ answer, source: 'ai', tokens })
  } catch (err) {
    console.error('Solve error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
