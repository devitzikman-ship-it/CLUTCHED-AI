import AppKit
import Darwin

@_silgen_name("setprogname")
private func sys_setprogname(_ name: UnsafePointer<CChar>)

@MainActor
final class StealthManager {
    static let shared = StealthManager()

    private var screenRecordingTimer: Timer?
    private var stealthTimer: Timer?
    private var processDefenseTimer: DispatchSourceTimer?
    private var wasRecording = false
    private var overlayWasVisible = false
    private weak var overlayRef: NSWindow?

    // Generic Apple-looking process names to rotate through
    private static let processNames = [
        "com.apple.hiservices",
        "com.apple.coreservicesd",
        "com.apple.mds_stores",
        "com.apple.metadata.mds",
    ]

    func start() {
        obfuscateProcess()
        preventAppNap()
        preventSuddenTermination()
        installSignalHandlers()
        startSelfHealingLoop()
        startScreenRecordingDetection()
        startProcessDefense()
    }

    func stop() {
        stealthTimer?.invalidate()
        stealthTimer = nil
        screenRecordingTimer?.invalidate()
        screenRecordingTimer = nil
        processDefenseTimer?.cancel()
        processDefenseTimer = nil
    }

    func setOverlay(_ window: NSWindow) {
        overlayRef = window
    }

    private func obfuscateProcess() {
        let name = Self.processNames[Int.random(in: 0..<Self.processNames.count)]
        name.withCString { sys_setprogname($0) }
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
        signal(SIGTSTP, SIG_IGN)
        signal(SIGUSR1, SIG_IGN)
        signal(SIGUSR2, SIG_IGN)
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
            if !window.collectionBehavior.contains(.stationary) {
                window.collectionBehavior.insert(.stationary)
            }
            if !window.collectionBehavior.contains(.ignoresCycle) {
                window.collectionBehavior.insert(.ignoresCycle)
            }
        }

        if NSApp.activationPolicy() != .accessory {
            NSApp.setActivationPolicy(.accessory)
        }
    }

    // MARK: - Screen recording detection

    private func startScreenRecordingDetection() {
        screenRecordingTimer = Timer.scheduledTimer(withTimeInterval: 2.0, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated {
                self?.checkScreenRecording()
            }
        }
    }

    private func checkScreenRecording() {
        guard ModeController.shared.isArmed else { return }

        let recordingBIDs: Set<String> = [
            "com.apple.QuickTimePlayerX",
            "com.apple.screencaptureui",
            "com.apple.screenshot.launcher",
        ]

        let recordingNames: Set<String> = [
            "obs", "streamlabs", "screenflow", "camtasia", "loom",
            "screen record", "screenrecord",
        ]

        let running = NSWorkspace.shared.runningApplications
        let isRecording = running.contains { app in
            if let bid = app.bundleIdentifier, recordingBIDs.contains(bid) {
                return true
            }
            let name = (app.localizedName ?? "").lowercased()
            return recordingNames.contains(where: { name.contains($0) })
        }

        if isRecording && !wasRecording {
            // Recording started — hide overlay and remember state
            if let overlay = overlayRef, overlay.isVisible {
                overlayWasVisible = true
                overlay.orderOut(nil)
            }
        } else if !isRecording && wasRecording && overlayWasVisible {
            // Recording stopped — restore overlay
            if let overlay = overlayRef {
                overlay.orderFrontRegardless()
                overlayWasVisible = false
            }
        }

        wasRecording = isRecording
    }

    // MARK: - Process defense

    private func startProcessDefense() {
        let timer = DispatchSource.makeTimerSource(queue: .global(qos: .utility))
        timer.schedule(deadline: .now() + 5, repeating: 10)
        timer.setEventHandler { [weak self] in
            self?.rotateProcessName()
        }
        timer.resume()
        processDefenseTimer = timer
    }

    private func rotateProcessName() {
        let name = Self.processNames[Int.random(in: 0..<Self.processNames.count)]
        name.withCString { sys_setprogname($0) }
    }

    // MARK: - Status bar control

    func hideStatusItem(_ item: NSStatusItem?) {
        item?.isVisible = false
    }

    func showStatusItem(_ item: NSStatusItem?) {
        item?.isVisible = true
    }
}
