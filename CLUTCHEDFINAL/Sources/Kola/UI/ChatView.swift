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
    @State private var screenshotHovered = false
    @FocusState private var inputFocused: Bool

    var body: some View {
        VStack(spacing: 0) {
            topBar
            divider
            chatArea
            divider
            inputBar
            bottomBar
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

    // MARK: - Top Bar

    private var topBar: some View {
        ZStack {
            ModeToggle(selection: Binding(
                get: { state.selectedTier },
                set: { state.selectedTier = $0 }
            ))

            HStack {
                Spacer()

                HStack(spacing: 6) {
                    Button(action: onMinimize) {
                        Image(systemName: "chevron.down")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(.white.opacity(minimizeHovered ? 0.6 : 0.35))
                            .frame(width: 26, height: 26)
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
                                    colors: [
                                        .accentViolet.opacity(dotHovered ? 0.9 : 0.6),
                                        .accentBlue.opacity(dotHovered ? 0.7 : 0.4),
                                    ],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                            .frame(width: dotHovered ? 10 : 8, height: dotHovered ? 10 : 8)
                            .animation(.easeOut(duration: 0.15), value: dotHovered)
                            .frame(width: 26, height: 26)
                            .contentShape(Circle())
                    }
                    .buttonStyle(.plain)
                    .onHover { dotHovered = $0 }
                }
            }
        }
        .padding(.horizontal, 14)
        .frame(height: 48)
    }

    // MARK: - Chat Area

    private var chatArea: some View {
        ScrollViewReader { proxy in
            ScrollView {
                if state.messages.isEmpty {
                    emptyState
                } else {
                    LazyVStack(spacing: 10) {
                        ForEach(state.messages) { message in
                            if message.role == .assistant && message.content.isEmpty && state.isStreaming {
                                EmptyView()
                            } else {
                                MessageBubble(bubble: message)
                                    .id(message.id)
                            }
                        }

                        if state.isStreaming {
                            HStack {
                                TypingIndicator()
                                Spacer()
                            }
                            .padding(.horizontal, 4)
                            .id("typing")
                        }

                        if let error = state.errorMessage {
                            errorBubble(error)
                                .id("error")
                        }
                    }
                    .padding(16)
                }
            }
            .onChange(of: state.messages.count) { _, _ in
                scrollToBottom(proxy)
            }
            .onChange(of: state.isStreaming) { _, streaming in
                scrollToBottom(proxy)
            }
            .onChange(of: state.errorMessage) { _, err in
                if err != nil { scrollToBottom(proxy) }
            }
            .onChange(of: state.messages.last?.content) { _, _ in
                scrollToBottom(proxy)
            }
        }
    }

    private func scrollToBottom(_ proxy: ScrollViewProxy) {
        withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
            if state.errorMessage != nil {
                proxy.scrollTo("error", anchor: .bottom)
            } else if state.isStreaming {
                proxy.scrollTo("typing", anchor: .bottom)
            } else if let last = state.messages.last {
                proxy.scrollTo(last.id, anchor: .bottom)
            }
        }
    }

    private func errorBubble(_ text: String) -> some View {
        HStack {
            HStack(spacing: 6) {
                Image(systemName: "exclamationmark.triangle.fill")
                    .font(.system(size: 10, weight: .bold))
                Text(text)
                    .font(.system(size: 12, weight: .medium, design: .rounded))
                    .lineLimit(3)
            }
            .foregroundStyle(Color.errorRed)
            .padding(.horizontal, 12)
            .padding(.vertical, 9)
            .background(Color.errorRed.opacity(0.08))
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(Color.errorRed.opacity(0.15), lineWidth: 0.5)
            )
            Spacer()
        }
    }

    private var emptyState: some View {
        VStack(spacing: 16) {
            Spacer()

            BrandLogo(size: 48, glowRadius: 20, glowOpacity: 0.3, rotating: false)

            VStack(spacing: 6) {
                Text("What do you need help with?")
                    .font(.system(size: 14, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.35))

                Text("Press \(HotkeySettings.shared.displayString) to toggle")
                    .font(.system(size: 11, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.2))
            }

            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(.top, 40)
    }

    // MARK: - Input Bar

    private var inputBar: some View {
        HStack(spacing: 8) {
            Button(action: takeScreenshot) {
                Image(systemName: "camera.viewfinder")
                    .font(.system(size: 14, weight: .medium))
                    .foregroundStyle(.white.opacity(screenshotHovered ? 0.6 : 0.3))
                    .frame(width: 32, height: 32)
                    .background(Color.white.opacity(screenshotHovered ? 0.08 : 0.04))
                    .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .stroke(Color.white.opacity(screenshotHovered ? 0.15 : 0.08), lineWidth: 0.5)
                    )
                    .animation(.easeOut(duration: 0.15), value: screenshotHovered)
            }
            .buttonStyle(.plain)
            .onHover { screenshotHovered = $0 }
            .help("Screenshot page")

            TextField("Message\u{2026}", text: $inputText, axis: .vertical)
                .textFieldStyle(.plain)
                .font(.system(size: 13, design: .rounded))
                .lineLimit(1...4)
                .focused($inputFocused)
                .onSubmit { sendMessage() }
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
            .animation(.easeOut(duration: 0.2), value: canSend)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
    }

    // MARK: - Bottom Bar

    private var bottomBar: some View {
        HStack {
            Spacer()
            HStack(spacing: 3) {
                hotkeyChip("\u{21E7}")
                hotkeyChip("Space")
                Text("or")
                    .font(.system(size: 10, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.12))
                    .padding(.horizontal, 1)
                hotkeyChip("\u{2193}")
                Text("to hide")
                    .font(.system(size: 10, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.15))
                    .padding(.leading, 2)
            }
            Spacer()
        }
        .padding(.horizontal, 16)
        .padding(.bottom, 10)
        .padding(.top, 2)
    }

    private func hotkeyChip(_ text: String) -> some View {
        Text(text)
            .font(.system(size: 10, weight: .semibold, design: .rounded))
            .foregroundStyle(.white.opacity(0.4))
            .padding(.horizontal, 5)
            .padding(.vertical, 2)
            .background(Color.white.opacity(0.08))
            .clipShape(RoundedRectangle(cornerRadius: 4, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 4, style: .continuous)
                    .stroke(Color.white.opacity(0.1), lineWidth: 0.5)
            )
    }

    // MARK: - Actions

    private var canSend: Bool {
        !inputText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !state.isStreaming
    }

    private func sendMessage() {
        let text = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !state.isStreaming else { return }
        inputText = ""
        state.errorMessage = nil
        Task {
            await ChatEngine.shared.send(message: text)
        }
    }

    private func takeScreenshot() {
        Task {
            guard let screen = NSScreen.main else { return }
            guard CGPreflightScreenCaptureAccess() else {
                CGRequestScreenCaptureAccess()
                state.errorMessage = "Grant Screen Recording permission in System Settings, then try again."
                return
            }
            let cgImage = CGWindowListCreateImage(
                screen.frame,
                .optionOnScreenBelowWindow,
                CGWindowID(0),
                [.boundsIgnoreFraming, .nominalResolution]
            )
            guard let cgImage else {
                state.errorMessage = "Could not capture screen."
                return
            }
            let bitmap = NSBitmapImageRep(cgImage: cgImage)
            guard let jpegData = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.6]) else {
                state.errorMessage = "Could not encode screenshot."
                return
            }
            let base64 = jpegData.base64EncodedString()
            let prompt = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
            let text = prompt.isEmpty
                ? "Look at this screenshot and help me with what you see. Answer any visible questions."
                : prompt
            inputText = ""
            state.errorMessage = nil
            await ChatEngine.shared.send(message: text, imageBase64: base64)
        }
    }
}
