import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  )
}

export async function POST(req: NextRequest) {
  const supabase = getSupabase()
  try {
    const { question, answer, platform, course, subject, question_type, confidence } = await req.json()

    if (!question || !answer) {
      return NextResponse.json({ error: 'Question and answer required' }, { status: 400 })
    }

    const normalized = question.trim().toLowerCase().replace(/\s+/g, ' ')

    const { data: existing } = await supabase
      .from('brain')
      .select('id, times_seen, confidence')
      .eq('question_hash', hashQuestion(normalized))
      .maybeSingle()

    if (existing) {
      const newConfidence = Math.min(1, (existing.confidence || 0.8) + 0.02)
      await supabase
        .from('brain')
        .update({
          times_seen: existing.times_seen + 1,
          confidence: newConfidence,
          last_seen: new Date().toISOString(),
        })
        .eq('id', existing.id)

      return NextResponse.json({ cached: true, times_seen: existing.times_seen + 1 })
    }

    const { error } = await supabase.from('brain').insert({
      question_hash: hashQuestion(normalized),
      question_text: question.trim(),
      answer,
      platform: platform || null,
      course: course || null,
      subject: subject || null,
      question_type: question_type || null,
      confidence: confidence || 0.85,
      times_seen: 1,
      last_seen: new Date().toISOString(),
    })

    if (error) throw error

    return NextResponse.json({ cached: false, stored: true })
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Unknown error" }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const supabase = getSupabase()
  try {
    const { searchParams } = new URL(req.url)
    const question = searchParams.get('q')
    const subject = searchParams.get('subject')

    if (!question) {
      const { data, error } = await supabase
        .from('brain')
        .select('id, subject, question_type, times_seen, confidence')
        .order('times_seen', { ascending: false })
        .limit(50)

      if (error) throw error
      return NextResponse.json({ stats: { total: data?.length || 0 }, entries: data })
    }

    const normalized = question.trim().toLowerCase().replace(/\s+/g, ' ')
    const hash = hashQuestion(normalized)

    const { data: exact } = await supabase
      .from('brain')
      .select('*')
      .eq('question_hash', hash)
      .maybeSingle()

    if (exact) {
      await supabase
        .from('brain')
        .update({ times_seen: exact.times_seen + 1, last_seen: new Date().toISOString() })
        .eq('id', exact.id)

      return NextResponse.json({ match: 'exact', data: exact })
    }

    const keywords = normalized.split(' ').filter(w => w.length > 3).slice(0, 8)
    if (keywords.length === 0) {
      return NextResponse.json({ match: 'none' })
    }

    let query = supabase
      .from('brain')
      .select('*')
      .order('confidence', { ascending: false })
      .limit(5)

    if (subject) {
      query = query.eq('subject', subject)
    }

    query = query.or(keywords.map(k => `question_text.ilike.%${k}%`).join(','))

    const { data: fuzzy } = await query

    if (fuzzy && fuzzy.length > 0) {
      return NextResponse.json({ match: 'fuzzy', data: fuzzy })
    }

    return NextResponse.json({ match: 'none' })
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Unknown error" }, { status: 500 })
  }
}

function hashQuestion(text: string): string {
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash |= 0
  }
  return hash.toString(36)
}
