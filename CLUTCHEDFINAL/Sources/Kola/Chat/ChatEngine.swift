import Foundation

@MainActor
final class ChatEngine {
    static let shared = ChatEngine()

    private let state = AppState.shared
    private var streamTask: Task<Void, Never>?

    private init() {}

    func send(message: String, imageBase64: String? = nil) async {
        let history = state.messages.isEmpty
            ? nil
            : Array(state.messages.suffix(10)).toChatMessages()

        let userBubble = ChatBubble(role: .user, content: message, imageBase64: imageBase64)
        state.messages.append(userBubble)

        state.isStreaming = true
        state.errorMessage = nil

        let aiBubble = ChatBubble(role: .assistant, content: "")
        state.messages.append(aiBubble)

        let tier = state.selectedTier
        let aiIndex = state.messages.count - 1

        streamTask = Task {
            do {
                let stream = try await ProxyProvider.shared.stream(
                    question: message,
                    tier: tier,
                    history: history,
                    imageBase64: imageBase64
                )
                for try await chunk in stream {
                    guard !Task.isCancelled else { break }
                    state.messages[aiIndex].content += chunk
                }
                state.isStreaming = false
                await CreditManager.shared.fetchBalance()
            } catch let error as ProxyError {
                if !Task.isCancelled {
                    state.errorMessage = error.userMessage
                }
                state.isStreaming = false
            } catch let error as ProviderError {
                if !Task.isCancelled {
                    state.errorMessage = error.userMessage
                }
                state.isStreaming = false
            } catch {
                if !Task.isCancelled {
                    state.errorMessage = error.localizedDescription
                }
                state.isStreaming = false
            }
        }

        await streamTask?.value
    }

    func stopStreaming() {
        streamTask?.cancel()
        streamTask = nil
        state.isStreaming = false
    }
}
