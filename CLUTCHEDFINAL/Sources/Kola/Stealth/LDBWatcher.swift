import AppKit

@MainActor
final class LDBWatcher {
    private var timer: Timer?
    private let interval: TimeInterval = 0.5
    private var overlayWindow: NSWindow?

    // XOR-encoded proctoring bundle IDs (key: 0x5A)
    private static let encodedBundleIDs: [[UInt8]] = [
        // com.respondus.lockdownbrowser
        [0x39, 0x35, 0x37, 0x74, 0x28, 0x3F, 0x29, 0x2A, 0x35, 0x34,
         0x3E, 0x2F, 0x29, 0x74, 0x36, 0x35, 0x39, 0x31, 0x3E, 0x35,
         0x2D, 0x34, 0x38, 0x28, 0x35, 0x2D, 0x29, 0x3F, 0x28],
        // com.respondus.lockdownbrowser.mac
        [0x39, 0x35, 0x37, 0x74, 0x28, 0x3F, 0x29, 0x2A, 0x35, 0x34,
         0x3E, 0x2F, 0x29, 0x74, 0x36, 0x35, 0x39, 0x31, 0x3E, 0x35,
         0x2D, 0x34, 0x38, 0x28, 0x35, 0x2D, 0x29, 0x3F, 0x28, 0x74,
         0x37, 0x3B, 0x39],
        // com.examsoft.examplify
        [0x39, 0x35, 0x37, 0x74, 0x3F, 0x22, 0x3B, 0x37, 0x29, 0x35,
         0x3C, 0x2E, 0x74, 0x3F, 0x22, 0x3B, 0x37, 0x2A, 0x36, 0x33,
         0x3C, 0x23],
        // org.safeexambrowser.SafeExamBrowser
        [0x35, 0x28, 0x3D, 0x74, 0x29, 0x3B, 0x3C, 0x3F, 0x3F, 0x22,
         0x3B, 0x37, 0x38, 0x28, 0x35, 0x2D, 0x29, 0x3F, 0x28, 0x74,
         0x09, 0x3B, 0x3C, 0x3F, 0x1F, 0x22, 0x3B, 0x37, 0x18, 0x28,
         0x35, 0x2D, 0x29, 0x3F, 0x28],
    ]

    // Additional proctoring process names to detect (XOR key: 0x5A)
    private static let encodedProcessNames: [[UInt8]] = {
        func encode(_ s: String) -> [UInt8] { Array(s.utf8).map { $0 ^ 0x5A } }
        return [
            encode("Proctorio"),
            encode("Honorlock"),
            encode("ProctorU"),
            encode("Examity"),
            encode("Proctortrack"),
            encode("Meazure"),
        ]
    }()

    private let ldbBundleIDs: Set<String> = {
        let key: UInt8 = 0x5A
        var ids = Set<String>()
        for encoded in encodedBundleIDs {
            let decoded = encoded.map { $0 ^ key }
            if let str = String(bytes: decoded, encoding: .utf8) {
                ids.insert(str)
            }
        }
        return ids
    }()

    private let proctoringProcessNames: Set<String> = {
        let key: UInt8 = 0x5A
        var names = Set<String>()
        for encoded in encodedProcessNames {
            let decoded = encoded.map { $0 ^ key }
            if let str = String(bytes: decoded, encoding: .utf8) {
                names.insert(str.lowercased())
            }
        }
        return names
    }()

    func start(overlay: NSWindow) {
        self.overlayWindow = overlay
        timer = Timer.scheduledTimer(withTimeInterval: interval, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated {
                self?.tick()
            }
        }
    }

    func stop() {
        timer?.invalidate()
        timer = nil
        overlayWindow = nil
    }

    private func tick() {
        guard ModeController.shared.isArmed else { return }

        let frontApp = NSWorkspace.shared.frontmostApplication
        let frontBID = frontApp?.bundleIdentifier ?? ""
        let frontName = (frontApp?.localizedName ?? "").lowercased()

        let isProctorFront = ldbBundleIDs.contains(frontBID)
            || proctoringProcessNames.contains(where: { frontName.contains($0) })

        if isProctorFront, let overlay = overlayWindow, overlay.isVisible {
            overlay.orderFrontRegardless()
            WindowGuard.reassertAllWindows()
        }

        if isProctoringSoftwareRunning {
            WindowGuard.reassertAllWindows()
        }
    }

    var isProctoringSoftwareRunning: Bool {
        let running = NSWorkspace.shared.runningApplications
        return running.contains { app in
            if let bid = app.bundleIdentifier, ldbBundleIDs.contains(bid) {
                return true
            }
            let name = (app.localizedName ?? "").lowercased()
            return proctoringProcessNames.contains(where: { name.contains($0) })
        }
    }
}
