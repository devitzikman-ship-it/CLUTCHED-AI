/**
 * Auth boundary. The UI only ever imports `auth` from this file.
 *
 * Two adapters sit behind one interface:
 *  - Supabase, used when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
 *    Phone OTP and email links go through @supabase/ssr's browser client.
 *  - Mock, used otherwise. It stores a session in localStorage so every screen can be built and tested.
 *
 * To go live: set the two env vars and enable the Phone provider in Supabase. Nothing else changes.
 */

import type { User } from '@supabase/supabase-js'

export type AuthUser = { id: string; phone?: string; email?: string }

export type AuthErrorCode = 'invalid_phone' | 'invalid_email' | 'invalid_code' | 'rate_limited' | 'unavailable'
export type AuthError = { code: AuthErrorCode; message: string }
export type Result<T = void> = { ok: true; data: T } | { ok: false; error: AuthError }

export interface AuthClient {
  readonly kind: 'mock' | 'supabase'
  getUser(): Promise<AuthUser | null>
  sendPhoneOtp(e164: string): Promise<Result>
  verifyPhoneOtp(e164: string, code: string): Promise<Result<AuthUser>>
  sendEmailLink(email: string): Promise<Result>
  signOut(): Promise<void>
  onChange(callback: (user: AuthUser | null) => void): () => void
}

const fail = (code: AuthErrorCode, message: string): { ok: false; error: AuthError } => ({
  ok: false,
  error: { code, message },
})
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/* ---------------------------------- mock ---------------------------------- */

const SESSION_KEY = 'clutched.session.v1'

function createMockAuth(): AuthClient {
  const listeners = new Set<(user: AuthUser | null) => void>()
  const sends: number[] = []

  const read = (): AuthUser | null => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY)
      return raw ? (JSON.parse(raw) as AuthUser) : null
    } catch {
      return null
    }
  }
  const write = (user: AuthUser | null) => {
    try {
      if (user) window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
      else window.localStorage.removeItem(SESSION_KEY)
    } catch {
      /* storage blocked: session lives for this tab only */
    }
    listeners.forEach((cb) => cb(user))
  }

  return {
    kind: 'mock',
    async getUser() {
      await wait(250)
      return read()
    },
    async sendPhoneOtp(e164) {
      await wait(700)
      if (e164.endsWith('0000')) return fail('invalid_phone', 'We cannot text that number. Try another.')
      const now = Date.now()
      while (sends.length && now - (sends[0] ?? 0) > 60_000) sends.shift()
      if (sends.length >= 3) return fail('rate_limited', 'Too many codes. Wait a minute and try again.')
      sends.push(now)
      return { ok: true, data: undefined }
    },
    async verifyPhoneOtp(e164, code) {
      await wait(800)
      if (code === '000000') return fail('invalid_code', 'That code is wrong. Check it and try again.')
      const user: AuthUser = { id: `mock_${e164.replace(/\D/g, '')}`, phone: e164 }
      write(user)
      return { ok: true, data: user }
    },
    async sendEmailLink(email) {
      await wait(700)
      if (email.startsWith('fail@')) return fail('unavailable', 'We could not send that email. Try again.')
      return { ok: true, data: undefined }
    },
    async signOut() {
      await wait(150)
      write(null)
    },
    onChange(callback) {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },
  }
}

/* -------------------------------- supabase -------------------------------- */

const toUser = (u: User | null | undefined): AuthUser | null =>
  u ? { id: u.id, phone: u.phone ? `+${u.phone.replace(/^\+/, '')}` : undefined, email: u.email ?? undefined } : null

function createSupabaseAuth(url: string, anonKey: string): AuthClient {
  type Browser = ReturnType<typeof import('@supabase/ssr').createBrowserClient>
  let cached: Promise<Browser> | null = null
  const client = (): Promise<Browser> => {
    cached ??= import('@supabase/ssr').then(({ createBrowserClient }) => createBrowserClient(url, anonKey))
    return cached
  }

  const mapError = (message: string, status?: number): { ok: false; error: AuthError } => {
    if (status === 429) return fail('rate_limited', 'Too many codes. Wait a minute and try again.')
    if (/token|otp|code/i.test(message)) return fail('invalid_code', 'That code is wrong or expired.')
    if (/phone/i.test(message)) return fail('invalid_phone', 'We cannot text that number. Try another.')
    if (/email/i.test(message)) return fail('invalid_email', 'That email does not look right.')
    return fail('unavailable', 'Something went wrong. Try again in a moment.')
  }

  return {
    kind: 'supabase',
    async getUser() {
      const sb = await client()
      const { data } = await sb.auth.getUser()
      return toUser(data.user)
    },
    async sendPhoneOtp(e164) {
      try {
        const sb = await client()
        const { error } = await sb.auth.signInWithOtp({ phone: e164 })
        return error ? mapError(error.message, error.status) : { ok: true, data: undefined }
      } catch {
        return fail('unavailable', 'Check your connection and try again.')
      }
    },
    async verifyPhoneOtp(e164, code) {
      try {
        const sb = await client()
        const { data, error } = await sb.auth.verifyOtp({ phone: e164, token: code, type: 'sms' })
        if (error) return mapError(error.message, error.status)
        const user = toUser(data.user)
        return user ? { ok: true, data: user } : fail('unavailable', 'Something went wrong. Try again.')
      } catch {
        return fail('unavailable', 'Check your connection and try again.')
      }
    },
    async sendEmailLink(email) {
      try {
        const sb = await client()
        const { error } = await sb.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: `${window.location.origin}/account` },
        })
        return error ? mapError(error.message, error.status) : { ok: true, data: undefined }
      } catch {
        return fail('unavailable', 'Check your connection and try again.')
      }
    },
    async signOut() {
      const sb = await client()
      await sb.auth.signOut()
    },
    onChange(callback) {
      let off: (() => void) | null = null
      let cancelled = false
      void client().then((sb) => {
        if (cancelled) return
        const { data } = sb.auth.onAuthStateChange((_event, session) => callback(toUser(session?.user)))
        off = () => data.subscription.unsubscribe()
      })
      return () => {
        cancelled = true
        off?.()
      }
    },
  }
}

/* --------------------------------- export --------------------------------- */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const auth: AuthClient = url && anon ? createSupabaseAuth(url, anon) : createMockAuth()
