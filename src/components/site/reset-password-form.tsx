'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { StateView } from '@/components/ui/state-view'
import { auth } from '@/lib/auth'

export function ResetPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setBusy(true)
    setError(null)
    const res = await auth.sendEmailLink(email)
    setBusy(false)
    if (!res.ok) {
      setError(res.error.message)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <StateView
        state="success"
        title="Check your inbox"
        description={`We sent a reset link to ${email}. It may take a minute to arrive.`}
        action={
          <Button
            variant="glass"
            onClick={() => {
              setSent(false)
              setEmail('')
            }}
          >
            Try a different email
          </Button>
        }
      />
    )
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <h2 className="t-title text-center text-ink">Enter your email</h2>
      <p className="t-body-sm text-center text-ink-2">We will send you a link to sign back in and reset your password.</p>
      <Field
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@school.edu"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
        disabled={busy}
      />
      <Button type="submit" size="lg" loading={busy} className="w-full">
        Send Reset Link
      </Button>
    </form>
  )
}
