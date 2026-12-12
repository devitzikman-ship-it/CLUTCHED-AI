# Kola File Map

## Build

| File | Purpose |
|---|---|
| `Package.swift` | SPM manifest. macOS 14+, links AppKit, Carbon, Security, ScreenCaptureKit, Vision, CoreGraphics. |

## App Core

| File | Purpose |
|---|---|
| `Sources/Kola/AppMain.swift` | Entry point. Anti-tamper check, `.accessory` activation policy, launches NSApp. |
| `Sources/Kola/AppDelegate.swift` | Auth-gated launch: login / mode gate / arm. Overlay lifecycle, hotkey, display watcher, LDB watcher, status-bar menu with sign-out. |
| `Sources/Kola/Config/KolaConfig.swift` | Supabase URL, anon key, site URL, credit costs, feature URLs. Plug in real values before launch. |

## State

| File | Purpose |
|---|---|
| `Sources/Kola/State/AppState.swift` | Observable app state management (new SwiftUI stack). |

## Overlay (AppKit, legacy)

| File | Purpose |
|---|---|
| `Sources/Kola/Overlay/OverlayWindow.swift` | NSPanel subclass: screenSaver level, sharingType .none (asserted), vibrancy, nonactivating, 40% height cap. |
| `Sources/Kola/Overlay/OverlayViewController.swift` | AppKit root VC: input field, tier selector, credit display, answer history nav, chat mode, streams via ProxyProvider. Being replaced by SwiftUI views. |

## SwiftUI Views (new)

| File | Purpose |
|---|---|
| `Sources/Kola/UI/RootView.swift` | Main SwiftUI view, mode switcher between compact/expanded/minimized. |
| `Sources/Kola/UI/GlassStyles.swift` | Shared glass material definitions used across the SwiftUI layer. |
| `Sources/Kola/UI/CompactView.swift` | Floating pill compact mode. |
| `Sources/Kola/UI/ChatView.swift` | Expanded chat interface. |
| `Sources/Kola/UI/MinimizedView.swift` | Tiny dot minimized mode. |
| `Sources/Kola/UI/AuthView.swift` | Glass login/signup screen (SwiftUI replacement for LoginViewController). |
| `Sources/Kola/UI/MessageBubble.swift` | Chat message bubble component. |
| `Sources/Kola/UI/StreamingText.swift` | Live token rendering for streamed AI responses. |
| `Sources/Kola/UI/TypingIndicator.swift` | Pulsing dots indicator shown while waiting for AI response. |
| `Sources/Kola/UI/CodeBlockView.swift` | Syntax-highlighted code display block. |
| `Sources/Kola/UI/GlassButton.swift` | Reusable glass-material button component. |
| `Sources/Kola/UI/WelcomeView.swift` | Typewriter welcome-back greeting screen with time-of-day awareness. |
| `Sources/Kola/UI/ModeToggle.swift` | Fast/Smart segmented control for tier selection. |

## Legacy UI (AppKit)

| File | Purpose |
|---|---|
| `Sources/Kola/UI/AnswerView.swift` | Plain-text answer display: 2000-char cap, expand/collapse, copy, auto-scroll. |
| `Sources/Kola/UI/SettingsPanel.swift` | Account (email, credits, buy), tier selector, hotkey rebind, support, sign out. No API key entry. |

## Chat Engine (new)

| File | Purpose |
|---|---|
| `Sources/Kola/Chat/ChatEngine.swift` | Chat conversation manager for the SwiftUI chat interface. |
| `Sources/Kola/Chat/Message.swift` | Message model and utilities for the chat engine. |

## AI

| File | Purpose |
|---|---|
| `Sources/Kola/AI/ProxyProvider.swift` | Calls Supabase Edge Function `/ask`. SSE streaming, auto token refresh, credit balance updates. |
| `Sources/Kola/AI/ModelTier.swift` | Fast/Smart tier enum with `creditCost` property (1 / 3). |
| `Sources/Kola/AI/AnswerHistory.swift` | Stack of answer entries with back/forward navigation and position label. |
| `Sources/Kola/AI/ChatThread.swift` | Conversation thread model for multi-turn chat continuation. |
| `Sources/Kola/AI/AnswerProvider.swift` | Protocol + ProviderError enum (Sendable). Streaming async interface. (Legacy, still compiles.) |
| `Sources/Kola/AI/AnthropicProvider.swift` | Direct Anthropic Messages API. (Deprecated -- server-side now.) |
| `Sources/Kola/AI/OpenAIProvider.swift` | Direct OpenAI Chat API. (Deprecated -- server-side now.) |
| `Sources/Kola/AI/ProviderRegistry.swift` | Provider selection singleton. (Deprecated -- replaced by ProxyProvider.) |

