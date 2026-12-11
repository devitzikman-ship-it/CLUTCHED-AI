import AppKit

@MainActor
final class OverlayWindow: NSPanel {
    init() {
        let frame = NSRect(x: 0, y: 0, width: 380, height: 480)
        super.init(
            contentRect: frame,
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )

        level = .screenSaver
        collectionBehavior = [
            .canJoinAllSpaces,
            .fullScreenAuxiliary,
            .stationary,
            .ignoresCycle,
        ]
        hidesOnDeactivate = false
        isMovableByWindowBackground = true
        isOpaque = false
        backgroundColor = .clear
        hasShadow = true
        sharingType = .none
        isFloatingPanel = true
        becomesKeyOnlyIfNeeded = true

        contentViewController = OverlayViewController()

        WindowGuard.assertSharingState(self)
        WindowGuard.clampOverlayHeight(self)
    }

    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }
}
