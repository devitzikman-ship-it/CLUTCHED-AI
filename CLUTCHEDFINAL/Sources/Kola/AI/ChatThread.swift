import Foundation

struct ChatMessage: Sendable {
    let role: ChatRole
    let content: String
}

enum ChatRole: String, Sendable {
    case user
    case assistant
}

@MainActor
final class ChatThread {
    private(set) var messages: [ChatMessage] = []
    let providerKind: ProviderKind
    let model: String

    var isEmpty: Bool { messages.isEmpty }

    init(providerKind: ProviderKind, model: String) {
        self.providerKind = providerKind
        self.model = model
    }

    func addUser(_ content: String) {
        messages.append(ChatMessage(role: .user, content: content))
    }

    func addAssistant(_ content: String) {
        messages.append(ChatMessage(role: .assistant, content: content))
    }

    func buildPrompt() -> String {
        messages.map { msg in
            switch msg.role {
            case .user: return "User: \(msg.content)"
            case .assistant: return "Assistant: \(msg.content)"
            }
        }.joined(separator: "\n\n")
    }

    func clear() {
        messages.removeAll()
    }
}
