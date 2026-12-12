import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { decrypt } from '@/lib/crypto'


export const dynamic = 'force-dynamic'
interface CanvasCourse { id: string; name: string; course_code: string }
interface CanvasAssignment { id: string; due_at: string; points_possible: number; html_url: string }
interface CanvasEvent { assignment: CanvasAssignment; title: string; context_name: string }
interface DueItem { due: string }

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function getUser(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '')
  if (!token) return null
  const { data: { user } } = await supabase.auth.getUser(token)
  return user
}

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')

  const { data: vault } = await supabase
    .from('vault')
    .select('*')
    .eq('user_id', user.id)
    .eq('platform', 'canvas')
    .single()

  if (!vault) {
    return NextResponse.json({ error: 'No Canvas credentials in vault' }, { status: 404 })
  }

  const canvasToken = decrypt(vault.encrypted_password)
  const canvasDomain = vault.username

  if (action === 'assignments') {
    return await getUpcomingAssignments(canvasDomain, canvasToken)
  }

  if (action === 'courses') {
    return await getCourses(canvasDomain, canvasToken)
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}

async function getCourses(domain: string, token: string) {
  try {
    const res = await fetch(`https://${domain}/api/v1/courses?enrollment_state=active&per_page=50`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return NextResponse.json({ error: 'Canvas API error' }, { status: res.status })
    const courses = await res.json()
    return NextResponse.json({
      courses: courses.map((c: CanvasCourse) => ({
        id: c.id,
        name: c.name,
        code: c.course_code,
      })),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 })
  }
}

async function getUpcomingAssignments(domain: string, token: string) {
  try {
    const now = new Date()
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const res = await fetch(
      `https://${domain}/api/v1/users/self/upcoming_events?per_page=50`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    if (!res.ok) return NextResponse.json({ error: 'Canvas API error' }, { status: res.status })

    const events = await res.json()
    const assignments = events
      .filter((e: CanvasEvent) => e.assignment)
      .map((e: CanvasEvent) => ({
        id: e.assignment.id,
        title: e.title,
        course: e.context_name,
        due: e.assignment.due_at,
        points: e.assignment.points_possible,
        url: e.assignment.html_url,
      }))
      .sort((a: DueItem, b: DueItem) => new Date(a.due).getTime() - new Date(b.due).getTime())

    return NextResponse.json({ assignments })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 })
  }
}
