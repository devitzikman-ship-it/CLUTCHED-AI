import SwiftUI

@MainActor
struct ChatView: View {
    let state: AppState
    let onMinimize: () -> Void
    let onDot: () -> Void

    @State private var inputText = ""

    var body: some View {
        VStack(spacing: 0) {
            topBar
            Divider().opacity(0.2)
            chatArea
            Divider().opacity(0.2)
            inputBar
            creditBar
        }
        .frame(width: 380, height: 520)
        .panelBackground()
    }

    private var topBar: some View {
        HStack {
            ModeToggle(selection: Binding(
                get: { state.selectedTier },
                set: { state.selectedTier = $0 }
            ))

            Spacer()

            Capsule()
                .fill(Color.white.opacity(0.3))
                .frame(width: 40, height: 4)

            Spacer()

            Button(action: onMinimize) {
                Image(systemName: "chevron.down")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(.secondary)
            }
            .buttonStyle(.plain)

            Button(action: onDot) {
                Image(systemName: "circle.fill")
                    .font(.system(size: 6))
                    .foregroundStyle(.secondary)
            }
            .buttonStyle(.plain)
            .padding(.leading, 6)
        }
        .padding(.horizontal, 16)
        .frame(height: 44)
    }

    private var chatArea: some View {
        ScrollViewReader { proxy in
            ScrollView {
                if state.messages.isEmpty {
                    emptyState
                } else {
                    LazyVStack(spacing: 10) {
                        ForEach(state.messages) { message in
                            MessageBubble(bubble: message)
                                .id(message.id)
                        }

                        if state.isStreaming {
                            TypingIndicator()
                                .id("typing")
                        }
                    }
                    .padding(16)
                }
            }
            .onChange(of: state.messages.count) { _, _ in
                withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                    if state.isStreaming {
                        proxy.scrollTo("typing", anchor: .bottom)
                    } else if let last = state.messages.last {
                        proxy.scrollTo(last.id, anchor: .bottom)
                    }
                }
            }
        }
    }

    private var emptyState: some View {
        VStack(spacing: 8) {
            Spacer()
            Image(systemName: "sparkles")
                .font(.system(size: 28))
                .foregroundStyle(Color.accentBlue.opacity(0.4))
            Text("What do you need help with?")
                .font(.system(size: 15))
                .foregroundStyle(.secondary.opacity(0.6))
            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(.top, 60)
    }

    private var inputBar: some View {
        HStack(spacing: 10) {
            TextField("Message...", text: $inputText, axis: .vertical)
                .textFieldStyle(.plain)
                .font(.system(size: 13))
                .lineLimit(1...4)
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .background(Color.white.opacity(0.06))
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .stroke(Color.glassStroke, lineWidth: 0.5)
                )

            Button(action: sendMessage) {
                Image(systemName: "arrow.up.circle.fill")
                    .font(.system(size: 24))
                    .foregroundStyle(canSend ? Color.accentBlue : Color.secondary.opacity(0.3))
            }
            .buttonStyle(.plain)
            .disabled(!canSend)
            .keyboardShortcut(.return, modifiers: .command)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
    }

    private var creditBar: some View {
        Text("\u{26A1} \(state.credits) credits")
            .font(.system(size: 11))
            .foregroundStyle(.secondary.opacity(0.5))
            .padding(.bottom, 8)
    }

    private var canSend: Bool {
        !inputText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !state.isStreaming
    }

    private func sendMessage() {
        let text = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !state.isStreaming else { return }
        inputText = ""
        Task {
            await ChatEngine.shared.send(message: text)
        }
    }
}
