import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * Sends the browser to the installer. Set DMG_URL to a signed or public download URL.
 * Without it the visitor lands on /download with the error state.
 */
export function GET(request: Request) {
  const target = process.env.DMG_URL ?? '/ClutchedAI.zip'
  return NextResponse.redirect(new URL(target, request.url), 302)
}
