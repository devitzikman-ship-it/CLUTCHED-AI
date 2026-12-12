import { supabaseConfigured, supabaseServiceKey, supabaseUrl } from '@/lib/server/env'
import { authRequired, getSessionUser, guard, json, notConfigured, readJson } from '@/lib/server/session'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

function kolaClient() {
  return createClient(supabaseUrl(), supabaseServiceKey())
}

export function GET() {
  return guard(async () => {
    if (!supabaseConfigured()) return json([])
    const user = await getSessionUser()
    if (!user) return authRequired()

    const { data } = await kolaClient()
      .from('class_context')
      .select('id, name, professor, details')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })

    return json(data ?? [])
  })
}

export function POST(req: Request) {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const body = await readJson(req)
    if (!body) return json({ error: 'Invalid request' }, 400)
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) return json({ error: 'Class name is required' }, 400)
    const professor = typeof body.professor === 'string' ? body.professor.trim() : ''
    const details = typeof body.details === 'string' ? body.details.trim() : ''

    const { data, error } = await kolaClient()
      .from('class_context')
      .insert({ user_id: user.id, name, professor, details })
      .select('id, name, professor, details')
      .single()

    if (error) return json({ error: 'Could not save class' }, 500)
    return json(data)
  })
}

export function DELETE(req: Request) {
  return guard(async () => {
    if (!supabaseConfigured()) return notConfigured()
    const user = await getSessionUser()
    if (!user) return authRequired()

    const body = await readJson(req)
    if (!body) return json({ error: 'Invalid request' }, 400)
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id) return json({ error: 'Missing id' }, 400)

    await kolaClient()
      .from('class_context')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    return json({ ok: true })
  })
}
