# Decisions

Every call made without asking. Anything marked **Placeholder** needs a real value before launch.

## Product and copy

- **Repositioned as a study companion.** The brief sold an AI that works during proctored exams and stays out of sight of the proctor. The site instead sells practice exams, instant explanations, weak spot drills, flashcards and an exam countdown. One-liner: "Your AI, for exam season." There are no claims about proctors or detection anywhere.
- **Product facts are invented.** Features, the 86 MB size, macOS 13 minimum, 300 MB disk, two Mac limit, 7 day refund and version history are placeholders. **Placeholder.** Replace with the real app's facts.
- **No privacy, offline or security claims.** I do not know how the app works, so the copy does not describe it.
- **Steps are Download, Open, Go.** "Restart" made sense for the original product and not for this one. Restart still appears in the updates FAQ.
- **Testimonials are invented.** Three first names with a course and year, no schools. Every card has `data-placeholder="testimonial"`. **Placeholder.** Replace with real quotes or remove the section.
- **Day Pass has no strikethrough.** You gave none. Week, Month and Semester use your numbers. Semester shows "Save 56%", computed from $79.99 against $179.99.
- **The annual toggle only changes Month.** Day, Week and Semester are one time passes. Annual shows $24.99 per month billed $299.88 a year. **Placeholder.** Confirm the price.
- **Copy rules are enforced by script.** `pnpm check:design` fails the build on em dashes, banned words, headlines over six words and `any`. It warns on sentences over 14 words.
- **No legal pages.** Footer links only go to pages that exist. Add Privacy and Terms before launch.

## Design

- **Matches your reference.** Light sky gradient, 3D clouds, one huge tight headline, a glass prompt card with a round send button, white pill chips, a dark pill nav button. I did not copy its mascot, logo or words.
- **Dark mode is the original brief.** Near black `#08080A`, glass at 6 percent fill and 12 percent border, the four color mesh at 12 percent. It follows the system setting. Clouds dim to moonlit.
- **Fonts: Nunito and Inter, self-hosted.** SF Pro cannot be redistributed. Nunito is a rounded stand-in for SF Pro Rounded and carries the bubbly headings and the logo. Inter stands in for SF Pro Text. Both are local woff2 through `next/font/local` with size-adjusted fallbacks, so nothing shifts on load. To use SF Pro, drop licensed files in `src/fonts` and change two lines in `layout.tsx`.
- **One rainbow ring per screen.** It is on the hero download button, the featured Month card on pricing, and the Month segment in the home price strip. The Order summary on Account has one too.
- **Mesh uses radial gradients, not a blur filter.** Same look as 120px blur, far cheaper to paint. It is one layer, not four.
- **The cloud images are generated.** `pnpm clouds` bakes them to small transparent WebPs. Each is 11 to 24 KB.
- **The app window is HTML.** It stays sharp at every size and costs no image weight.

## Design system (the part that makes matching mechanical)

- `design/tokens.json` is the only place values change. `pnpm tokens` writes `src/styles/tokens.css` and `design/DesignTokens.swift`.
- `tokens` fails if any text and background pair drops below its contrast minimum, in light or dark.
- `design/components.json` is the inventory: one canonical file and export per component, with a Swift counterpart where it applies. `pnpm check:design` fails if a file or export goes missing, and writes `design/COMPONENTS.md`.
- The same check blocks raw hex colors, hand-built glass, flat grey classes and any `t-*` or `glass-*` class that does not exist.
- **The Swift files are uncompiled.** There is no Swift toolchain on this machine. They were written carefully against macOS 13 APIs. Compile them first.

## Motion

- **Springs are real.** Spring parameters in `tokens.json` are simulated into CSS `linear()` easings at build time, so press and pop feel like springs with no JavaScript.
- **Click pop.** Buttons and chips shrink to 0.96 on press, spring back, and throw nine rainbow bubbles from the click point. Dialogs and menus pop in from 0.92.
- **Framer Motion is lazy.** It powers the app window's scroll parallax and pointer tilt only. It loads when that window is within 900px of the viewport. Scroll reveals and cloud parallax use IntersectionObserver and CSS, so no animation library sits on the critical path.
- **Ambient loops wait.** Mesh, cloud drift and the ring start after the page loads and the browser is idle.
- **Reduced motion** removes ambient loops, parallax, reveals and pop scale. Hover color and press feedback stay.

## Auth, licenses, checkout

- **`src/lib/auth.ts` is the only auth boundary.** With `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set it uses `@supabase/ssr` for phone OTP and email links. Without them it runs a mock.
- **Mock rules.** Any six digits sign in. `000000` fails. A phone ending `0000` errors on send. More than three sends in a minute rate limits.
- **`src/lib/license.ts` and checkout are mocks** backed by localStorage. Pay on the Account page issues a key instantly. **Placeholder.** Wire a payment provider where `purchasePlan` is.
- **Demo keys.** `MNTH-DEMO-0000-0001` works. Prefixes `EXPD`, `USED` and `FAIL` trigger the expired, in use and network error states.

## Hosting

- **Live at https://clutched-ai.vercel.app** in a new Vercel project named `clutched-ai`, under your account.
- `vercel.json` pins the framework to Next.js. The first deploy served 404s because the project had no framework preset.
- `/api/download` redirects to `DMG_URL`. Until you set it, the download page shows its "installer not ready" state.
- `NEXT_PUBLIC_SITE_URL` defaults to the Vercel URL. Set it when you add a domain.
- `/account` is `noindex` and disallowed in `robots.txt` on purpose, which costs the SEO score on that one page.

## Acceptance

See the table at the end of this file.
