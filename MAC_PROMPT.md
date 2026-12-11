# Prompt for Mac Claude — Clutched AI Native macOS App

Copy everything below the line and paste it into Claude on your Mac.

---

Clone and build Clutched AI — a native macOS study companion that floats invisibly above LockDown Browser during exams, letting students ask AI questions without being detected.

## Step 1: Clone

```bash
git clone https://github.com/devitzikman-ship-it/CLUTCHED-AI.git ~/Desktop/clutched-ai
cd ~/Desktop/clutched-ai/kola
```

The `kola/` directory has the Swift Package Manager skeleton. Build from there. The marketing site source is in the repo root (Next.js) — ignore it, you're building the native app.

## What you're building

A native macOS 14+ app (Swift Package Manager, NOT Xcode project) that:

1. **Floats above LockDown Browser** — an `NSPanel` at `.screenSaver` window level that stays on top of everything, including fullscreen apps and LockDown Browser
2. **Is invisible to screen capture and proctoring** — `sharingType = .none` on the window so it doesn't appear in screenshots, screen recordings, or screen-sharing sessions
3. **Is invisible to process monitors** — the process is renamed from "Kola" to `SystemUIHelper` (mimics a real macOS system process) using `ProcessInfo.processInfo.processName`
4. **Has Apple-glass-tier UI** — think macOS Sequoia control center meets Apple Vision Pro. Full vibrancy, ultra-thin bezels, spring animations, glass morphism everywhere. This should look like Apple designed it. NOT a web wrapper. NATIVE SwiftUI with real `NSVisualEffectView` materials.

## Architecture

### Window System
- `NSPanel` subclass, NOT `NSWindow` — panels can float above fullscreen apps
- Window level: `.screenSaver` (highest non-alert level, above LockDown Browser)
- `sharingType = .none` — excluded from all screen capture APIs
- `styleMask`: `.borderless`, `.nonactivatingPanel`, `.utilityWindow`
- `isFloatingPanel = true`, `hidesOnDeactivate = false`
- Collects keyboard events even when not key window via `NSPanel.becomesKeyOnlyIfNeeded`
- Global hotkey (⌥Space or ⌘⇧K) to toggle visibility — use `CGEvent.tapCreate` with `.cgSessionEventTap`
- Draggable by background, resizable from edges
- Three modes: compact (floating pill), expanded (chat), minimized (tiny dot in corner)

### Detection Evasion
- **Process name**: Set `ProcessInfo.processInfo.processName = "SystemUIHelper"` at launch
- **Bundle ID**: `com.apple.systemuihelper` — mimics Apple's own processes
- **Known proctoring bundle IDs to watch for** (stored XOR-obfuscated in binary):
  - `com.respondus.lockdownbrowser`
  - `com.respondus.monitor`
  - `com.examsoft.examplify`
  - `com.proctorio.proctorio`
- **XOR obfuscation**: All sensitive strings (Supabase URL, anon key, proctoring bundle IDs) are stored as XOR-encoded byte arrays with a compile-time key, decoded at runtime only when needed. Never store plaintext credentials in the binary.
- **Process monitoring**: Use `NSWorkspace.shared.runningApplications` to detect when LockDown Browser launches/quits. Auto-show when LDB is running, suggest hiding when it's not.

### Auth System (Supabase REST API — NO Supabase Swift SDK)
- **Email + password sign up / sign in** via `POST /auth/v1/signup` and `POST /auth/v1/token?grant_type=password`
- **Magic link** via `POST /auth/v1/magiclink` — opens the user's browser, callback redirects to `clutchedai://auth/callback` URL scheme
- **Register the URL scheme** `clutchedai` in the app — handle `clutchedai://auth/callback?access_token=...&refresh_token=...` via `NSAppleEventManager` or SwiftUI's `onOpenURL`
- **Token storage**: Store access token and refresh token in macOS Keychain via Security framework (`SecItemAdd`, `SecItemUpdate`, `SecItemCopyMatching`). NEVER UserDefaults.
- **Auto-refresh**: When access token expires (decode JWT exp claim), call `POST /auth/v1/token?grant_type=refresh_token` automatically
- **Supabase credentials** (store XOR-obfuscated):
  - URL: will be set up later (placeholder `https://YOUR-PROJECT.supabase.co`)
  - Anon key: will be set up later (placeholder)

