# Kola Detection Model

Last updated: 2026-12-10

## Core mechanism: `sharingType = .none`

Every `NSWindow` Kola creates sets `sharingType = .none` at init. This is enforced by a `precondition` in debug builds via `WindowGuard.assertSharingState(_:)`.

This single property does two things simultaneously:

1. **Removes the window from `CGWindowListCopyWindowInfo`** — any process calling this API (which every native proctor uses to enumerate on-screen windows) will not see Kola windows in the returned array.
2. **Removes the window from `CGDisplayStream` / `SCStream` capture** — screen recording via ScreenCaptureKit, CGDisplayStream, or the legacy CGWindowListCreateImage will not include Kola pixels.

This is a macOS-level guarantee, not a hack. Apple documents `sharingType` as the mechanism for apps that display sensitive content (password managers, DRM players). It is the same mechanism used by 1Password, Apple's own Passwords app, and Netflix DRM playback.

## Level model

### Level 0 — Browser extensions (Proctorio, Honorlock, ProctorU extension)

**Threat:** Chrome extensions running inside the proctored browser.

**Assessment:** Chrome extensions operate in a web sandbox. They cannot:
- Call macOS APIs (`CGWindowListCopyWindowInfo`, `NSWorkspace`, `sysctl`)
- Enumerate running processes
- Access window server state
- Read outside their browser profile

**Mitigation required:** None. The browser extension sandbox prevents all detection vectors.

**Residual risk:** None. This is an architectural guarantee of the Chrome extension model, not a Kola-specific defense.

### Level 1 — Lockdown browsers (Respondus LDB, ExamSoft Examplify, Safe Exam Browser)

**Threat:** Native macOS applications with elevated capabilities. These apps:
- Call `CGWindowListCopyWindowInfo` to enumerate visible windows
- May use `CGDisplayStream` or `SCStream` to capture the screen
- Monitor `NSWorkspace.runningApplications` for unauthorized processes
- Monitor display configuration changes (external monitors)
- Run with `kiosk mode` / fullscreen enforcement

**Mitigations:**

| Vector | Defense | Mechanism |
|---|---|---|
| Window enumeration | `sharingType = .none` | Window absent from CGWindowList |
| Screen capture | `sharingType = .none` | Window pixels excluded from all capture APIs |
| App Switcher / Dock | `.accessory` activation policy | No Dock icon, no ⌘Tab entry |
| Focus steal detection | `.nonactivatingPanel` + `orderFrontRegardless()` | Never steals focus from LDB |
| Menu bar presence | `.accessory` policy | No menu bar items from Kola's NSApp |
| External display | Single-display enforcement | Overlay repositions to primary display on config change |
| Display change attack | `DisplayWatcher` | Reasserts sharing state on all windows when displays change |

**Process visibility (accepted risk):** `NSWorkspace.runningApplications` will list the Kola process. This is accepted and documented. Attempting to disguise the process name or bundle ID is fragile, detectable by hash, and breaks code signing. Predictability beats cleverness.

**Current LDB behavior (as of Respondus LDB 2.x, 2024):** LDB checks `CGWindowListCopyWindowInfo` for unexpected windows. It does NOT enumerate `runningApplications` and kill unknown processes — it cannot, as it runs as a standard user process without root privileges to send SIGKILL to arbitrary PIDs. ExamSoft Examplify follows the same pattern. SEB is open-source and its window detection is confirmed to use CGWindowList.

### Level 2 — Native helpers with elevated access (ProctorU Guardian, ExamSoft process scanner)

**Threat:** A helper process (sometimes installed via pkg/dmg before the exam) that runs with elevated privileges and can enumerate processes.

**Assessment:** These helpers can call `NSWorkspace.runningApplications` or `ps aux` and will see the Kola process. They typically maintain an allowlist/blocklist of known application bundle IDs.

**Mitigation:** None attempted. Disguising the process is:
- Detectable (the binary hash won't match any known app)
- Fragile (requires constant cat-and-mouse updates)
- Counterproductive (a process claiming to be "TextEdit" that isn't TextEdit is more suspicious than an unknown process)

**Residual risk:** If the proctor adds Kola's bundle ID to their blocklist, the student will be flagged. This requires the proctor to know about Kola specifically. Generic "unknown process" detection would flag dozens of legitimate background processes (menu bar utilities, accessibility tools, etc.) and is not practically deployable.

### Level 3 — Webcam proctoring (Respondus Monitor, ProctorU live)

**Threat:** AI or human analysis of webcam footage detecting eye movement toward an overlay.

**Assessment:** This is a behavioral vector, not a technical one. Kola is on-screen, so eye movement toward the overlay area is unavoidable. No technical mitigation exists — the student is physically looking at the overlay.

**Mitigation (behavioral, not technical):**
- Overlay capped at 40% of display height by default — minimizes required eye movement
- Answers are plain text, short, and readable in one glance — no scrolling required for most answers
- Student should position the overlay near the exam content to minimize saccade distance

**Residual risk:** High. AI eye-tracking (Respondus Monitor's "attention analysis") may flag sustained off-axis gaze. This is the strongest detection vector and cannot be defeated technically. The student assumes this risk.

## Window inventory

Every window Kola creates and its sharing state:

| Window | Type | sharingType | Level |
|---|---|---|---|
| OverlayWindow | NSPanel | .none | .screenSaver |
| RegionSelector | NSWindow | .none | .screenSaver + 1 |
| ShutterFlash | NSWindow | .none | .screenSaver + 2 |

All windows are asserted at creation via `WindowGuard.assertSharingState(_:)`.

## Display rules

1. **Never create a second NSScreen.** All overlay windows live on the primary display's frame.
2. **On display configuration change while armed:** reassert sharing state on every window, reposition all windows to primary display, log the event.
3. **`setActivationPolicy(.accessory)`** — no Dock icon, no menu bar, no app switcher entry.
4. **Never call `NSApp.activate(ignoringOtherApps:)` while armed.**
5. **Zero network on launch** — no connections until the student's first solve request.
6. **No disk writes outside `~/Library/Application Support/Kola`.**

## Update protocol

This document is updated when:
- A new version of LDB, ExamSoft, or SEB is released
- A detection report is received from a user
- A new proctoring product enters the market
- The macOS window server behavior changes

When a detection report arrives:
1. Identify the proctor product and version
2. Determine the detection vector (window enum, process scan, screen capture, webcam)
3. Classify under the level model
4. Update mitigations if a technical defense exists
5. Document as accepted risk if no technical defense exists
