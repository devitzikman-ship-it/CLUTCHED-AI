'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowDownToLine, BookOpen, Check, ChevronDown, GraduationCap, KeyRound, Laptop, LogOut, Mail, Monitor, Phone, Plus, RefreshCw, Trash2, User, Zap } from 'lucide-react'
import {
  DEMO_KEY,
  MAX_DEVICES,
  activateLicense,
  clearLicense,
  getLicense,
  isKeyComplete,
  listDevices,
  normalizeKey,
  purchasePlan,
  removeDevice,
  type Device,
  type License,
} from '@/lib/license'
import { auth } from '@/lib/auth'
import { getPack, getPlan, included, money, packs, plans, priceFor, type PackId, type PlanId, type PurchaseMode } from '@/lib/plans'
import { cn } from '@/lib/cn'
import { maskPhone } from '@/lib/countries'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Field } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { StateView } from '@/components/ui/state-view'
import { AuthCard } from '@/components/site/auth-card'
import { Countdown } from '@/components/site/countdown'
import { useAuth } from '@/components/site/auth-provider'

type LicenseState = { kind: 'loading' } | { kind: 'none' } | { kind: 'ready'; license: License }

const maskKey = (key: string) => `${key.slice(0, 4)}-••••-••••-${key.slice(-4)}`

function lastSeen(iso: string): string {
  const diff = Date.parse(iso) - Date.now()
  const mins = Math.round(diff / 60_000)
  if (Math.abs(mins) < 2) return 'Active now'
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  if (Math.abs(mins) < 60) return rtf.format(mins, 'minute')
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24) return rtf.format(hours, 'hour')
  return rtf.format(Math.round(hours / 24), 'day')
}

function AccountSkeleton() {
  return (
    <div className="grid gap-5" aria-busy="true" aria-label="Loading your account">
      <Skeleton className="h-40 rounded-panel" />
      <div className="grid grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-card" />
        ))}
      </div>
      <Skeleton className="h-56 rounded-panel" />
    </div>
  )
}

function ActivateCard({ onActivated }: { onActivated: (license: License) => void }) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(0)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!isKeyComplete(key)) {
      setError('Keys have four groups of four characters.')
      setShake((n) => n + 1)
      return
    }
    setBusy(true)
    setError(null)
    const res = await activateLicense(key)
    setBusy(false)
    if (!res.ok) {
      setError(res.error.message)
      setShake((n) => n + 1)
      return
    }
    onActivated(res.data)
  }

  return (
    <form onSubmit={submit} noValidate className="glass-panel p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="glass-chip grid size-12 place-items-center rounded-full">
          <KeyRound className="size-5 text-accent" aria-hidden />
        </span>
        <div>
          <h2 className="t-h3">Activate your key</h2>
          <p className="t-body-sm text-ink-2">Paste the key from your text or email.</p>
        </div>
      </div>
      <div key={shake} className={error ? 'shake mt-6' : 'mt-6'}>
        <Field
          label="License key"
          name="license"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX-XXXX-XXXX"
          value={key}
          onChange={(e) => {
            setKey(normalizeKey(e.target.value))
            if (error) setError(null)
          }}
          error={error}
          disabled={busy}
          className="tabular tracking-[0.04em]"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" loading={busy}>
          Activate
        </Button>
        {auth.kind === 'mock' ? (
          <Chip onClick={() => setKey(DEMO_KEY)}>Use the demo key</Chip>
        ) : null}
      </div>
    </form>
  )
}

