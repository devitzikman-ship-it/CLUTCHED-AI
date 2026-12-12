# Kola Security Model

## API keys

- Stored in macOS Keychain (`kSecClassGenericPassword`), never UserDefaults or files
- `kSecAttrAccessibleWhenUnlockedThisDeviceOnly` — not in backups, not on other devices
- Keys loaded on demand, never held in long-lived properties
- `NSSecureTextField` for entry — no pasteboard sniffing, no screen capture of the field
- Keys never appear in logs (NSLog, os_log, print)

## Network

- Ephemeral `URLSession` — no disk cache, no cookies, no persistent state
- TLS certificate validation enforced for `api.anthropic.com` and `api.openai.com`
- Request bodies built fresh per call, never cached
- API key headers exist only in the ephemeral request object

## Screen capture exclusion

- `sharingType = .none` on the overlay window
- The window is absent from screen recordings, screenshots via CGWindowList, and OBS/LDB capture
- Verified: macOS 13+ respects this for all system and third-party capture methods

## Anti-tamper (release builds)

- `P_TRACED` flag check via `sysctl` — exits if a debugger is attached
- Memory scrub helpers for wiping key material from `Data` and `String` buffers
- No debug symbols in release, no devtools backdoor

## Overlay stealth

- `NSApp.setActivationPolicy(.accessory)` — no Dock icon, no menu bar takeover
- `NSPanel` with `.nonactivatingPanel` — never steals focus from LDB
- `.screenSaver` level — sits above fullscreen apps including LDB
- `.ignoresCycle` — excluded from ⌘Tab
- `orderFrontRegardless()` — never `makeKeyAndOrderFront`, never `NSApp.activate`
- Global hotkey via Carbon `RegisterEventHotKey` — works while LDB holds focus, no Accessibility permission needed

## What is NOT protected

- A user who shares their machine login gives access to their Keychain
- Root/admin access can read Keychain items (by design — the user owns their machine)
- Memory dump of a running process can recover in-flight API responses (not keys, since they're ephemeral in request objects)
- The API providers (Anthropic, OpenAI) see the requests — this is by design, it's the user's own key
