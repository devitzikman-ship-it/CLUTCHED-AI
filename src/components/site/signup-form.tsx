'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/site/auth-provider'

export function SignupForm() {
  const { signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError('')

    try {
      await signUp(email, password)
      setSuccess(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="glass-panel w-full max-w-[420px] p-8 text-center">
        <div className="text-4xl">🎉</div>
        <h2 className="t-h3 mt-4 text-ink">You&apos;re in!</h2>
        <p className="t-body mt-2 text-ink-2">Check your email to verify, then pick a plan and start crushing it.</p>
        <Button asChild size="lg" variant="ring" className="mt-6 w-full">
          <Link href="/pricing">Pick a plan</Link>
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel flex w-full max-w-[420px] flex-col gap-5 p-8">
      <div className="text-center">
        <h2 className="t-h3 text-ink">Create your account</h2>
        <p className="t-body-sm mt-1 text-ink-3">Free to sign up &middot; Pick a plan after</p>
      </div>

      {error ? (
        <p className="rounded-card bg-danger/10 px-4 py-2 text-center text-sm text-danger">{error}</p>
      ) : null}

      <div className="flex flex-col gap-3">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="School email"
          required
          className="glass-field min-h-12 rounded-field px-4 text-ink placeholder:text-ink-3"
        />
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          required
          minLength={6}
          className="glass-field min-h-12 rounded-field px-4 text-ink placeholder:text-ink-3"
        />
      </div>

      <Button type="submit" size="lg" variant="ring" className="w-full" disabled={loading}>
        {loading ? 'Creating...' : "Let's go"}
      </Button>

      <p className="t-caption text-center text-ink-3">
        Already have an account?{' '}
        <Link href="/account" className="text-accent hover:underline">Sign in</Link>
      </p>
    </form>
  )
}
