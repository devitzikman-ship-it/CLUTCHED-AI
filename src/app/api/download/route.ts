import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * Sends the browser to the installer. Set DMG_URL to a signed or public .dmg URL.
 * Without it the visitor lands on /download with the error state.
 */
export function GET(request: Request) {
  const target = process.env.DMG_URL
  if (target) return NextResponse.redirect(target, 302)
  return NextResponse.redirect(new URL('/download?status=unavailable', request.url), 303)
}
