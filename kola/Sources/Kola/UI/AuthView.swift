import SwiftUI

@MainActor
struct AuthView: View {
    let state: AppState

    @State private var email = ""
    @State private var password = ""
    @State private var isSignUp = false
    @State private var isLoading = false
    @State private var errorText: String?
    @State private var magicLinkSent = false
    @State private var shakeCount = 0
    @State private var logoRotation: Double = 0
    @State private var logoBreath: CGFloat = 1.0
    @State private var showContent = false
    @FocusState private var focusedField: Field?

    private enum Field: Hashable { case email, password }

    var body: some View {
        VStack(spacing: 0) {
            logo.padding(.top, 36).staggerIn(0)
            branding.padding(.top, 10).padding(.bottom, 28).staggerIn(1)

            Group {
                if magicLinkSent {
                    magicLinkConfirmation
                        .transition(.asymmetric(
                            insertion: .move(edge: .trailing).combined(with: .opacity),
                            removal: .move(edge: .leading).combined(with: .opacity)
                        ))
                } else {
                    formContent
                        .transition(.asymmetric(
                            insertion: .move(edge: .leading).combined(with: .opacity),
                            removal: .move(edge: .trailing).combined(with: .opacity)
                        ))
                }
            }
            .staggerIn(2)
        }
        .padding(.horizontal, 32)
        .padding(.bottom, 36)
        .frame(width: 340)
        .panelBackground()
        .shake(trigger: shakeCount)
        .opacity(showContent ? 1 : 0)
        .scaleEffect(showContent ? 1 : 0.92)
        .onAppear {
            withAnimation(.spring(response: 0.6, dampingFraction: 0.82)) {
                showContent = true
            }
            withAnimation(.linear(duration: 10).repeatForever(autoreverses: false)) {
                logoRotation = 360
            }
            withAnimation(.easeInOut(duration: 3).repeatForever(autoreverses: true)) {
                logoBreath = 1.06
            }
        }
    }

    // MARK: - Animated Logo

    private var logo: some View {
        ZStack {
            Circle()
                .fill(
                    AngularGradient(
                        colors: [
                            .accentBlue, .accentViolet, .accentFuchsia,
                            .accentViolet, .accentBlue,
                        ],
                        center: .center
                    )
                )
                .frame(width: 68, height: 68)
                .blur(radius: 18)
                .opacity(0.45)
                .rotationEffect(.degrees(logoRotation))

            Circle()
                .fill(.ultraThinMaterial)
                .frame(width: 56, height: 56)
                .overlay(
                    Circle()
                        .strokeBorder(
                            AngularGradient(
                                colors: [
                                    Color.white.opacity(0.35),
                                    Color.white.opacity(0.05),
                                    Color.white.opacity(0.25),
                                    Color.white.opacity(0.05),
                                    Color.white.opacity(0.35),
                                ],
                                center: .center
                            ),
                            lineWidth: 0.5
                        )
                        .rotationEffect(.degrees(-logoRotation))
                )
                .shadow(color: Color.accentViolet.opacity(0.2), radius: 20, y: 4)

            Image(systemName: "sparkles")
                .font(.system(size: 22, weight: .medium))
                .foregroundStyle(.white)
                .scaleEffect(logoBreath)
        }
    }

    // MARK: - Branding

    private var branding: some View {
        VStack(spacing: 6) {
            Text("Clutched AI")
                .font(.system(size: 22, weight: .bold, design: .rounded))
                .foregroundStyle(.white)

            Text(isSignUp ? "Create your account" : "Sign in to continue")
                .font(.system(size: 13, weight: .medium, design: .rounded))
                .foregroundStyle(.white.opacity(0.4))
                .contentTransition(.interpolate)
                .animation(.easeInOut(duration: 0.25), value: isSignUp)
        }
    }

    // MARK: - Form

    private var formContent: some View {
        VStack(spacing: 16) {
            VStack(spacing: 12) {
                TextField("Email address", text: $email)
                    .glassInput(focused: focusedField == .email)
                    .textContentType(.emailAddress)
                    .focused($focusedField, equals: .email)
                    .onSubmit { focusedField = .password }

                SecureField(isSignUp ? "Create a password" : "Password", text: $password)
                    .glassInput(focused: focusedField == .password)
                    .textContentType(isSignUp ? .newPassword : .password)
                    .focused($focusedField, equals: .password)
                    .onSubmit { submit() }
            }

            if let errorText {
                errorBanner(errorText)
                    .transition(.move(edge: .top).combined(with: .opacity).combined(with: .scale(scale: 0.95)))
            }

            GlassButton(
                title: isSignUp ? "Create Account" : "Sign In",
                icon: isSignUp ? "person.badge.plus" : "arrow.right",
                isLoading: isLoading,
                disabled: email.isEmpty || password.count < (isSignUp ? 6 : 1)
            ) {
                submit()
            }

            VStack(spacing: 12) {
                magicLinkButton
                toggleAuthMode
            }
            .padding(.top, 4)
        }
    }