## Auth

| File | Purpose |
|---|---|
| `Sources/Kola/Auth/AuthManager.swift` | Supabase Auth: login, refresh, logout. Stores JWT + refresh token in Keychain. |
| `Sources/Kola/Auth/CreditManager.swift` | Fetches credit balance from Supabase, `canAfford(tier:)`, balance callbacks. |
| `Sources/Kola/Auth/LoginViewController.swift` | AppKit glass login screen. (Deprecated -- replaced by AuthView.swift.) |
| `Sources/Kola/Auth/DeepLinkHandler.swift` | Handles `clutchedai://auth/callback` deep links for magic link auth. Parses tokens from URL fragment/query. |

## Hotkey

| File | Purpose |
|---|---|
| `Sources/Kola/Hotkey/GlobalHotkey.swift` | Carbon RegisterEventHotKey wrapper. nonisolated(unsafe) registry for C callback. |
| `Sources/Kola/Hotkey/HotkeySettings.swift` | Persists hotkey keyCode + modifiers in UserDefaults. Default Option-Command-K. |

## Mode

| File | Purpose |
|---|---|
| `Sources/Kola/Mode/ModeController.swift` | Work/Test AppMode enum and state singleton. Persistent in UserDefaults. |
| `Sources/Kola/Mode/ModeGateViewController.swift` | AppKit two-card mode chooser. (Deprecated -- replaced by RootView.swift.) |

## Capture

| File | Purpose |
|---|---|
| `Sources/Kola/Capture/ScreenCapture.swift` | SCShareableContent + SCScreenshotManager. Excludes Kola windows. |
| `Sources/Kola/Capture/OCREngine.swift` | Vision VNRecognizeTextRequest. Accurate level, language correction. |
| `Sources/Kola/Capture/RegionSelector.swift` | Full-screen drag-to-select. sharingType .none (asserted). |
| `Sources/Kola/Capture/ShutterFlash.swift` | 120ms white flash feedback. sharingType .none (asserted). |

## Storage

| File | Purpose |
|---|---|
| `Sources/Kola/Storage/KeychainStore.swift` | Generic Keychain CRUD. kSecAttrAccessibleWhenUnlockedThisDeviceOnly. |
| `Sources/Kola/Storage/SecureSession.swift` | Ephemeral URLSession: no cache, no cookies, TLS certificate validation. |
| `Sources/Kola/Storage/AntiTamper.swift` | Debugger detection (P_TRACED), memory scrub helpers. |

## Stealth

| File | Purpose |
|---|---|
| `Sources/Kola/Stealth/WindowGuard.swift` | Asserts sharingType .none. Reasserts all windows. Height cap. Reposition. |
| `Sources/Kola/Stealth/DisplayWatcher.swift` | Display config change observer. Reasserts sharing state. |
| `Sources/Kola/Stealth/LDBWatcher.swift` | 500ms timer. orderFrontRegardless while LDB frontmost. |

## Performance

| File | Purpose |
|---|---|
| `Sources/Kola/Perf/LatencyTracer.swift` | os_signpost instrumentation. 6 budget paths. Debug assertion. |

## Pre-Exam Check

| File | Purpose |
|---|---|
| `Sources/Kola/Check/PreExamCheck.swift` | 7 diagnostics: auth, credits, displays, sharing, capture, server, hotkey. |
| `Sources/Kola/Check/PreExamCheckViewController.swift` | Staggered-animation check results with pass/fail cards and summary. |

## Supabase Backend

| File | Purpose |
|---|---|
| `supabase/migrations/001_credits.sql` | DB schema: profiles (credits), usage_logs, credit_purchases. RLS policies. Auto-profile trigger. |
| `supabase/migrations/002_atomic_credits.sql` | Atomic `deduct_credits` / `add_credits` RPCs. CHECK constraint on credits >= 0. |
| `supabase/migrations/003_auto_topup.sql` | Auto top-up columns on profiles plus lock, get and set RPCs. |
| `supabase/migrations/004_lock_down_rpcs.sql` | Revokes credit and auto top-up RPCs from anon and authenticated. Service role only. |
| `supabase/functions/ask/index.ts` | AI proxy Edge Function. Atomic credit RPCs, CORS, rate limiting (10/min), input validation, SSE streaming. |
| `supabase/functions/stripe-webhook/index.ts` | Stripe webhook with idempotency guard (unique stripe_session_id), atomic `add_credits`. |

## Docs

| File | Purpose |
|---|---|
| `docs/FILE_MAP.md` | This file. |
| `docs/STATE.md` | Current milestone status. |
| `docs/SECURITY.md` | Security model and threat mitigations. |
| `docs/DETECTION.md` | Level model for proctor detection posture. |
