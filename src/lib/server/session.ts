import { timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { NotConfiguredError, supabaseAnonKey, supabaseConfigured, supabaseUrl } from '@/lib/server/env'

export type SessionUser = { id: string; phone?: string; email?: string }

/**
 * The signed-in user, read from the Supabase session cookie. Uses getUser(), which asks Supabase to
 * verify the token, so a forged cookie never passes. Returns null when signed out or unconfigured.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!supabaseConfigured()) return null
  const jar = await cookies()
  const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        try {
          for (const c of list) jar.set(c.name, c.value, c.options)
        } catch {
          /* called from a context that cannot set cookies */
        }
      },
    },
  })
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  return {
    id: data.user.id,
    phone: data.user.phone ? `+${data.user.phone.replace(/^\+/, '')}` : undefined,
    email: data.user.email ?? undefined,
  }
}

/**
 * The user behind an `Authorization: Bearer <supabase access token>` header. Used by the desktop app,
 * which has no cookies. Supabase verifies the token, so a forged one never passes.
 */
export async function getBearerUser(request: Request): Promise<SessionUser | null> {
  if (!supabaseConfigured()) return null
  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const supabase = createClient(supabaseUrl(), supabaseAnonKey(), { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) return null
  return {
    id: data.user.id,
    phone: data.user.phone ? `+${data.user.phone.replace(/^\+/, '')}` : undefined,
    email: data.user.email ?? undefined,
  }
}

export const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

export const notConfigured = () => json({ error: 'not_configured' }, 501)
export const authRequired = () => json({ error: 'auth_required' }, 401)

/** Wraps a route so a missing integration answers 501 and anything else answers a clean 500. */
export async function guard(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run()
  } catch (error) {
    if (error instanceof NotConfiguredError) return notConfigured()
    console.error('[api]', error)
    return json({ error: 'server_error' }, 500)
  }
}

/** Constant-time check of an `Authorization: Bearer <secret>` header. */
export function bearerMatches(request: Request, secret: string): boolean {
  if (!secret) return false
  const given = request.headers.get('authorization') ?? ''
  const expected = `Bearer ${secret}`
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Reads a JSON body without throwing. Returns null for anything that is not a JSON object. */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json()
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}
