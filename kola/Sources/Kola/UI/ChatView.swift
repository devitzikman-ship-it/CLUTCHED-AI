import SwiftUI

@MainActor
struct ChatView: View {
    let state: AppState
    let onMinimize: () -> Void
    let onDot: () -> Void

    @State private var inputText = ""
    @State private var minimizeHovered = false
    @State private var dotHovered = false
    @State private var sendHovered = false
    @FocusState private var inputFocused: Bool

    var body: some View {
        VStack(spacing: 0) {
            topBar
            divider
            chatArea
            divider
            inputBar
            creditBar
        }
        .frame(width: 380, height: 520)
        .panelBackground()
    }

    private var divider: some View {
        Rectangle()
            .fill(
                LinearGradient(
                    colors: [
                        Color.white.opacity(0),
                        Color.white.opacity(0.08),
                        Color.white.opacity(0),
                    ],
                    startPoint: .leading,
                    endPoint: .trailing
                )
            )
            .frame(height: 0.5)
    }

    private var topBar: some View {
        HStack(spacing: 12) {
            ModeToggle(selection: Binding(
                get: { state.selectedTier },
                set: { state.selectedTier = $0 }
            ))

            Spacer()

            Capsule()
                .fill(Color.white.opacity(0.15))
                .frame(width: 36, height: 4)

            Spacer()

            HStack(spacing: 8) {
                Button(action: onMinimize) {
                    Image(systemName: "chevron.down")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.white.opacity(minimizeHovered ? 0.6 : 0.35))
                        .frame(width: 24, height: 24)
                        .background(Color.white.opacity(minimizeHovered ? 0.1 : 0.06))
                        .clipShape(Circle())
                        .animation(.easeOut(duration: 0.15), value: minimizeHovered)
                }
                .buttonStyle(.plain)
                .onHover { minimizeHovered = $0 }

                Button(action: onDot) {
                    Circle()
                        .fill(
                            LinearGradient(
                                colors: [.accentViolet.opacity(dotHovered ? 0.9 : 0.6), .accentBlue.opacity(dotHovered ? 0.7 : 0.4)],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: dotHovered ? 10 : 8, height: dotHovered ? 10 : 8)
                        .animation(.easeOut(duration: 0.15), value: dotHovered)
                        .frame(width: 24, height: 24)
                        .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .onHover { dotHovered = $0 }
            }
        }
        .padding(.horizontal, 16)
        .frame(height: 48)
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
        VStack(spacing: 12) {
            Spacer()

            BrandLogo(size: 48, glowRadius: 20, glowOpacity: 0.3, rotating: false)

            Text("What do you need help with?")
                .font(.system(size: 14, weight: .medium, design: .rounded))
                .foregroundStyle(.white.opacity(0.3))

            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(.top, 40)
    }

    private var inputBar: some View {
        HStack(spacing: 10) {
            TextField("Message\u{2026}", text: $inputText, axis: .vertical)
                .textFieldStyle(.plain)
                .font(.system(size: 13, design: .rounded))
                .lineLimit(1...4)
                .focused($inputFocused)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(inputFocused ? Color.inputBgFocused : Color.inputBg)
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .stroke(
                            inputFocused
                                ? AnyShapeStyle(LinearGradient.brandAccent.opacity(0.4))
                                : AnyShapeStyle(Color.glassStroke),
                            lineWidth: inputFocused ? 1 : 0.5
                        )
                )
                .animation(.easeOut(duration: 0.2), value: inputFocused)

            Button(action: sendMessage) {
                ZStack {
                    Circle()
                        .fill(
                            canSend
                                ? AnyShapeStyle(LinearGradient.brandAccent)
                                : AnyShapeStyle(Color.white.opacity(0.06))
                        )
                        .frame(width: 32, height: 32)

                    Image(systemName: "arrow.up")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundStyle(canSend ? .white : .white.opacity(0.2))
                }
                .scaleEffect(sendHovered && canSend ? 1.08 : 1.0)
                .shadow(
                    color: canSend ? Color.accentViolet.opacity(sendHovered ? 0.5 : 0.3) : .clear,
                    radius: sendHovered ? 12 : 8, y: 2
                )
                .animation(.easeOut(duration: 0.15), value: sendHovered)
            }
            .buttonStyle(.plain)
            .onHover { sendHovered = $0 }
            .disabled(!canSend)
            .keyboardShortcut(.return, modifiers: .command)
            .animation(.easeOut(duration: 0.2), value: canSend)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
    }

    private var creditBar: some View {
        HStack(spacing: 4) {
            Image(systemName: "bolt.fill")
                .font(.system(size: 9, weight: .bold))
            Text("\(state.credits) credits")
                .font(.system(size: 11, weight: .medium, design: .rounded))
                .contentTransition(.numericText())
        }
        .foregroundStyle(.white.opacity(0.25))
        .padding(.bottom, 10)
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
