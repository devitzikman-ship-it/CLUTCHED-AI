import AppKit
import SwiftUI

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate {
    private var overlay: OverlayWindow?
    private var hotkey: GlobalHotkey?
    private var statusItem: NSStatusItem?
    private var hostingController: NSViewController?
    private let displayWatcher = DisplayWatcher()
    private let ldbWatcher = LDBWatcher()
    private let stealthManager = StealthManager.shared
    private let state = AppState.shared

    func applicationDidFinishLaunching(_ notification: Notification) {
        DeepLinkHandler.shared.register()

        overlay = OverlayWindow()
        overlay?.center()
        overlay?.orderOut(nil)

        displayWatcher.start()
        setupStatusItem()
        installHostingController()

        NotificationCenter.default.addObserver(
            self,
            selector: #selector(hotkeyDidChange),
            name: .hotkeyDidChange,
            object: nil
        )

        NotificationCenter.default.addObserver(
            self,
            selector: #selector(authDidSucceed),
            name: .authLoginDidSucceed,
            object: nil
        )

        NotificationCenter.default.addObserver(
            self,
            selector: #selector(welcomeDidFinish),
            name: .welcomeDidFinish,
            object: nil
        )

        if AuthManager.shared.isLoggedIn {
            Task {
                do { try await AuthManager.shared.refreshSession() } catch {}
                await state.refreshCredits()
                state.panelMode = .welcome
                applyPanelSize(CGSize(width: 360, height: 280))
                overlay?.orderFrontRegardless()
            }
        } else {
            state.panelMode = .auth
            applyPanelSize(CGSize(width: 340, height: 440))
            overlay?.orderFrontRegardless()
        }
    }

    // MARK: - Hosting Controller

    private func installHostingController() {
        let rootView = RootView(
            state: state,
            onMinimize: { [weak self] in
                self?.overlay?.orderOut(nil)
            },
            onClose: { [weak self] in
                self?.overlay?.orderOut(nil)
            },
            onResize: { [weak self] size in
                self?.animatePanelSize(size)
            }
        )

        let hc = NSHostingController(rootView: rootView)
        hc.view.wantsLayer = true
        hc.view.layer?.backgroundColor = .clear
        hc.view.layer?.cornerRadius = 20
        hc.view.layer?.masksToBounds = true
        hostingController = hc
        overlay?.contentViewController = hc
    }

    private func ensureHostingController() {
        guard let overlay else { return }
        if overlay.contentViewController !== hostingController {
            overlay.contentViewController = hostingController
        }
    }

    // MARK: - Panel Sizing

    private func animatePanelSize(_ newSize: CGSize) {
        guard let overlay else { return }
        let currentFrame = overlay.frame

        let newOrigin = NSPoint(
            x: currentFrame.origin.x + (currentFrame.width - newSize.width) / 2,
            y: currentFrame.origin.y + (currentFrame.height - newSize.height) / 2
        )

        let newFrame = NSRect(origin: newOrigin, size: newSize)

        NSAnimationContext.runAnimationGroup { context in
            context.duration = 0.3
            context.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
            overlay.animator().setFrame(newFrame, display: true)
        }
    }

    private func applyPanelSize(_ newSize: CGSize) {
        guard let overlay else { return }
        let currentFrame = overlay.frame

        let newOrigin = NSPoint(
            x: currentFrame.origin.x + (currentFrame.width - newSize.width) / 2,
            y: currentFrame.origin.y + (currentFrame.height - newSize.height) / 2
        )

        let newFrame = NSRect(origin: newOrigin, size: newSize)
        overlay.setFrame(newFrame, display: true)
    }

    // MARK: - Mode Transitions

    private func arm() {
        hotkey = GlobalHotkey(
            keyCode: HotkeySettings.shared.keyCode,
            modifiers: HotkeySettings.shared.modifiers
        ) { [weak self] in
            self?.toggleOverlay()
        }

        if let overlay {
            ldbWatcher.start(overlay: overlay)
        }

        if let overlay {
            stealthManager.setOverlay(overlay)
        }
        stealthManager.start()
        stealthManager.hideStatusItem(statusItem)
        ModeController.shared.set(.test)
        WindowGuard.reassertAllWindows()
    }

    private func disarm() {
        hotkey = nil
        ldbWatcher.stop()
        stealthManager.stop()
        stealthManager.showStatusItem(statusItem)
        overlay?.orderOut(nil)
        ModeController.shared.set(.work)
    }

    // MARK: - Notifications

    @objc private func hotkeyDidChange() {
        guard ModeController.shared.isArmed else { return }
        hotkey?.rebind(
            keyCode: HotkeySettings.shared.keyCode,
            modifiers: HotkeySettings.shared.modifiers
        )
    }

    @objc private func authDidSucceed() {
        Task {
            await state.refreshCredits()
            state.panelMode = .welcome
            animatePanelSize(CGSize(width: 360, height: 280))
        }
    }

    @objc private func welcomeDidFinish() {
        animatePanelSize(CGSize(width: 240, height: 44))
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { [weak self] in
            self?.positionTopRight()
        }
        arm()
    }

    private func positionTopRight() {
        guard let overlay else { return }
        guard let screen = NSScreen.main else { return }
        let visibleFrame = screen.visibleFrame
        let padding: CGFloat = 48
        let size = overlay.frame.size

        let x = visibleFrame.maxX - size.width - padding
        let y = visibleFrame.maxY - size.height - padding

        let newFrame = NSRect(origin: NSPoint(x: x, y: y), size: size)
        NSAnimationContext.runAnimationGroup { context in
            context.duration = 0.3
            context.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
            overlay.animator().setFrame(newFrame, display: true)
        }
    }

    // MARK: - Overlay Toggle

    private func toggleOverlay() {
        guard let overlay else { return }
        ensureHostingController()
        LatencyTracer.begin(.hotkeyToVisible)
        if overlay.isVisible {
            overlay.orderOut(nil)
        } else {
            WindowGuard.clampOverlayHeight(overlay)
            overlay.orderFrontRegardless()
        }
        LatencyTracer.end(.hotkeyToVisible)
    }

    // MARK: - Status Bar

    private func setupStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        guard let button = statusItem?.button else { return }
        button.image = NSImage(systemSymbolName: "eye", accessibilityDescription: "Clutched AI")

        let menu = NSMenu()
        menu.addItem(withTitle: "Toggle Overlay", action: #selector(menuToggle), keyEquivalent: "")
        menu.addItem(withTitle: "Settings\u{2026}", action: #selector(menuSettings), keyEquivalent: ",")
        menu.addItem(withTitle: "Diagnostics", action: #selector(menuDiagnostics), keyEquivalent: "")
        menu.addItem(withTitle: "Sleep", action: #selector(menuSleep), keyEquivalent: "")
        menu.addItem(.separator())
        menu.addItem(withTitle: "Exit Account", action: #selector(menuSignOut), keyEquivalent: "")
        menu.addItem(withTitle: "Quit", action: #selector(menuQuit), keyEquivalent: "q")
        for item in menu.items { item.target = self }

        statusItem?.menu = menu
    }

    @objc private func menuToggle() {
        guard ModeController.shared.isArmed else { return }
        ensureHostingController()
        toggleOverlay()
    }

    @objc private func menuSettings() {
        guard let overlay else { return }
        ensureHostingController()
        state.panelMode = .expanded
        animatePanelSize(CGSize(width: 380, height: 520))
        if !overlay.isVisible {
            overlay.orderFrontRegardless()
        }
    }

    @objc private func menuDiagnostics() {
        guard let overlay else { return }
        overlay.contentViewController = PreExamCheckViewController()
        if !overlay.isVisible {
            overlay.orderFrontRegardless()
        }
    }

    @objc private func menuSleep() {
        ensureHostingController()
        disarm()
        state.panelMode = .compact
        applyPanelSize(CGSize(width: 240, height: 44))
    }

    @objc private func menuSignOut() {
        disarm()
        AuthManager.shared.logout()
        state.panelMode = .auth
        installHostingController()
        applyPanelSize(CGSize(width: 340, height: 440))
        overlay?.orderFrontRegardless()
    }

    @objc private func menuQuit() {
        NSApp.terminate(nil)
    }
}
