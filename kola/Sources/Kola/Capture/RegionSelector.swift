import AppKit

@MainActor
final class RegionSelector {
    private var selectionWindow: NSWindow?
    private var continuation: CheckedContinuation<CGRect?, Never>?

    func selectRegion() async -> CGRect? {
        await withCheckedContinuation { cont in
            self.continuation = cont

            guard let screen = NSScreen.main else {
                cont.resume(returning: nil)
                return
            }

            let window = NSWindow(
                contentRect: screen.frame,
                styleMask: .borderless,
                backing: .buffered,
                defer: false
            )
            window.level = .screenSaver + 1
            window.isOpaque = false
            window.backgroundColor = NSColor.black.withAlphaComponent(0.2)
            window.hasShadow = false
            window.ignoresMouseEvents = false
            window.sharingType = .none
            WindowGuard.assertSharingState(window)

            let regionView = RegionSelectionView { [weak self] rect in
                self?.finish(rect: rect)
            }
            regionView.frame = screen.frame
            window.contentView = regionView

            self.selectionWindow = window
            window.orderFrontRegardless()
            NSCursor.crosshair.push()
        }
    }

    private func finish(rect: CGRect?) {
        NSCursor.pop()
        selectionWindow?.orderOut(nil)
        selectionWindow = nil
        continuation?.resume(returning: rect)
        continuation = nil
    }
}

@MainActor
private final class RegionSelectionView: NSView {
    private var startPoint: NSPoint?
    private var currentRect: NSRect?
    private let onComplete: (CGRect?) -> Void

    init(onComplete: @escaping (CGRect?) -> Void) {
        self.onComplete = onComplete
        super.init(frame: .zero)
    }

    required init?(coder: NSCoder) { fatalError() }

    override func mouseDown(with event: NSEvent) {
        startPoint = convert(event.locationInWindow, from: nil)
    }

    override func mouseDragged(with event: NSEvent) {
        guard let start = startPoint else { return }
        let current = convert(event.locationInWindow, from: nil)
        currentRect = NSRect(
            x: min(start.x, current.x),
            y: min(start.y, current.y),
            width: abs(current.x - start.x),
            height: abs(current.y - start.y)
        )
        needsDisplay = true
    }

    override func mouseUp(with event: NSEvent) {
        guard let rect = currentRect, rect.width > 10, rect.height > 10 else {
            onComplete(nil)
            return
        }
        onComplete(rect)
    }

    override func keyDown(with event: NSEvent) {
        if event.keyCode == 53 { // Esc
            onComplete(nil)
        }
    }

    override var acceptsFirstResponder: Bool { true }

    override func draw(_ dirtyRect: NSRect) {
        NSColor.black.withAlphaComponent(0.2).setFill()
        dirtyRect.fill()

        guard let rect = currentRect else { return }
        NSColor.white.withAlphaComponent(0.3).setFill()
        rect.fill()
        NSColor.white.withAlphaComponent(0.8).setStroke()
        NSBezierPath(rect: rect).stroke()
    }
}
