# Kola State

## Milestones

| # | Name | Status |
|---|---|---|
| 6 | Overlay window | **Done** |
| 7 | Global hotkey | **Done** |
| 8 | AI streaming | **Done** |
| 9 | Stealth output | **Done** |
| 10 | Mode gate | **Done** |
| 11 | Capture & solve | **Done** |
| 12 | Answer navigation | **Done** |
| 13 | Provider/model control | **Done** (deprecated — server-side now) |
| 14 | Hardening | **Done** |
| 15 | Multi-proctor posture | **Done** |
| 16 | Latency budget | **Done** |
| 17 | Pre-exam check | **Done** |
| 18 | DETECTION.md | **Done** |
| — | Security hardening | **Done** |
| 19 | Credit-based billing | **Done** — Supabase schema, Edge Functions, Stripe webhook |
| 20 | Auth system | **Done** — AuthManager, LoginVC, Keychain token storage |
| 21 | Proxy AI provider | **Done** — ProxyProvider replaces direct API key calls |
| 22 | Settings rewrite | **Done** — Account/credits/buy/logout, removed API key entry |
| 23 | AppDelegate rewrite | **Done** — Auth-gated launch, login flow, sign-out menu |
| 24 | Pre-exam check rewrite | **Done** — Auth + credit checks replace API key check |
| 25 | Marketing site mobile | **Done** — Navbar split (mark left, text center), step 3 updated, stickers removed |
| 26 | Security audit | **Done** — Atomic credit RPCs, rate limiting, CORS, input validation, idempotent webhooks |
| 27 | Auth unification | **Done** — Magic link + signup in Swift app, DeepLinkHandler for clutchedai:// |
| 28 | Missing pages | **Done** — /terms, /privacy, /support, /credits, /reset-password |
| 29 | Pricing unification | **Done** — Credit packs replace time passes across all surfaces |
| 30 | Detection hardening | **Done** — Binary renamed SystemUIHelper, XOR-obfuscated credentials/bundle IDs, all logs #if DEBUG, ptrace deny-attach, periodic tamper checks, all identifiers scrubbed |
| — | Email (Resend) | **TODO** — Supabase SMTP config with custom domain |
| — | Support chat | **TODO** — Crisp or similar widget on marketing site |
| — | Account panel rewrite | **TODO** — Replace license key UI with credit balance + purchase history |
| — | AnswerView glass rewrite | **TODO** — Apple glass-quality answer display |

## Architecture (v2 — credit-based)

The native app authenticates via Supabase Auth (email + password, or magic link). AI requests route through a Supabase Edge Function (`/functions/v1/ask`) that holds our Anthropic API key server-side. Students buy credit packs via Stripe; credits are deducted atomically per question (Fast = 1, Smart = 3). The app never sees or stores an AI provider key.

**Token flow:** App → JWT (Bearer) → Edge Function → validates user → atomic `deduct_credits` RPC → calls Anthropic → SSE stream → app. On AI failure, `add_credits` refunds.

**Credit packs:**
- Starter: 50 credits — $9.99
- Exam Pack: 150 credits — $24.99 (featured)
- Semester: 500 credits — $59.99

**Credit margin:** Fast ~99.5% (Haiku cost ~$0.0005/q vs $0.20/credit), Smart ~98.3% (Sonnet ~$0.005/q vs $0.50/3-credit).

## Build

```
cd kola
swift build
swift run Kola
```

Requires macOS 14+ and Xcode command-line tools with Swift 6 toolchain.
