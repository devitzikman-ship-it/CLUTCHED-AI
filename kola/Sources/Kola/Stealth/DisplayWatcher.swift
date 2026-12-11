import AppKit

@MainActor
final class DisplayWatcher {
    private var observer: NSObjectProtocol?

    func start() {
        observer = NotificationCenter.default.addObserver(
            forName: NSApplication.didChangeScreenParametersNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            MainActor.assumeIsolated {
                self?.handleDisplayChange()
            }
        }
    }

    func stop() {
        if let observer {
            NotificationCenter.default.removeObserver(observer)
            self.observer = nil
        }
    }

    private func handleDisplayChange() {
        #if DEBUG
        NSLog("Display configuration changed — reasserting sharing state")
        #endif
        WindowGuard.reassertAllWindows()

        for window in NSApp.windows {
            WindowGuard.repositionToMainDisplay(window)
        }
    }
}
