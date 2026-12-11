'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowDownToLine, Mail } from 'lucide-react'
import { site } from '@/lib/site'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { StateView } from '@/components/ui/state-view'

type Platform = 'detecting' | 'mac' | 'other'

function detect(): Exclude<Platform, 'detecting'> {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const ua = navigator.userAgent.toLowerCase()
  if (/iphone|ipad|ipod|android|windows|linux|cros/.test(ua)) return 'other'
  const platform = (nav.userAgentData?.platform ?? navigator.platform ?? '').toLowerCase()
  if (/mac/.test(platform) || /macintosh|mac os x/.test(ua)) return navigator.maxTouchPoints > 1 ? 'other' : 'mac'
  return 'other'
}

function EmailMe() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setBusy(true)
    setError(null)
    await new Promise((r) => setTimeout(r, 800))
    setBusy(false)
    if (email.startsWith('fail@')) setError('We could not send that. Try again.')
    else setSent(true)
  }

  if (sent) return <StateView state="success" title="Link sent" description={`Open the email from your Mac to download. We sent it to ${email}.`} />

  return (
    <form onSubmit={submit} noValidate className="mx-auto mt-6 flex max-w-[26rem] flex-col gap-4 text-left">
      <Field
        label="Your email"
        type="email"
        name="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@school.edu"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
        disabled={busy}
      />
      <Button type="submit" size="lg" loading={busy}>
        <Mail className="size-5" aria-hidden /> Email me the link
      </Button>
    </form>
  )
}

/** OS detection, the .dmg button, and every state around it. */
export function DownloadPanel() {
  const [platform, setPlatform] = useState<Platform>('detecting')
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    setPlatform(detect())
    setUnavailable(new URLSearchParams(window.location.search).get('status') === 'unavailable')
  }, [])

  return (
    <div className="glass-panel mx-auto flex min-h-[34rem] max-w-[44rem] flex-col justify-center p-6 text-center md:p-10">
      {platform === 'detecting' ? (
        <div className="flex flex-col items-center gap-4" aria-busy="true" aria-label="Checking your computer">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-14 w-64 rounded-full" />
          <Skeleton className="h-5 w-72" />
        </div>
      ) : platform === 'other' ? (
        <>
          <StateView
            as="h2"
            state="empty"
            title="Clutched AI is for Mac"
            description="Open this page on your Mac, or have us email you the link."
          />
          <EmailMe />
        </>
      ) : unavailable ? (
        <StateView
          as="h2"
          state="error"
          title="The installer is not ready"
          description="We could not start your download. Try again in a minute."
          action={
            <Button asChild variant="glass">
              <Link href="/download" onClick={() => setUnavailable(false)}>
                Try again
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <p className="t-micro text-ink-3">Detected: your Mac</p>
          <h2 className="t-h2 mt-2">Download Clutched AI</h2>
          <p className="t-body mx-auto mt-3 max-w-[36ch] text-ink-2">
            Version {site.version} · {site.dmgSize} · macOS {site.minMacOS} or newer
          </p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg" variant="ring">
              <a href="/api/download" download>
                <ArrowDownToLine className="size-5" aria-hidden />
                Download the .dmg
              </a>
            </Button>
          </div>
          <p className="t-caption mt-4 text-ink-3">Works on Apple silicon and Intel.</p>
        </>
      )}
    </div>
  )
}
