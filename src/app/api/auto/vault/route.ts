import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { encrypt, decrypt } from '@/lib/crypto'


export const dynamic = 'force-dynamic'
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

  const { data, error } = await supabase
    .from('vault')
    .select('id, platform, username, has_2fa, courses, smartness_level, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ credentials: data })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { platform, username, password, twofa_secret, courses, smartness_level } = await req.json()

  if (!platform || !username || !password) {
    return NextResponse.json({ error: 'Platform, username, and password required' }, { status: 400 })
  }

  const encryptedPassword = encrypt(password)
  const encrypted2FA = twofa_secret ? encrypt(twofa_secret) : null

  const { data, error } = await supabase
    .from('vault')
    .upsert({
      user_id: user.id,
      platform,
      username,
      encrypted_password: encryptedPassword,
      encrypted_2fa: encrypted2FA,
      has_2fa: !!twofa_secret,
      courses: courses || [],
      smartness_level: smartness_level || 'normal',
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,platform',
    })
    .select('id, platform, username, has_2fa, courses, smartness_level')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ credential: data })
}

export async function DELETE(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

  const { error } = await supabase
    .from('vault')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ deleted: true })
}
