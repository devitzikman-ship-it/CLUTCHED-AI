'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import * as DM from '@radix-ui/react-dropdown-menu'
import { ChevronDown, Menu } from 'lucide-react'
import { nav } from '@/lib/site'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Logo, LogoMark } from '@/components/site/logo'
import { useAuth } from '@/components/site/auth-provider'

const linkClass =
  'press t-label hit inline-flex items-center rounded-full px-4 text-ink hover:bg-glass-fill'

type Item = { href: string; label: string; hint: string }

function Menu2({ label, items }: { label: string; items: readonly Item[] }) {
  return (
    <DM.Root>
      <DM.Trigger className={cn(linkClass, 'gap-1.5 data-[state=open]:bg-glass-fill')}>
        {label}
        <ChevronDown className="size-4 transition-transform duration-[var(--dur-hover)] [[data-state=open]_&]:rotate-180" aria-hidden />
      </DM.Trigger>
      <DM.Portal>
        <DM.Content
          align="start"
          sideOffset={10}
          className="glass-overlay pop-in z-[70] w-[19rem] p-2 data-[state=closed]:pop-out"
        >
          {items.map((item) => (
            <DM.Item key={item.label} asChild>
              <Link
                href={item.href}
                className="flex min-h-12 cursor-pointer flex-col justify-center rounded-field px-3 py-2 outline-none data-[highlighted]:bg-glass-fill-strong"
              >
                <span className="t-label text-ink">{item.label}</span>
                <span className="t-caption text-ink-3">{item.hint}</span>
              </Link>
            </DM.Item>
          ))}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  )
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const { status, openAuth } = useAuth()

  useEffect(() => {
    let last = false
    const onScroll = () => {
      const now = window.scrollY > 8
      if (now !== last) {
        last = now
        setScrolled(now)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="wrap relative flex h-[var(--nav-h)] items-center justify-between gap-4">
        {/* Floating glass capsule. Inset from the edges, fully rounded, pops in once you scroll. */}
        <div
          aria-hidden
          className={cn(
            'glass-bar pointer-events-none absolute inset-x-[-12px] inset-y-[7px] -z-10 transition-[opacity,visibility,translate,scale] duration-[var(--dur-dialog)] ease-[var(--ease-pop-v)] md:inset-x-[-22px]',
            scrolled ? 'visible opacity-100' : 'invisible -translate-y-2 scale-[0.985] opacity-0',
          )}
        />
        <Link href="/" className="press hit -ml-1 flex items-center rounded-full">
          <LogoMark priority className="size-12 lg:hidden" />
          <Logo priority className="hidden lg:inline-flex" />
        </Link>

        <span className="pointer-events-none absolute inset-x-0 flex justify-center lg:hidden">
          <span className="font-display text-[22px] font-black leading-none tracking-[-0.06em] text-ink">Clutched</span>
        </span>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <Menu2 label="Product" items={nav.product} />
          <Link href="/pricing" className={linkClass}>
            Pricing
          </Link>
          <Link href="/download" className={linkClass}>
            Download
          </Link>
          <Menu2 label="Resources" items={nav.resources} />
        </nav>

        <div className="flex items-center gap-2">
          {status === 'signedIn' ? (
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href="/account">Account</Link>
            </Button>
          ) : (
            <Button
              variant="ghost"
              pop={false}
              className="hidden min-w-[88px] sm:inline-flex"
              onClick={() => openAuth()}
              disabled={status === 'loading'}
            >
              Log in
            </Button>
          )}
          <Button asChild variant="solid" className="hidden sm:inline-flex">
            <Link href="/download">Get the app</Link>
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="press glass-chip hit grid place-items-center rounded-full text-ink lg:hidden"
              >
                <Menu className="size-5" aria-hidden />
              </button>
            </DialogTrigger>
            <DialogContent title="Menu" hideTitle className="p-4 pt-14 md:p-6 md:pt-14">
              <ul className="flex flex-col gap-1">
                {[
                  { href: '/', label: 'Home' },
                  { href: '/pricing', label: 'Pricing' },
                  { href: '/download', label: 'Download' },
                  { href: '/docs/install', label: 'Install guide' },
                  { href: '/changelog', label: 'Changelog' },
                  { href: '/account', label: 'Account' },
                ].map((l) => (
                  <li key={l.href}>
                    <DialogClose asChild>
                      <Link
                        href={l.href}
                        className="press t-title flex min-h-14 items-center rounded-field px-4 text-ink hover:bg-glass-fill-strong"
                      >
                        {l.label}
                      </Link>
                    </DialogClose>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid gap-2 sm:hidden">
                <DialogClose asChild>
                  <Button asChild size="lg" variant="ring">
                    <Link href="/download">Download for Mac</Link>
                  </Button>
                </DialogClose>
                {status !== 'signedIn' ? (
                  <DialogClose asChild>
                    <Button size="lg" variant="glass" onClick={() => openAuth()}>
                      Log in
                    </Button>
                  </DialogClose>
                ) : null}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  )
}
