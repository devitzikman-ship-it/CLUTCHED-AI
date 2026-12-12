import AppKit
import ScreenCaptureKit

@MainActor
final class StealthManager {
    static let shared = StealthManager()

    private var screenRecordingTimer: Timer?
    private var stealthTimer: Timer?
    private var wasRecording = false

    func start() {
        preventAppNap()
        preventSuddenTermination()
        installSignalHandlers()
        startSelfHealingLoop()
        startScreenRecordingDetection()
    }

    func stop() {
        stealthTimer?.invalidate()
        stealthTimer = nil
        screenRecordingTimer?.invalidate()
        screenRecordingTimer = nil
    }

    private func preventAppNap() {
        ProcessInfo.processInfo.performActivity(
            options: [.userInitiatedAllowingIdleSystemSleep, .suddenTerminationDisabled, .automaticTerminationDisabled],
            reason: "Active session"
        ) {
            RunLoop.current.run()
        }
    }

    private func preventSuddenTermination() {
        ProcessInfo.processInfo.disableSuddenTermination()
        ProcessInfo.processInfo.disableAutomaticTermination("Active session")
    }

    private func installSignalHandlers() {
        signal(SIGTERM, SIG_IGN)
        signal(SIGINT, SIG_IGN)
        signal(SIGHUP, SIG_IGN)
        signal(SIGPIPE, SIG_IGN)
    }

    private func startSelfHealingLoop() {
        stealthTimer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated {
                self?.healStealth()
            }
        }
    }

    private func healStealth() {
        for window in NSApp.windows where window is OverlayWindow {
            if window.sharingType != .none {
                window.sharingType = .none
            }
            if window.level != .screenSaver {
                window.level = .screenSaver
            }
        }

        if NSApp.activationPolicy() != .accessory {
            NSApp.setActivationPolicy(.accessory)
        }
    }

    private func startScreenRecordingDetection() {
        screenRecordingTimer = Timer.scheduledTimer(withTimeInterval: 2.0, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated {
                self?.checkScreenRecording()
            }
        }
    }

    private func checkScreenRecording() {
        guard ModeController.shared.isArmed else { return }

        let recordingApps: Set<String> = [
            "com.apple.QuickTimePlayerX",
            "com.apple.screencaptureui",
            "com.apple.screenshot.launcher",
        ]

        let running = NSWorkspace.shared.runningApplications
        let isRecording = running.contains { app in
            guard let bid = app.bundleIdentifier else { return false }
            return recordingApps.contains(bid)
        }

        if isRecording && !wasRecording {
            for window in NSApp.windows where window is OverlayWindow {
                window.orderOut(nil)
            }
        }

        wasRecording = isRecording
    }

    func hideStatusItem(_ item: NSStatusItem?) {
        item?.isVisible = false
    }

    func showStatusItem(_ item: NSStatusItem?) {
        item?.isVisible = true
    }
}