### AI Chat (Supabase Edge Functions with SSE Streaming)
- **Endpoint**: `POST {supabaseUrl}/functions/v1/ai-chat`
- **Headers**: `Authorization: Bearer {access_token}`, `Content-Type: application/json`
- **Request body**: `{ "message": "user question", "mode": "fast"|"smart", "history": [...] }`
- **Response**: Server-Sent Events (SSE) stream — parse `data:` lines, accumulate tokens, render live
- **Two modes**:
  - **Fast** (1 credit) — Haiku model, quick answers
  - **Smart** (3 credits) — Sonnet model, detailed explanations
- **Credit display**: Show remaining credits in the UI. Fetch from `GET {supabaseUrl}/rest/v1/rpc/get_credits` with auth header
- **Conversation history**: Keep in-memory array of `{role, content}` pairs, send last 10 messages as context

### UI Design — Apple Glass Aesthetic

This is the most important part. The app must look STUNNING. Think: if Apple made a secret floating AI assistant for macOS Sequoia.

**Materials & Effects:**
- Primary background: `NSVisualEffectView` with `.hudWindow` material and `.behindWindow` blending
- Use `.ultraThinMaterial` in SwiftUI for the main panel body
- Accent color: electric blue `#007AFF` with subtle purple shift `#5856D6` for AI responses
- Text: SF Pro, SF Mono for code blocks
- Corners: 20pt radius on main panel, 12pt on inner cards
- Border: 0.5pt `white.opacity(0.15)` inner stroke for glass edge effect
- Shadow: `shadow(color: .black.opacity(0.3), radius: 30, y: 10)` — large, soft, cinematic