    private func errorBanner(_ text: String) -> some View {
        HStack(spacing: 6) {
            Image(systemName: "exclamationmark.triangle.fill")
                .font(.system(size: 11, weight: .semibold))
            Text(text)
                .font(.system(size: 12, weight: .medium, design: .rounded))
                .lineLimit(2)
        }
        .foregroundStyle(Color.errorRed)
        .padding(.horizontal, 12)
        .padding(.vertical, 9)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.errorRed.opacity(0.08))
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .stroke(Color.errorRed.opacity(0.15), lineWidth: 0.5)
        )
    }

    private var magicLinkButton: some View {
        Button { sendMagicLink() } label: {
            HStack(spacing: 5) {
                Image(systemName: "link")
                    .font(.system(size: 10, weight: .bold))
                Text("Use Magic Link instead")
                    .font(.system(size: 12, weight: .semibold, design: .rounded))
            }
            .foregroundStyle(
                LinearGradient(
                    colors: [.accentBlue, .accentViolet],
                    startPoint: .leading,
                    endPoint: .trailing
                )
            )
            .opacity(email.isEmpty || isLoading ? 0.35 : 1)
        }
        .buttonStyle(SpringButton())
        .disabled(isLoading || email.isEmpty)
    }

    private var toggleAuthMode: some View {
        Button {
            withAnimation(.spring(response: 0.4, dampingFraction: 0.85)) {
                isSignUp.toggle()
                errorText = nil
                password = ""
                focusedField = .email
            }
        } label: {
            Group {
                if isSignUp {
                    Text("Already have an account? ") + Text("Sign In").bold()
                } else {
                    Text("Don\u{2019}t have an account? ") + Text("Sign Up").bold()
                }
            }
            .font(.system(size: 12, design: .rounded))
            .foregroundStyle(.white.opacity(0.35))
        }
        .buttonStyle(SpringButton())
    }

    // MARK: - Magic Link Confirmation

    private var magicLinkConfirmation: some View {
        VStack(spacing: 18) {
            successIcon

            VStack(spacing: 6) {
                Text("Check your email")
                    .font(.system(size: 17, weight: .semibold, design: .rounded))
                    .foregroundStyle(.white)

                Text("We sent a login link to\n**\(email)**")
                    .font(.system(size: 12, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.4))
                    .multilineTextAlignment(.center)
                    .lineSpacing(2)
            }

            GlassButton(
                title: "Back to Sign In",
                icon: "arrow.left",
                variant: .glass
            ) {
                withAnimation(.spring(response: 0.4, dampingFraction: 0.85)) {
                    magicLinkSent = false
                }
            }
            .padding(.top, 4)
        }
        .padding(.bottom, 8)
    }

    private var successIcon: some View {
        ZStack {
            Circle()
                .fill(
                    RadialGradient(
                        colors: [Color.successGreen.opacity(0.2), Color.clear],
                        center: .center,
                        startRadius: 0,
                        endRadius: 36
                    )
                )
                .frame(width: 72, height: 72)

            Circle()
                .fill(Color.successGreen.opacity(0.12))
                .frame(width: 52, height: 52)
                .overlay(
                    Circle().stroke(Color.successGreen.opacity(0.2), lineWidth: 0.5)
                )

            Image(systemName: "checkmark")
                .font(.system(size: 22, weight: .bold))
                .foregroundStyle(Color.successGreen)
        }
    }

    // MARK: - Actions

    private func submit() {
        guard !email.isEmpty, !password.isEmpty else { return }
        guard !isSignUp || password.count >= 6 else {
            showError("Password must be at least 6 characters.")
            return
        }
        isLoading = true
        errorText = nil
        focusedField = nil

        Task {
            do {
                if isSignUp {
                    try await AuthManager.shared.signUp(email: email, password: password)
                } else {
                    try await AuthManager.shared.login(email: email, password: password)
                }
                withAnimation(.spring(response: 0.45, dampingFraction: 0.85)) {
                    state.panelMode = .compact
                }
            } catch {
                showError(error.localizedDescription)
            }
            isLoading = false
        }
    }

    private func sendMagicLink() {
        guard !email.isEmpty else { return }
        isLoading = true
        errorText = nil

        Task {
            do {
                try await AuthManager.shared.sendMagicLink(email: email)
                withAnimation(.spring(response: 0.45, dampingFraction: 0.85)) {
                    magicLinkSent = true
                }
            } catch {
                showError(error.localizedDescription)
            }
            isLoading = false
        }
    }

    private func showError(_ message: String) {
        withAnimation(.spring(response: 0.3, dampingFraction: 0.75)) {
            errorText = message
        }
        shakeCount += 1
    }
}

// MARK: - Spring Button Style (for text links)

struct SpringButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.95 : 1.0)
            .animation(.spring(response: 0.2, dampingFraction: 0.7), value: configuration.isPressed)
    }
}
