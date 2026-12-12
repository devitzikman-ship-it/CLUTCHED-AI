import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


export const dynamic = 'force-dynamic'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
)

const OPENAI_KEY = process.env.OPENAI_API_KEY || ''

const EXTRACT_PROMPT = `You are an academic content extractor. Given course material, extract EVERY piece of knowledge:
- Definitions and key terms
- Formulas and equations
- Important dates, names, events
- Concepts and their relationships
- Example problems and solutions
- Common exam questions and correct answers
- Multiple choice patterns (what's usually the answer)
- Essay prompts and ideal responses

Output as JSON array of objects: [{"topic": "...", "question": "...", "answer": "...", "type": "definition|formula|fact|example|essay|mc", "confidence": 0.0-1.0}]
Extract as many Q&A pairs as possible. Be thorough. Miss nothing.`

interface QAPair { question: string; answer: string; [k: string]: unknown }

async function extractKnowledge(content: string, subject: string): Promise<QAPair[]> {
  if (!OPENAI_KEY) return []

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: EXTRACT_PROMPT },
        { role: 'user', content: `Subject: ${subject}\n\nCourse content:\n${content.slice(0, 12000)}` },
      ],
      temperature: 0.1,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) return []

  const data = await res.json()
  const text = data.choices?.[0]?.message?.content || '{}'

  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) return parsed
    // Model wraps array in an object  -  try common keys
    const arr = parsed.items || parsed.knowledge || parsed.questions || parsed.data || parsed.results || parsed.pairs || parsed.qa
    if (Array.isArray(arr)) return arr
    // Last resort: find the first array value
    for (const v of Object.values(parsed)) {
      if (Array.isArray(v)) return v as QAPair[]
    }
    return []
  } catch {
    return []
  }
}

function hashStr(s: string): string {
  let h = 5381
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) | 0
  }
  return (h >>> 0).toString(36)
}

export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization')?.replace('Bearer ', '')
    const isAdmin = req.headers.get('x-admin-key') === process.env.ADMIN_SECRET

    if (!auth && !isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { action, ...params } = body

    switch (action) {
      case 'scan_content': {
        const { content, subject, source, course_id } = params
        if (!content) return NextResponse.json({ error: 'content required' }, { status: 400 })

        const knowledge = await extractKnowledge(content, subject || 'general')

        let stored = 0
        for (const item of knowledge) {
          if (!item.question || !item.answer) continue

          const hash = hashStr(item.question.toLowerCase().trim())

          const record = {
            hash,
            question: item.question,
            answer: item.answer,
            subject: subject || item.topic || 'general',
            question_type: item.type || 'fact',
            confidence: item.confidence || 0.8,
            source: source || 'course_scan',
            course_id: course_id || null,
            times_seen: 1,
            last_seen: new Date().toISOString(),
          }

          const { error } = await supabase
            .from('brain_cache')
            .upsert(record, { onConflict: 'hash' })

          if (!error) stored++
        }

        return NextResponse.json({
          extracted: knowledge.length,
          stored,
          subject,
          source,
        })
      }

      case 'scan_url': {
        const { url, subject, course_id } = params
        if (!url) return NextResponse.json({ error: 'url required' }, { status: 400 })

        const scrapeRes = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/auto/scrape`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        })

        if (!scrapeRes.ok) {
          return NextResponse.json({ error: 'Failed to scrape URL' }, { status: 502 })
        }

        const { text } = await scrapeRes.json()
        if (!text || text.length < 50) {
          return NextResponse.json({ error: 'No useful content found', chars: text?.length || 0 }, { status: 422 })
        }

        const knowledge = await extractKnowledge(text, subject || 'general')

        let stored = 0
        for (const item of knowledge) {
          if (!item.question || !item.answer) continue

          const hash = hashStr(item.question.toLowerCase().trim())

          await supabase.from('brain_cache').upsert({
            hash,
            question: item.question,
            answer: item.answer,
            subject: subject || item.topic || 'general',
            question_type: item.type || 'fact',
            confidence: item.confidence || 0.8,
            source: url,
            course_id: course_id || null,
            times_seen: 1,
            last_seen: new Date().toISOString(),
          }, { onConflict: 'hash' })

          stored++
        }

        return NextResponse.json({
          extracted: knowledge.length,
          stored,
          url,
          content_length: text.length,
        })
      }

      case 'scan_video': {
        const { url, subject, course_id } = params
        if (!url) return NextResponse.json({ error: 'url required' }, { status: 400 })

        const videoRes = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/auto/video`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        })

        if (!videoRes.ok) {
          return NextResponse.json({ error: 'Failed to process video' }, { status: 502 })
        }

        const { notes } = await videoRes.json()
        if (!notes || notes.length < 50) {
          return NextResponse.json({ error: 'No useful content extracted from video' }, { status: 422 })
        }

        const knowledge = await extractKnowledge(notes, subject || 'general')

        let stored = 0
        for (const item of knowledge) {
          if (!item.question || !item.answer) continue

          const hash = hashStr(item.question.toLowerCase().trim())

          await supabase.from('brain_cache').upsert({
            hash,
            question: item.question,
            answer: item.answer,
            subject: subject || item.topic || 'general',
            question_type: item.type || 'fact',
            confidence: item.confidence || 0.8,
            source: `video:${url}`,
            course_id: course_id || null,
            times_seen: 1,
            last_seen: new Date().toISOString(),
          }, { onConflict: 'hash' })

          stored++
        }

        return NextResponse.json({
          extracted: knowledge.length,
          stored,
          video_url: url,
        })
      }

      case 'brain_stats': {
        const { count: totalCount } = await supabase
          .from('brain_cache')
          .select('*', { count: 'exact', head: true })

        const { data: subjects } = await supabase
          .from('brain_cache')
          .select('subject')

        const subjectCounts: Record<string, number> = {}
        for (const row of subjects || []) {
          subjectCounts[row.subject] = (subjectCounts[row.subject] || 0) + 1
        }

        return NextResponse.json({
          total_knowledge_items: totalCount || 0,
          subjects: subjectCounts,
          status: 'operational',
        })
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
    }
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 })
  }
}
