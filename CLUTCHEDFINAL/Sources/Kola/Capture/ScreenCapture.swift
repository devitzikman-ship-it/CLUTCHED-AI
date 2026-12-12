import AppKit
import ScreenCaptureKit

@MainActor
enum ScreenCapture {
    static func captureFullScreen() async throws -> CGImage {
        let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
        guard let display = content.displays.first else {
            throw CaptureError.noDisplay
        }

        let kolaWindows = content.windows.filter { $0.owningApplication?.bundleIdentifier == Bundle.main.bundleIdentifier }

        let filter = SCContentFilter(display: display, excludingWindows: kolaWindows)
        let config = SCStreamConfiguration()
        config.width = Int(display.width) * 2
        config.height = Int(display.height) * 2
        config.capturesAudio = false
        config.showsCursor = false

        // UNSURE: SCScreenshotManager availability — may need SCStream.screenshot on older macOS 14 betas
        let image = try await SCScreenshotManager.captureImage(contentFilter: filter, configuration: config)
        return image
    }

    static func captureRegion(_ rect: CGRect) async throws -> CGImage {
        let full = try await captureFullScreen()
        guard let screen = NSScreen.main else { throw CaptureError.noDisplay }
        let scale = CGFloat(full.width) / screen.frame.width
        let scaledRect = CGRect(
            x: rect.origin.x * scale,
            y: rect.origin.y * scale,
            width: rect.width * scale,
            height: rect.height * scale
        )
        guard let cropped = full.cropping(to: scaledRect) else {
            throw CaptureError.cropFailed
        }
        return cropped
    }
}

enum CaptureError: Error, Sendable {
    case noDisplay
    case cropFailed
    case permissionDenied

    var userMessage: String {
        switch self {
        case .noDisplay: return "No display found."
        case .cropFailed: return "Failed to crop region."
        case .permissionDenied: return "Screen recording permission required."
        }
    }
}
