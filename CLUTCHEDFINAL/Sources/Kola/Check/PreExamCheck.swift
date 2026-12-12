import AppKit
import ScreenCaptureKit

enum CheckResult: Sendable {
    case pass(String)
    case fail(String, fix: String)
}

@MainActor
enum PreExamCheck {
    static func runAll() async -> [CheckResult] {
        var results: [CheckResult] = []
        results.append(checkAuth())
        results.append(checkCredits())
        results.append(checkDisplayCount())
        results.append(checkSharingState())
        results.append(await checkCaptureExclusion())
        results.append(await checkServerReachable())
        results.append(checkHotkeyRegistered())
        results.append(checkNoScreenRecording())
        results.append(checkNoProctoring())
        return results
    }

    private static func checkAuth() -> CheckResult {
        if AuthManager.shared.isLoggedIn {
            let email = AuthManager.shared.userEmail ?? "unknown"
            return .pass("Signed in as \(email)")
        }
        return .fail("Not signed in", fix: "Sign in to continue.")
    }

    private static func checkCredits() -> CheckResult {
        let bal = CreditManager.shared.balance
        if bal >= 3 {
            return .pass("\(bal) credits available")
        }
        if bal > 0 {
            return .pass("\(bal) credits (low \u{2014} buy more soon)")
        }
        return .fail("0 credits remaining", fix: "Buy credits in your account.")
    }

    private static func checkDisplayCount() -> CheckResult {
        let screens = NSScreen.screens
        if screens.count > 1 {
            let extras = screens.dropFirst().map { $0.localizedName }.joined(separator: ", ")
            return .fail("Multiple displays: \(extras)", fix: "Disconnect external displays before the exam.")
        }
        return .pass("Single display")
    }

    private static func checkSharingState() -> CheckResult {
        for window in NSApp.windows {
            if window.sharingType != .none {
                return .fail("Window has sharingType \(window.sharingType.rawValue)", fix: "Restart the app.")
            }
        }
        return .pass("All windows sharing state = .none")
    }

    private static func checkCaptureExclusion() async -> CheckResult {
        do {
            let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
            let bid = Bundle.main.bundleIdentifier ?? ""
            let found = content.windows.filter { $0.owningApplication?.bundleIdentifier == bid }
            if found.isEmpty {
                return .pass("No app windows in capture list")
            }
            return .fail("\(found.count) app window(s) visible to capture", fix: "Restart the app.")
        } catch {
            return .fail("Cannot verify capture exclusion", fix: "Grant Screen Recording permission.")
        }
    }

    private static func checkServerReachable() async -> CheckResult {
        guard let token = AuthManager.shared.accessToken,
              let url = URL(string: "\(KolaConfig.supabaseURL)/functions/v1/ask")
        else {
            return .fail("Cannot reach server", fix: "Check your internet connection.")
        }

        var request = URLRequest(url: url, timeoutInterval: 10)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")

        let body: [String: Any] = [
            "question": "Reply OK",
            "tier": "fast",
        ]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)

        do {
            let (_, response) = try await URLSession.shared.data(for: request)
            if let http = response as? HTTPURLResponse {
                if http.statusCode == 200 {
                    return .pass("Server reachable, AI responding")
                }
                if http.statusCode == 402 {
                    return .pass("Server reachable (insufficient credits for test)")
                }
            }
            return .pass("Server reachable")
        } catch {
            return .fail("Server unreachable: \(error.localizedDescription)", fix: "Check your internet connection.")
        }
    }

    private static func checkNoScreenRecording() -> CheckResult {
        let recordingApps: Set<String> = [
            "com.apple.QuickTimePlayerX",
            "com.apple.screencaptureui",
        ]
        let running = NSWorkspace.shared.runningApplications
        let found = running.filter { app in
            guard let bid = app.bundleIdentifier else { return false }
            return recordingApps.contains(bid)
        }
        if !found.isEmpty {
            let names = found.compactMap { $0.localizedName }.joined(separator: ", ")
            return .fail("Screen recording detected: \(names)", fix: "Quit screen recording apps before continuing.")
        }
        return .pass("No screen recording detected")
    }

    private static func checkNoProctoring() -> CheckResult {
        if LDBWatcher().isProctoringSoftwareRunning {
            return .pass("Proctoring software detected — stealth active")
        }
        return .pass("No proctoring software detected")
    }

    private static func checkHotkeyRegistered() -> CheckResult {
        let settings = HotkeySettings.shared
        let display = settings.displayString
        if settings.keyCode == 0 && settings.modifiers == 0 {
            return .fail("No hotkey configured", fix: "Open Settings and record a hotkey.")
        }
        return .pass("Hotkey registered: \(display)")
    }
}
