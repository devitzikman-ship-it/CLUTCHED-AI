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

    var body: some View {
        VStack(spacing: 0) {
            header
            if magicLinkSent {
                magicLinkConfirmation
            } else {
                formContent
            }
        }
        .padding(28)
        .frame(width: 320)
        .panelBackground()
    }

    private var header: some View {
        VStack(spacing: 8) {
            Image(systemName: "sparkles")
                .font(.system(size: 36))
                .foregroundStyle(
                    LinearGradient(
                        colors: [.accentBlue, .accentPurple],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )

            Text("Clutched AI")
                .font(.system(size: 20, weight: .semibold))

            Text("Sign in to continue")
                .font(.system(size: 13))
                .foregroundStyle(.secondary)
        }
        .padding(.bottom, 24)
    }

    private var formContent: some View {
        VStack(spacing: 14) {
            TextField("Email", text: $email)
                .textFieldStyle(.plain)
                .font(.system(size: 13))
                .padding(10)
                .background(Color.white.opacity(0.06))
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .stroke(Color.glassStroke, lineWidth: 0.5)
                )
                .textContentType(.emailAddress)

            SecureField("Password", text: $password)
                .textFieldStyle(.plain)
                .font(.system(size: 13))
                .padding(10)
                .background(Color.white.opacity(0.06))
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .stroke(Color.glassStroke, lineWidth: 0.5)
                )
                .textContentType(.password)

            if let errorText {
                Text(errorText)
                    .font(.system(size: 12))
                    .foregroundStyle(.red)
                    .multilineTextAlignment(.center)
            }

            Button(action: submit) {
                Group {
                    if isLoading {
                        ProgressView()
                            .controlSize(.small)
                    } else {
                        Text(isSignUp ? "Sign Up" : "Sign In")
                            .font(.system(size: 14, weight: .semibold))
                    }
                }
                .frame(maxWidth: .infinity)
                .frame(height: 36)
            }
            .buttonStyle(.plain)
            .foregroundStyle(.white)
            .background(Color.accentBlue)
            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
            .disabled(isLoading || email.isEmpty || password.isEmpty)
            .opacity(isLoading || email.isEmpty || password.isEmpty ? 0.5 : 1)

            Button("Use Magic Link instead") {
                sendMagicLink()
            }
            .buttonStyle(.plain)
            .font(.system(size: 12))
            .foregroundStyle(Color.accentBlue)
            .disabled(isLoading || email.isEmpty)

            Button(action: { withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) { isSignUp.toggle() } }) {
                Text(isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up")
                    .font(.system(size: 12))
                    .foregroundStyle(.secondary)
            }
            .buttonStyle(.plain)
        }
    }

    private var magicLinkConfirmation: some View {
        VStack(spacing: 12) {
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 32))
                .foregroundStyle(.green)

            Text("Check your email")
                .font(.system(size: 15, weight: .medium))

            Text("We sent a login link to \(email)")
                .font(.system(size: 12))
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)

            Button("Back to Sign In") {
                withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                    magicLinkSent = false
                }
            }
            .buttonStyle(.plain)
            .font(.system(size: 12))
            .foregroundStyle(Color.accentBlue)
            .padding(.top, 8)
        }
    }

    private func submit() {
        guard !email.isEmpty, !password.isEmpty else { return }
        isLoading = true
        errorText = nil

        Task {
            do {
                if isSignUp {
                    try await AuthManager.shared.signUp(email: email, password: password)
                } else {
                    try await AuthManager.shared.login(email: email, password: password)
                }
                withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                    state.panelMode = .compact
                }
            } catch {
                errorText = error.localizedDescription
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
                withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                    magicLinkSent = true
                }
            } catch {
                errorText = error.localizedDescription
            }
            isLoading = false
        }
    }
}
