import AppKit

@MainActor
enum ShutterFlash {
    static func show() {
        guard let screen = NSScreen.main else { return }

        let window = NSWindow(
            contentRect: screen.frame,
            styleMask: .borderless,
            backing: .buffered,
            defer: false
        )
        window.level = .screenSaver + 2
        window.isOpaque = false
        window.backgroundColor = NSColor.white.withAlphaComponent(0.6)
        window.hasShadow = false
        window.ignoresMouseEvents = true
        window.sharingType = .none
        WindowGuard.assertSharingState(window)
        window.orderFrontRegardless()

        NSAnimationContext.runAnimationGroup({ ctx in
            ctx.duration = 0.12
            window.animator().alphaValue = 0
        }, completionHandler: { @Sendable in
            Task { @MainActor in window.orderOut(nil) }
        })
    }
}
