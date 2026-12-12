import AppKit

@main
@MainActor
struct KolaApp {
    static func main() {
        AntiTamper.performChecks()
        AntiTamper.startPeriodicCheck()

        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)

        let delegate = AppDelegate()
        app.delegate = delegate
        app.run()
    }
}
