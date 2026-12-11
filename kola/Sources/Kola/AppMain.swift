import AppKit

@main
@MainActor
struct KolaApp {
    static func main() {
        AntiTamper.performChecks()
        AntiTamper.startPeriodicCheck()
        NSApp.setActivationPolicy(.accessory)

        let app = NSApplication.shared
        let delegate = AppDelegate()
        app.delegate = delegate
        app.run()
    }
}
