import { NextResponse } from 'next/server'
import { smsConfigured } from '@/lib/server/env'
import { checkVerification } from '@/lib/server/telnyx'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!smsConfigured()) {
    return NextResponse.json({ error: 'SMS not configured' }, { status: 501 })
  }

  const body = await request.json().catch(() => null)
  const phone = body?.phone as string | undefined
  const code = body?.code as string | undefined

  if (!phone || !/^\+\d{10,15}$/.test(phone)) {
    return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
  }
  if (!code || !/^\d{4,8}$/.test(code)) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 400 })
  }

  try {
    const result = await checkVerification(phone, code)
    if (result.verified) {
      return NextResponse.json({ ok: true, verified: true })
    }
    return NextResponse.json({ ok: false, verified: false, error: 'Invalid or expired code' }, { status: 400 })
  } catch (error) {
    console.error('[telnyx/verify-code]', error)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}
