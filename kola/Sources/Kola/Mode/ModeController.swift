import Foundation

enum AppMode: String, Sendable {
    case work
    case test
}

@MainActor
final class ModeController {
    static let shared = ModeController()

    private let key = "sys.mode"
    private(set) var current: AppMode

    var onModeChange: ((AppMode) -> Void)?

    private init() {
        let raw = UserDefaults.standard.string(forKey: key) ?? ""
        current = AppMode(rawValue: raw) ?? .work
    }

    func set(_ mode: AppMode) {
        current = mode
        UserDefaults.standard.set(mode.rawValue, forKey: key)
        onModeChange?(mode)
    }

    var isArmed: Bool { current == .test }
}
