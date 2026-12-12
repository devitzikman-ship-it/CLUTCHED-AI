import SwiftUI
import Observation

enum PanelMode: Sendable {
    case auth
    case welcome
    case compact
    case expanded
    case minimized
}

@MainActor
@Observable
final class AppState {
    static let shared = AppState()

    var panelMode: PanelMode = .auth
    var selectedTier: ModelTier = .smart
    var credits: Int = 0
    var isStreaming: Bool = false
    var isLDBDetected: Bool = false
    var errorMessage: String?
    var messages: [ChatBubble] = []

    var isAuthenticated: Bool { AuthManager.shared.isLoggedIn }
    var userEmail: String? { AuthManager.shared.userEmail }

    func refreshCredits() async {
        await CreditManager.shared.fetchBalance()
        credits = CreditManager.shared.balance
    }

    private init() {
        CreditManager.shared.onBalanceChanged = { [weak self] balance in
            Task { @MainActor in
                self?.credits = balance
            }
        }
    }
}

struct ChatBubble: Identifiable, Sendable {
    let id: UUID
    let role: ChatRole
    var content: String
    let timestamp: Date
    var imageBase64: String?

    init(role: ChatRole, content: String, imageBase64: String? = nil) {
        self.id = UUID()
        self.role = role
        self.content = content
        self.timestamp = Date()
        self.imageBase64 = imageBase64
    }
}