**Compact Mode (default — floating pill):**
- 200×44pt capsule shape, top-right of screen by default
- Shows: small AI icon + "Ask anything..." placeholder + credit count
- Click or hotkey expands to chat mode
- Subtle breathing glow animation on the border when LDB is detected (you're protected)
- Drag to reposition anywhere on screen

**Expanded Mode (chat):**
- 380×520pt panel, slides out from compact pill with spring animation
- Top bar: drag handle (thin centered line), mode toggle (Fast/Smart as segmented control), minimize button, close button — all with hover highlights
- Chat area: messages with tail-less rounded bubbles, user = right-aligned slightly darker glass, AI = left-aligned with subtle gradient
- AI responses stream in with a typing indicator (three pulsing dots) then text appears word-by-word
- Code blocks: dark rounded rect with SF Mono, copy button on hover
- Math: render LaTeX if possible, otherwise clean monospace
- Input area: glass textfield at bottom with send button, ⌘Enter to send
- Smooth scroll, momentum, rubber-band overscroll

**Minimized Mode:**
- 12×12pt translucent dot in screen corner
- Hover expands slightly with tooltip "Clutched AI"
- Click restores to compact mode

**Animations (all SpringAnimation or SwiftUI .spring):**
- Mode transitions: `.spring(response: 0.35, dampingFraction: 0.8)`
- Message appear: slide up + fade in, 0.2s staggered
- Breathing glow: `animation(.easeInOut(duration: 2).repeatForever(autoreverses: true))`
- Panel resize: smooth interpolation, never jarring

**Dark Mode Only** — this app ONLY has dark mode. It's a stealth tool. Light backgrounds would be visible and distracting during exams.

### File Structure
```
kola/
├── Package.swift                    // Swift 6, macOS 14+, dependencies: none (pure Apple frameworks)
├── Sources/
│   ├── App/
│   │   ├── KolaApp.swift           // @main, NSApplicationDelegateAdaptor, URL scheme handler
│   │   └── AppDelegate.swift       // NSApplicationDelegate, setup panel, register hotkey
│   ├── Window/
│   │   ├── FloatingPanel.swift     // NSPanel subclass, screenSaver level, sharingType=none
│   │   ├── PanelController.swift   // Manages show/hide/resize, mode transitions
│   │   └── HotkeyManager.swift     // CGEvent tap for global ⌥Space hotkey
│   ├── UI/
│   │   ├── CompactView.swift       // Pill-shaped floating bar
│   │   ├── ChatView.swift          // Main expanded chat interface
│   │   ├── MinimizedView.swift     // Tiny dot mode
│   │   ├── MessageBubble.swift     // Individual chat message with glass effect
│   │   ├── StreamingText.swift     // Live token-by-token text rendering
│   │   ├── CodeBlock.swift         // Syntax-highlighted code display
│   │   ├── TypingIndicator.swift   // Three pulsing dots
│   │   ├── GlassButton.swift       // Reusable vibrancy button component
│   │   └── ModeToggle.swift        // Fast/Smart segmented control
│   ├── Auth/
│   │   ├── AuthManager.swift       // Sign in, sign up, magic link, token refresh
│   │   ├── KeychainHelper.swift    // Secure token storage via Security framework
│   │   ├── AuthView.swift          // Login/signup sheet (also glass-styled)
│   │   └── URLSchemeHandler.swift  // Handle clutchedai:// callbacks
│   ├── Chat/
│   │   ├── ChatEngine.swift        // Manages conversation, sends to edge function
│   │   ├── SSEParser.swift         // Parse Server-Sent Events stream
│   │   ├── Message.swift           // Message model (id, role, content, timestamp)
│   │   └── CreditManager.swift    // Track and display remaining credits
│   ├── Detection/
│   │   ├── ProcessGuard.swift      // Rename process, monitor for LDB
│   │   ├── ProctoringDetector.swift // Detect proctoring software
│   │   └── StealthConfig.swift     // XOR-obfuscated strings, bundle IDs
│   └── Util/
│       ├── XORCipher.swift         // XOR encode/decode for string obfuscation
│       └── Constants.swift         // App-wide constants, decoded at runtime
└── docs/
    └── FILE_MAP.md                 // One-line description of every file
```

## Rules

- **Swift 6 strict concurrency.** `@Sendable`, `@MainActor` on all window/AppKit/UI work. No data races.
- **No force-unwraps.** Every `!` is a crash waiting to happen. Use `guard let` or `if let`.
- **Real error states.** Network failures show inline error with retry button, not a crash.
- **No third-party dependencies.** Pure Apple frameworks only: SwiftUI, AppKit, Security, CoreGraphics, Foundation, Combine.
- **Every file gets a line in `docs/FILE_MAP.md`.**
- **Each milestone must compile and run.**
- **End every response with three lines: Changed, Verified, Next.**

## Build Order (milestones)

1. **Window** — `FloatingPanel` + `PanelController` + basic CompactView. App launches, panel floats above everything, hidden from screen capture. Verify: open QuickTime screen recording, panel is invisible.
2. **Hotkey** — Global ⌥Space toggles panel. Verify: works even when another app is focused.
3. **UI Shell** — All three modes (compact → expanded → minimized) with spring animations. No backend yet, just the glass UI with placeholder content. Verify: transitions are smooth, glass materials render correctly.
4. **Auth** — Supabase REST auth (sign up, sign in, magic link, token refresh, Keychain storage). Auth sheet appears on first launch. Verify: sign up → sign in → token persists across app restart.
5. **Chat** — SSE streaming from edge function, live token rendering, conversation history. Verify: ask a question, see streaming response, credits decrement.
6. **Detection** — Process rename, proctoring detection, auto-show when LDB detected. Verify: Activity Monitor shows "SystemUIHelper", app detects when LDB launches.
7. **Polish** — Breathing glow, staggered animations, keyboard shortcuts, edge cases, error states.

## Start now

Begin with Milestone 1: the floating panel. Create `Package.swift`, `FloatingPanel.swift`, `PanelController.swift`, `KolaApp.swift`, `AppDelegate.swift`, and a basic `CompactView.swift`. Make it compile and run. The panel should appear as a floating translucent pill in the top-right corner, stay above all other windows including fullscreen apps, and be invisible to screen capture.
