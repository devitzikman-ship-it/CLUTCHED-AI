'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Mail } from 'lucide-react'
import { auth, type AuthUser } from '@/lib/auth'
import { DEFAULT_COUNTRY, getCountry, isValidNational, maskPhone, toE164 } from '@/lib/countries'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { StateView } from '@/components/ui/state-view'
import { PhoneField } from '@/components/site/phone-field'
import { OtpInput } from '@/components/site/otp-input'

type Step = 'phone' | 'otp' | 'email' | 'emailSent' | 'success'
const RESEND_SECONDS = 30

/** Phone first, six digit code second, email link as the quiet second path. */
export function AuthCard({ onDone }: { onDone: (user: AuthUser) => void }) {
  const [step, setStep] = useState<Step>('phone')
  const [iso, setIso] = useState(DEFAULT_COUNTRY)
  const [digits, setDigits] = useState('')
  const [e164, setE164] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)
  const [resendIn, setResendIn] = useState(0)
  const [shakeKey, setShakeKey] = useState(0)
  const [acceptedTos, setAcceptedTos] = useState(false)
  const [marketingOptIn, setMarketingOptIn] = useState(false)
  const doneTimer = useRef<number | null>(null)

  useEffect(() => {
    if (resendIn <= 0) return
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [resendIn])

  useEffect(
    () => () => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current)
    },
    [],
  )

  const sendCode = useCallback(async (number: string): Promise<boolean> => {
    setBusy(true)
    setError(null)
    const res = await auth.sendPhoneOtp(number)
    setBusy(false)
    if (!res.ok) {
      setError(res.error.message)
      return false
    }
    setResendIn(RESEND_SECONDS)
    return true
  }, [])

  const submitPhone = async (event: FormEvent) => {
    event.preventDefault()
    const country = getCountry(iso)
    if (!isValidNational(country, digits)) {
      setError('Enter your full phone number.')
      return
    }
    const number = toE164(country, digits)
    setE164(number)
    if (await sendCode(number)) {
      setResetSignal((n) => n + 1)
      setStep('otp')
    }
  }

  const verify = async (code: string) => {
    setBusy(true)
    setError(null)
    const res = await auth.verifyPhoneOtp(e164, code)
    setBusy(false)
    if (!res.ok) {
      setError(res.error.message)
      setShakeKey((n) => n + 1)
      setResetSignal((n) => n + 1)
      return
    }
    setStep('success')
    doneTimer.current = window.setTimeout(() => onDone(res.data), 1100)
  }

  const submitEmail = async (event: FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setBusy(true)
    setError(null)
    const res = await auth.sendEmailLink(email)
    setBusy(false)
    if (!res.ok) setError(res.error.message)
    else setStep('emailSent')
  }

  const back = (to: Step) => {
    setError(null)
    setStep(to)
  }

  if (step === 'success') {
    return <StateView state="success" title="You are in" description="Taking you to your account." />
  }

  if (step === 'emailSent') {
    return (
      <StateView
        state="success"
        title="Check your inbox"
        description={`We sent a sign in link to ${email}.`}
        action={
          <Button variant="glass" onClick={() => back('phone')}>
            Use my phone instead
          </Button>
        }
      />
    )
  }

  if (step === 'otp') {
    return (
      <div className="mt-6 flex flex-col gap-5">
        <div className="text-center">
          <h3 className="t-title text-ink">Enter your code</h3>
          <p className="t-body-sm mt-1 text-ink-2" aria-live="polite">
            We texted a 6 digit code to {maskPhone(e164)}.
          </p>
        </div>

        <div key={shakeKey}>
          <OtpInput onComplete={verify} disabled={busy} invalid={Boolean(error)} resetSignal={resetSignal} />
        </div>

        <div className="min-h-6 text-center" aria-live="polite">
          {busy ? (
            <p className="t-caption text-ink-2">Checking your code...</p>
          ) : error ? (
            <p role="alert" className="t-caption text-danger">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col items-center gap-1">
          <Button
            variant="ghost"
            pop={false}
            disabled={resendIn > 0 || busy}
            onClick={async () => {
              if (await sendCode(e164)) setResetSignal((n) => n + 1)
            }}
          >
            {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
          </Button>
          <Button variant="ghost" pop={false} onClick={() => back('phone')}>
            <ArrowLeft className="size-4" aria-hidden /> Wrong number?
          </Button>
        </div>

        {auth.kind === 'mock' ? (
          <p className="t-caption text-center text-ink-3">Demo mode. Any 6 digits work. 000000 fails.</p>
        ) : null}
      </div>
    )
  }

  if (step === 'email') {
    return (
      <form onSubmit={submitEmail} noValidate className="mt-6 flex flex-col gap-4">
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
          Email me a link
        </Button>
        <Button variant="ghost" pop={false} onClick={() => back('phone')}>
          <ArrowLeft className="size-4" aria-hidden /> Use my phone instead
        </Button>
      </form>
    )
  }

  return (
    <form onSubmit={submitPhone} noValidate className="mt-6 flex flex-col gap-4">
      <PhoneField
        iso={iso}
        onIsoChange={(next) => {
          setIso(next)
          setDigits('')
          setError(null)
        }}
        digits={digits}
        onDigitsChange={(d) => {
          setDigits(d)
          if (error) setError(null)
        }}
        error={error}
        disabled={busy}
      />
      <div className="flex flex-col gap-2.5">
        <label className="flex cursor-pointer items-start gap-2.5 text-left">
          <input type="checkbox" checked={acceptedTos} onChange={(e) => setAcceptedTos(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--c-accent)]" />
          <span className="t-caption text-ink-3">
            I agree to the{' '}
            <a href="/terms" target="_blank" rel="noopener" className="text-accent hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="/privacy" target="_blank" rel="noopener" className="text-accent hover:underline">Privacy Policy</a>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-2.5 text-left">
          <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--c-accent)]" />
          <span className="t-caption text-ink-3">Send me study tips and product updates</span>
        </label>
      </div>
      <Button type="submit" size="lg" loading={busy} disabled={!acceptedTos} className="w-full">
        Text me a code
      </Button>
      <p className="t-caption text-center text-ink-3">We text a 6 digit code. Message rates may apply.</p>
      <Button variant="ghost" pop={false} onClick={() => back('email')} className="self-center">
        <Mail className="size-4" aria-hidden /> Use email instead
      </Button>
    </form>
  )
}
