import AppKit

@MainActor
enum WindowGuard {
    static func assertSharingState(_ window: NSWindow) {
        #if DEBUG
        precondition(
            window.sharingType == .none,
            "Window \(type(of: window)) created with sharingType \(window.sharingType.rawValue) != .none"
        )
        #endif
    }

    static func reassertAllWindows() {
        for window in NSApp.windows {
            guard window is OverlayWindow else { continue }
            if window.sharingType != .none {
                window.sharingType = .none
            }
            if window.level != .screenSaver {
                window.level = .screenSaver
            }
            if !window.collectionBehavior.contains(.ignoresCycle) {
                window.collectionBehavior.insert(.ignoresCycle)
            }
            if !window.collectionBehavior.contains(.stationary) {
                window.collectionBehavior.insert(.stationary)
            }
        }
    }

    static func clampOverlayHeight(_ window: NSWindow) {
        guard let screen = NSScreen.main else { return }
        let maxHeight = screen.frame.height * 0.4
        if window.frame.height > maxHeight {
            var frame = window.frame
            frame.size.height = maxHeight
            window.setFrame(frame, display: true)
        }
    }

    static func repositionToMainDisplay(_ window: NSWindow) {
        guard let screen = NSScreen.main else { return }
        var frame = window.frame
        frame.origin.x = min(frame.origin.x, screen.frame.maxX - frame.width)
        frame.origin.y = min(frame.origin.y, screen.frame.maxY - frame.height)
        frame.origin.x = max(frame.origin.x, screen.frame.origin.x)
        frame.origin.y = max(frame.origin.y, screen.frame.origin.y)
        window.setFrame(frame, display: false)
    }

    static func hideFromMissionControl(_ window: NSWindow) {
        window.collectionBehavior = [
            .canJoinAllSpaces,
            .fullScreenAuxiliary,
            .stationary,
            .ignoresCycle,
        ]
    }
}
