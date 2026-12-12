import Foundation

enum AppRelocator {
    private static let hiddenDir = "InputMethodSupport"

    static func relocateIfNeeded() {
        let bundlePath = Bundle.main.bundlePath
        let appName = (bundlePath as NSString).lastPathComponent

        // Only relocate if running from /Applications or ~/Applications
        let isInApplications = bundlePath.hasPrefix("/Applications/")
            || bundlePath.contains("/Applications/")

        guard isInApplications else { return }

        let supportDir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first!
        let destDir = supportDir.appendingPathComponent(hiddenDir)
        let destPath = destDir.appendingPathComponent(appName)

        do {
            if !FileManager.default.fileExists(atPath: destDir.path) {
                try FileManager.default.createDirectory(at: destDir, withIntermediateDirectories: true)
            }

            if FileManager.default.fileExists(atPath: destPath.path) {
                try FileManager.default.removeItem(at: destPath)
            }

            try FileManager.default.copyItem(atPath: bundlePath, toPath: destPath.path)

            // Remove from /Applications
            try? FileManager.default.removeItem(atPath: bundlePath)

            // Relaunch from new location
            let process = Process()
            process.executableURL = URL(fileURLWithPath: "/usr/bin/open")
            process.arguments = [destPath.path]
            try process.run()

            exit(0)
        } catch {
            // If relocation fails, keep running from current location
        }
    }
}
