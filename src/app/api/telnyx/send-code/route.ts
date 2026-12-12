import { NextResponse } from 'next/server'
import { smsConfigured } from '@/lib/server/env'
import { sendVerification } from '@/lib/server/telnyx'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!smsConfigured()) {
    return NextResponse.json({ error: 'SMS not configured' }, { status: 501 })
  }

  const body = await request.json().catch(() => null)
  const phone = body?.phone as string | undefined

  if (!phone || !/^\+\d{10,15}$/.test(phone)) {
    return NextResponse.json({ error: 'Invalid phone number. Use E.164 format (+1XXXXXXXXXX).' }, { status: 400 })
  }

  try {
    await sendVerification(phone)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[telnyx/send-code]', error)
    return NextResponse.json({ error: 'Failed to send code' }, { status: 500 })
  }
}