function OrderCard({ planId, mode, onPaid }: { planId: PlanId; mode: PurchaseMode; onPaid: (license: License) => void }) {
  const plan = getPlan(planId)
  const price = priceFor(plan, mode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pay = async () => {
    setBusy(true)
    setError(null)
    const res = await purchasePlan(plan.id)
    setBusy(false)
    if (res.ok) onPaid(res.data)
    else setError(res.error.message)
  }

  return (
    <section aria-labelledby="order-title" className="glass-panel rainbow-ring p-6 md:p-8">
      <Badge tone="accent">Order summary</Badge>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="order-title" className="t-h3">
            {plan.name}
          </h2>
          <p className="t-body-sm text-ink-2">{plan.blurb}</p>
        </div>
        <p className="t-numeral tabular">{money(price)}</p>
      </div>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {included.map((item) => (
          <li key={item} className="t-body-sm flex items-center gap-2 text-ink-2">
            <Check className="size-4 shrink-0 text-success" strokeWidth={3} aria-hidden />
            {item}
          </li>
        ))}
      </ul>
      {error ? (
        <p role="alert" className="t-caption mt-4 text-danger">
          {error}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button size="lg" loading={busy} onClick={pay}>
          {mode === 'subscription' ? 'Subscribe' : 'Pay'} {money(price)}
        </Button>
        <p className="t-caption text-ink-3">Cancel anytime. Keys activate instantly.</p>
      </div>
    </section>
  )
}

function PlanCard({ license, expired, onSwitchKey }: { license: License; expired: boolean; onSwitchKey: () => void }) {
  const plan = getPlan(license.planId)
  return (
    <section aria-labelledby="plan-title" className="glass-panel p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="t-micro text-ink-3">Your plan</p>
          <h2 id="plan-title" className="t-h2 mt-1">
            {plan.name}
          </h2>
          <p className="t-caption tabular mt-2 text-ink-3">Key {maskKey(license.key)}</p>
        </div>
        <Badge tone={expired ? 'solid' : 'success'}>{expired ? 'Expired' : 'Active'}</Badge>
      </div>
      {expired ? (
        <StateView
          state="error"
          title="Your pass has ended"
          description="Your notes and scores are safe. Pick a new pass to keep practicing."
          className="mt-4"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/pricing">Renew</Link>
              </Button>
              <Button variant="glass" onClick={onSwitchKey}>
                Use another key
              </Button>
            </div>
          }
        />
      ) : (
        <p className="t-body-sm mt-4 text-ink-2">
          Ends {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(license.expiresAt))}.
        </p>
      )}
    </section>
  )
}

function DevicesCard() {
  const [devices, setDevices] = useState<Device[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void listDevices().then((d) => alive && setDevices(d))
    return () => {
      alive = false
    }
  }, [])

  const remove = async (id: string) => {
    setRemoving(id)
    setError(null)
    const res = await removeDevice(id)
    setRemoving(null)
    if (res.ok) setDevices(res.data)
    else setError(res.error.message)
  }

  return (
    <section aria-labelledby="devices-title" className="glass-panel p-6 md:p-8">
      <div className="flex items-center justify-between gap-3">
        <h2 id="devices-title" className="t-h3">
          Your Macs
        </h2>
        {devices ? (
          <p className="t-caption tabular text-ink-3">
            {devices.length} of {MAX_DEVICES} used
          </p>
        ) : null}
      </div>

      {devices === null ? (
        <div className="mt-5 grid gap-3" aria-busy="true" aria-label="Loading your Macs">
          <Skeleton className="h-[72px]" />
          <Skeleton className="h-[72px]" />
        </div>
      ) : devices.length === 0 ? (
        <StateView
          state="empty"
          title="No Macs yet"
          description="Install the app and sign in. It will show up here."
          action={
            <Button asChild variant="glass">
              <a href="/api/download">Download for Mac</a>
            </Button>
          }
        />
      ) : (
        <ul className="mt-5 grid gap-3">
          {devices.map((d) => (
            <li
              key={d.id}
              className="flex items-center gap-4 rounded-card border border-glass-border bg-glass-fill-strong p-3 pr-3 sm:p-4"
            >
              <span className="glass-chip grid size-11 shrink-0 place-items-center rounded-full">
                {d.kind === 'laptop' ? <Laptop className="size-5 text-ink" aria-hidden /> : <Monitor className="size-5 text-ink" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="t-label truncate text-ink">{d.name}</p>
                <p className="t-caption text-ink-3">{lastSeen(d.lastSeen)}</p>
              </div>
              {d.current ? (
                <Badge tone="glass">This Mac</Badge>
              ) : (
                <Button variant="glass" loading={removing === d.id} onClick={() => remove(d.id)} aria-label={`Remove ${d.name}`}>
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p role="alert" className="t-caption mt-3 text-danger">
          {error}
        </p>
      ) : null}
    </section>
  )
}

function ProfileCard({ phone, email }: { phone?: string | null; email?: string | null }) {
  return (
    <section aria-labelledby="profile-title" className="glass-panel p-6 md:p-8">
      <h2 id="profile-title" className="t-h3">Profile</h2>
      <ul className="mt-5 grid gap-3">
        {phone ? (
          <li className="flex items-center gap-4 rounded-card border border-glass-border bg-glass-fill-strong p-3 sm:p-4">
            <span className="glass-chip grid size-11 shrink-0 place-items-center rounded-full">
              <Phone className="size-5 text-ink" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="t-caption text-ink-3">Phone</p>
              <p className="t-label text-ink">{maskPhone(phone)}</p>
            </div>
          </li>
        ) : null}
        {email ? (
          <li className="flex items-center gap-4 rounded-card border border-glass-border bg-glass-fill-strong p-3 sm:p-4">
            <span className="glass-chip grid size-11 shrink-0 place-items-center rounded-full">
              <Mail className="size-5 text-ink" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="t-caption text-ink-3">Email</p>
              <p className="t-label text-ink">{email}</p>
            </div>
          </li>
        ) : null}
        {!phone && !email ? (
          <li className="t-body-sm text-ink-3">No contact info on file.</li>
        ) : null}
      </ul>
    </section>
  )
}

function DownloadCta() {
  return (
    <section aria-labelledby="dl-title" className="glass-panel rainbow-ring p-6 text-center md:p-8">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-glass-fill-strong">
        <ArrowDownToLine className="size-6 text-accent" aria-hidden />
      </span>
      <h2 id="dl-title" className="t-h3 mt-4">Download Clutched</h2>
      <p className="t-body-sm mt-2 text-ink-2">Install the app, sign in with your key, and you are ready.</p>
      <div className="mt-5">
        <Button asChild size="lg" variant="ring">
          <a href="/api/download">Download for Mac</a>
        </Button>
      </div>
    </section>
  )
}

function SetupGuide() {
  const steps = [
    { num: 1, title: 'Download the app', desc: 'Click "Download for Mac" above. You\'ll get a small .dmg file.' },
    { num: 2, title: 'Install it', desc: 'Open the .dmg and drag Clutched Co to your Applications folder.' },
    { num: 3, title: 'Open & sign in', desc: 'Launch from Applications. Look for the eye icon in your menu bar and sign in. After first launch the app hides itself for security  -  it auto-starts every time you log in, so you never need to find the file again.' },
    { num: 4, title: 'Grant screen recording', desc: 'macOS will ask for Screen Recording permission. Go to System Settings → Privacy → Screen Recording and enable it. This lets the AI read your screen.' },
    { num: 5, title: 'Arm test mode', desc: 'Click the menu bar icon → Toggle Overlay, or use your hotkey. The overlay appears at the top of your screen.' },
    { num: 6, title: 'Use during your exam', desc: 'The overlay stays on top of everything  -  including LockDown Browser. Highlight a question, hit your hotkey, and get an instant answer. The app is always in your menu bar  -  just look for the eye icon.' },
  ]

  return (
    <section aria-labelledby="guide-title" className="glass-panel p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="glass-chip grid size-12 place-items-center rounded-full">
          <BookOpen className="size-5 text-accent" aria-hidden />
        </span>
        <div>
          <h2 id="guide-title" className="t-h3">Setup Guide</h2>
          <p className="t-body-sm text-ink-2">Get up and running in under 2 minutes.</p>
        </div>
      </div>
      <ol className="mt-6 grid gap-4">
        {steps.map((s) => (
          <li key={s.num} className="flex gap-4 rounded-card border border-glass-border bg-glass-fill-strong p-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/10 text-accent t-label tabular">
              {s.num}
            </span>
            <div className="min-w-0">
              <p className="t-label text-ink">{s.title}</p>
              <p className="t-body-sm mt-0.5 text-ink-2">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

type ClassEntry = { id: string; name: string; professor: string; details: string }

function ClassContextCard() {
  const [classes, setClasses] = useState<ClassEntry[]>([])
  const [expanded, setExpanded] = useState(false)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', professor: '', details: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    void fetch('/api/class-context')
      .then((r) => r.json())
      .then((d: ClassEntry[]) => alive && setClasses(d))
      .catch(() => {})
    return () => { alive = false }
  }, [])

  const save = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/class-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        const entry = await res.json() as ClassEntry
        setClasses((prev) => [...prev, entry])
        setForm({ name: '', professor: '', details: '' })
        setAdding(false)
      }
    } catch {}
    setSaving(false)
  }

  const remove = async (id: string) => {
    try {
      await fetch('/api/class-context', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      setClasses((prev) => prev.filter((c) => c.id !== id))
    } catch {}
  }

  return (
    <section aria-labelledby="context-title" className="glass-panel p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="glass-chip grid size-12 place-items-center rounded-full">
          <GraduationCap className="size-5 text-accent" aria-hidden />
        </span>
        <div className="flex-1">
          <h2 id="context-title" className="t-h3">Class Context</h2>
          <p className="t-body-sm text-ink-2">Add your classes so the AI gives better, more relevant answers.</p>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="press grid size-8 place-items-center rounded-full hover:bg-glass-fill-strong"
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          <ChevronDown className={cn('size-4 text-ink-2 transition-transform', expanded && 'rotate-180')} aria-hidden />
        </button>
      </div>

      {expanded && (
        <div className="mt-5 grid gap-3">
          {classes.length === 0 && !adding ? (
            <p className="t-body-sm text-ink-3 text-center py-4">
              No classes added yet. Add your first class so the AI understands your coursework.
            </p>
          ) : null}

          {classes.map((c) => (
            <div key={c.id} className="rounded-card border border-glass-border bg-glass-fill-strong p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="t-label text-ink">{c.name}</p>
                  {c.professor ? <p className="t-caption text-ink-3 mt-0.5">Prof. {c.professor}</p> : null}
                  {c.details ? <p className="t-body-sm text-ink-2 mt-2">{c.details}</p> : null}
                </div>
                <button
                  onClick={() => remove(c.id)}
                  className="press grid size-8 shrink-0 place-items-center rounded-full hover:bg-danger/10"
                  aria-label={`Remove ${c.name}`}
                >
                  <Trash2 className="size-4 text-ink-3 hover:text-danger" aria-hidden />
                </button>
              </div>
            </div>
          ))}

          {adding ? (
            <div className="rounded-card border border-accent/30 bg-glass-fill-strong p-4 grid gap-3">
              <Field label="Class name" name="class-name" placeholder="e.g. BIO 201  -  Genetics" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              <Field label="Professor (optional)" name="professor" placeholder="e.g. Dr. Smith" value={form.professor} onChange={(e) => setForm((f) => ({ ...f, professor: e.target.value }))} />
              <div>
                <label htmlFor="class-details" className="t-caption text-ink-3 mb-1 block">Details  -  topics, textbook, anything helpful</label>
                <textarea
                  id="class-details"
                  rows={3}
                  placeholder="e.g. Covers Mendelian genetics, gene expression, DNA replication. Textbook: Molecular Biology of the Gene (Watson). Exams are multiple choice + short answer."
                  value={form.details}
                  onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                  className="w-full rounded-field border border-glass-border bg-glass-fill px-3 py-2 t-body-sm text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <Button size="md" loading={saving} onClick={save}>Save class</Button>
                <Button size="md" variant="ghost" onClick={() => { setAdding(false); setForm({ name: '', professor: '', details: '' }) }}>Cancel</Button>
              </div>
            </div>
          ) : (
            <Button variant="glass" onClick={() => setAdding(true)} className="mt-1">
              <Plus className="size-4" aria-hidden /> Add a class
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

type TopupSettings = { enabled: boolean; pack: PackId; threshold: number; hasPaymentMethod: boolean }

function AutoTopupCard() {
  const [settings, setSettings] = useState<TopupSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let alive = true
    void fetch('/api/auto-topup')
      .then((r) => r.json())
      .then((d: TopupSettings) => alive && setSettings(d))
      .catch(() => {})
    return () => { alive = false }
  }, [])

  const save = async (patch: Partial<TopupSettings>) => {
    if (!settings) return
    const next = { ...settings, ...patch }
    setSettings(next)
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      const res = await fetch('/api/auto-topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next.enabled, pack: next.pack, threshold: next.threshold }),
      })
      if (!res.ok) throw new Error('Failed to save')
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      setError('Could not save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!settings) return <Skeleton className="h-40 rounded-panel" />

  return (
    <section aria-labelledby="topup-title" className="glass-panel p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="glass-chip grid size-12 place-items-center rounded-full">
          <Zap className="size-5 text-accent" aria-hidden />
        </span>
        <div>
          <h2 id="topup-title" className="t-h3">Auto Top-up</h2>
          <p className="t-body-sm text-ink-2">Never run out mid-exam. We charge your card when credits are low.</p>
        </div>
      </div>

      {!settings.hasPaymentMethod ? (
        <p className="t-body-sm mt-4 text-ink-3">
          Subscribe to a plan first. Auto top-up uses your saved payment method.
        </p>
      ) : (
        <div className="mt-5 grid gap-4">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => save({ enabled: e.target.checked })}
              disabled={saving}
              className="size-5 accent-[var(--accent)]"
            />
            <span className="t-label text-ink">{settings.enabled ? 'Enabled' : 'Disabled'}</span>
            {saved ? <span className="t-caption text-success">Saved</span> : null}
          </label>

          {settings.enabled ? (
            <>
              <div>
                <p className="t-caption text-ink-3 mb-1">Top-up pack</p>
                <div className="flex flex-wrap gap-2">
                  {packs.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => save({ pack: p.id })}
                      disabled={saving}
                      className={cn(
                        'press rounded-field border px-3 py-1.5 t-body-sm transition-colors',
                        settings.pack === p.id
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-glass-border bg-glass-fill text-ink-2 hover:border-accent/50'
                      )}
                    >
                      {p.name} ({p.credits} credits, {money(p.price)})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="t-caption text-ink-3 mb-1">Charge when credits fall below</p>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={5}
                    max={50}
                    step={5}
                    value={settings.threshold}
                    onChange={(e) => setSettings((s) => s ? { ...s, threshold: Number(e.target.value) } : s)}
                    onMouseUp={() => save({ threshold: settings.threshold })}
                    onTouchEnd={() => save({ threshold: settings.threshold })}
                    disabled={saving}
                    className="flex-1 accent-[var(--accent)]"
                  />
                  <span className="t-label tabular w-12 text-right text-ink">{settings.threshold}</span>
                </div>
              </div>
            </>
          ) : null}

          {error ? <p role="alert" className="t-caption text-danger">{error}</p> : null}
        </div>
      )}
    </section>
  )
}

/** License key, plan, live countdown and devices. Every state is built. */
export function AccountPanel() {
  const router = useRouter()
  const params = useSearchParams()
  const { status, user, signOut } = useAuth()
  const [state, setState] = useState<LicenseState>({ kind: 'loading' })
  const [expired, setExpired] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const planParam = params.get('plan')
  const orderPlan = plans.find((p) => p.id === planParam)?.id ?? null
  const orderMode: PurchaseMode = params.get('mode') === 'once' ? 'once' : 'subscription'

  useEffect(() => {
    if (status !== 'signedIn') return
    let alive = true
    void getLicense().then((license) => {
      if (!alive) return
      setState(license ? { kind: 'ready', license } : { kind: 'none' })
      setExpired(license ? Date.parse(license.expiresAt) <= Date.now() : false)
    })
    return () => {
      alive = false
    }
  }, [status])

  const received = useCallback(
    (license: License, message: string) => {
      setState({ kind: 'ready', license })
      setExpired(Date.parse(license.expiresAt) <= Date.now())
      setNotice(message)
      if (orderPlan) router.replace('/account')
    },
    [orderPlan, router],
  )

  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(id)
  }, [notice])

  if (status === 'loading') return <AccountSkeleton />

  if (status === 'signedOut') {
    return (
      <div className="glass-panel mx-auto max-w-[30rem] p-6 md:p-8">
        <h2 className="t-h3 text-center">Log in or sign up</h2>
        <p className="t-body-sm mx-auto mt-2 max-w-[34ch] text-center text-ink-2">
          Use your phone number. We text you a 6 digit code.
        </p>
        <AuthCard onDone={() => undefined} />
      </div>
    )
  }

  return (
    <div className="grid gap-5 md:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="t-body-sm text-ink-2">
          Signed in as <span className="t-label text-ink">{user?.phone ? maskPhone(user.phone) : (user?.email ?? 'you')}</span>
        </p>
        <Button
          variant="ghost"
          pop={false}
          onClick={async () => {
            clearLicense()
            await signOut()
            router.replace('/account')
          }}
        >
          <LogOut className="size-4" aria-hidden /> Sign out
        </Button>
      </div>

      {notice ? <StateView state="success" title={notice} className="glass-card py-6" /> : null}

      {state.kind === 'loading' ? (
        <AccountSkeleton />
      ) : state.kind === 'none' ? (
        <>
          {orderPlan ? <OrderCard planId={orderPlan} mode={orderMode} onPaid={(l) => received(l, 'Paid. Your key is active.')} /> : null}
          <ActivateCard onActivated={(l) => received(l, 'Key activated. You are ready.')} />
          <section aria-labelledby="empty-devices" className="glass-panel">
            <h2 id="empty-devices" className="sr-only">
              Your Macs
            </h2>
            <StateView
              state="empty"
              title="No Macs yet"
              description="Activate a key, then install the app. Your Macs show up here."
            />
          </section>
        </>
      ) : (
        <>
          <PlanCard
            license={state.license}
            expired={expired}
            onSwitchKey={() => {
              clearLicense()
              setState({ kind: 'none' })
              setExpired(false)
            }}
          />
          {expired ? null : <Countdown end={state.license.expiresAt} onExpire={() => setExpired(true)} />}
          <DownloadCta />
          <SetupGuide />
          <ClassContextCard />
          <DevicesCard />
          <ProfileCard phone={user?.phone} email={user?.email} />
          <AutoTopupCard />
        </>
      )}
    </div>
  )
}
