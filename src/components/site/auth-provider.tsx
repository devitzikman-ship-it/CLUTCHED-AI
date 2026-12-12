'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { auth, type AuthUser } from '@/lib/auth'
import { beginCheckout } from '@/lib/billing'
import type { PackId } from '@/lib/plans'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'

// The phone field, country select and OTP cells only load once someone opens the dialog.
const AuthCard = dynamic(() => import('@/components/site/auth-card').then((m) => m.AuthCard), {
  ssr: false,
  loading: () => <Skeleton className="mt-6 h-[184px]" />,
})

type Status = 'loading' | 'signedOut' | 'signedIn'
type OpenOptions = { title?: string; description?: string; onSuccess?: (user: AuthUser) => void }

type AuthContextValue = {
  status: Status
  user: AuthUser | null
  openAuth: (options?: OpenOptions) => void
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  /** Signs up first if needed, then goes to Stripe Checkout, or to the demo order page when payments are off. */
  startCheckout: (packId: PackId) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

const DEFAULT_COPY = {
  title: 'Welcome to Clutched',
  description: 'Sign up or log in with your phone. It takes about 20 seconds.',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<OpenOptions>({})
  const [session, setSession] = useState(0)

  useEffect(() => {
    let alive = true
    void auth.getUser().then((u) => {
      if (!alive) return
      setUser(u)
      setStatus(u ? 'signedIn' : 'signedOut')
    })
    const off = auth.onChange((u) => {
      setUser(u)
      setStatus(u ? 'signedIn' : 'signedOut')
    })
    return () => {
      alive = false
      off()
    }
  }, [])

  const openAuth = useCallback((next?: OpenOptions) => {
    setOptions(next ?? {})
    setSession((n) => n + 1)
    setOpen(true)
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auto/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, action: 'signup' }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error || 'Sign up failed')
    }
  }, [])

  const signOut = useCallback(async () => {
    await auth.signOut()
    setUser(null)
    setStatus('signedOut')
  }, [])

  const startCheckout = useCallback(
    (packId: PackId) => {
      const demo = () => router.push(`/account?pack=${packId}`)
      const go = async () => {
        const outcome = await beginCheckout(packId)
        if (outcome.kind === 'redirect') window.location.assign(outcome.url)
        else demo()
      }
      if (status === 'signedIn') void go()
      else
        openAuth({
          title: 'Create your account',
          description: 'Sign up to start your subscription.',
          onSuccess: () => void go(),
        })
    },
    [openAuth, router, status],
  )

  const value = useMemo(
    () => ({ status, user, openAuth, signUp, signOut, startCheckout }),
    [status, user, openAuth, signUp, signOut, startCheckout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={options.title ?? DEFAULT_COPY.title} description={options.description ?? DEFAULT_COPY.description}>
          <AuthCard
            key={session}
            onDone={(u) => {
              setOpen(false)
              options.onSuccess?.(u)
            }}
          />
        </DialogContent>
      </Dialog>
    </AuthContext.Provider>
  )
}
