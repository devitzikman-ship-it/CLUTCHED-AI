import { NextRequest, NextResponse } from 'next/server'

const SCANNER_URL = () => `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/auto/scanner`

interface ScanJob {
  type: 'url' | 'video' | 'content'
  url?: string
  content?: string
  subject: string
  course_id?: string
}

export async function POST(req: NextRequest) {
  try {
    const isAdmin = req.headers.get('x-admin-key') === process.env.ADMIN_SECRET
    if (!isAdmin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { jobs, concurrency = 5 }: { jobs: ScanJob[]; concurrency?: number } = await req.json()

    if (!jobs || !Array.isArray(jobs) || jobs.length === 0) {
      return NextResponse.json({ error: 'jobs array required' }, { status: 400 })
    }

    const results: { extracted?: number; stored?: number; [k: string]: unknown }[] = []
    const errors: { index?: number; status: string; error: string }[] = []

    for (let i = 0; i < jobs.length; i += concurrency) {
      const batch = jobs.slice(i, i + concurrency)

      const promises = batch.map(async (job, idx) => {
        try {
          let action: string
          const body: Record<string, unknown> = { subject: job.subject, course_id: job.course_id }

          if (job.type === 'video') {
            action = 'scan_video'
            body.url = job.url
          } else if (job.type === 'url') {
            action = 'scan_url'
            body.url = job.url
          } else {
            action = 'scan_content'
            body.content = job.content
          }

          const res = await fetch(SCANNER_URL(), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-key': process.env.ADMIN_SECRET || '',
            },
            body: JSON.stringify({ action, ...body }),
          })

          const data = await res.json()

          if (res.ok) {
            return { index: i + idx, status: 'ok', ...data }
          } else {
            return { index: i + idx, status: 'error', error: data.error }
          }
        } catch (e: unknown) {
          return { index: i + idx, status: 'error', error: e instanceof Error ? e.message : "Unknown error" }
        }
      })

      const batchResults = await Promise.allSettled(promises)

      for (const r of batchResults) {
        if (r.status === 'fulfilled') {
          if (r.value.status === 'ok') results.push(r.value)
          else errors.push(r.value)
        } else {
          errors.push({ status: 'error', error: r.reason?.message || 'Unknown' })
        }
      }
    }

    const totalExtracted = results.reduce((sum, r) => sum + (r.extracted || 0), 0)
    const totalStored = results.reduce((sum, r) => sum + (r.stored || 0), 0)

    return NextResponse.json({
      total_jobs: jobs.length,
      successful: results.length,
      failed: errors.length,
      total_knowledge_extracted: totalExtracted,
      total_knowledge_stored: totalStored,
      results,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 })
  }
}
