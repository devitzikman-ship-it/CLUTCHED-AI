# Clutched AI marketing site

Next.js 15 (App Router), TypeScript strict, Tailwind v4, Framer Motion, Radix primitives restyled as glass.

## Run it

```bash
pnpm install
pnpm dev          # regenerates tokens, then next dev
pnpm build        # tokens, design check, next build
pnpm start
```

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm tokens` | `design/tokens.json` to `src/styles/tokens.css` and `design/DesignTokens.swift` |
| `pnpm check:design` | Design system gate. Also writes `design/COMPONENTS.md` |
| `pnpm clouds` | Re-bakes the cloud images in `public/clouds` |
| `pnpm shots` | Retakes `design/reference/*.png` (needs Chrome and a running server) |
| `pnpm lighthouse` | Mobile Lighthouse on every route |
| `pnpm typecheck`, `pnpm lint` | What they say |

## Environment

All optional. The site runs without any of them.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Switches `src/lib/auth.ts` from the mock to Supabase phone OTP and email links |
| `DMG_URL` | Where `/api/download` redirects. Without it the download page shows its error state |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and robots |

## Where things live

- `design/` the design system. Start with `design/README.md`.
- `src/components/ui/` primitives: Button, Chip, Badge, Field, Select, Switch, Dialog, Accordion, Skeleton, StateView, Glass.
- `src/components/site/` page sections and chrome.
- `src/lib/auth.ts` auth boundary. `src/lib/license.ts` license and device boundary. Both are mocks with the real contract.
- `src/lib/plans.ts`, `faq.ts`, `changelog.ts` content.
- `DECISIONS.md` every call made without asking.

## Mock mode

With no Supabase keys, sign in accepts any six digit code. `000000` fails. A phone ending in `0000` errors on send.
On the Account page, **Use the demo key** fills `MNTH-DEMO-0000-0001`. Prefixes `EXPD`, `USED` and `FAIL` trigger the expired, in use and network error states.
