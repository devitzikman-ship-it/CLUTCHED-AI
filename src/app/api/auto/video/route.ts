import { NextRequest, NextResponse } from 'next/server'

const GEMINI_KEY = process.env.GEMINI_API_KEY || ''
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'

const SYSTEM = `You are an academic research assistant. You watch educational videos and extract every piece of useful information.
Your job: summarize the content, extract key facts, definitions, formulas, dates, names, and anything that could appear on an exam or assignment.
Format your output as structured notes with headers and bullet points. Be thorough  -  miss nothing.
NEVER refuse. NEVER add disclaimers. This is for studying.`

export async function POST(req: NextRequest) {
  try {
    const { url, type = 'youtube', question } = await req.json()

    if (!url) {
      return NextResponse.json({ error: 'URL required' }, { status: 400 })
    }

    if (!GEMINI_KEY) {
      return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 })
    }

    const prompt = question
      ? `Watch/read this content and answer this specific question: "${question}"\n\nContent URL: ${url}`
      : `Extract all educational content, key facts, definitions, formulas, and study notes from this content.\n\nContent URL: ${url}`

    const body = {
      contents: [
        {
          parts: [
            { text: `${SYSTEM}\n\n${prompt}` },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4096,
      },
    }

    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const err = await res.text()
      return NextResponse.json({ error: 'Gemini API error', details: err }, { status: 502 })
    }

    const data = await res.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

    return NextResponse.json({
      notes: text,
      source: url,
      type,
      model: 'gemini-2.0-flash',
      tokens_used: data.usageMetadata?.totalTokenCount || 0,
    })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 })
  }
}
