import Foundation

extension Array where Element == ChatBubble {
    func toChatMessages() -> [ChatMessage] {
        map { ChatMessage(role: $0.role, content: $0.content) }
    }
}
