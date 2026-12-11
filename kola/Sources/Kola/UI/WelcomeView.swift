import SwiftUI

@MainActor
struct WelcomeView: View {
    let state: AppState
    let onComplete: () -> Void

    @State private var displayedText = ""
    @State private var showSubtitle = false
    @State private var showLogo = false
    @State private var dismissed = false

    private var greeting: String {
        let name = AuthManager.shared.firstName ?? "there"
        let hour = Calendar.current.component(.hour, from: Date())
        let timeGreeting: String
        switch hour {
        case 0..<5: timeGreeting = "Burning the midnight oil"
        case 5..<12: timeGreeting = "Good morning"
        case 12..<17: timeGreeting = "Good afternoon"
        case 17..<22: timeGreeting = "Good evening"
        default: timeGreeting = "Late night grind"
        }
        return "\(timeGreeting), \(name)."
    }

    var body: some View {
        VStack(spacing: 20) {
            Spacer()

            if showLogo {
                BrandLogo(size: 44, glowRadius: 14, glowOpacity: 0.4)
                    .transition(.scale(scale: 0.8).combined(with: .opacity))
            }

            VStack(spacing: 8) {
                Text(displayedText)
                    .font(.system(size: 20, weight: .bold, design: .rounded))
                    .foregroundStyle(.white)
                    .frame(minHeight: 28)

                if showSubtitle {
                    Text("Ready when you are.")
                        .font(.system(size: 13, weight: .medium, design: .rounded))
                        .foregroundStyle(.white.opacity(0.35))
                        .transition(.opacity.combined(with: .offset(y: 4)))
                }
            }

            Spacer()
        }
        .frame(width: 300, height: 200)
        .panelBackground()
        .opacity(dismissed ? 0 : 1)
        .scaleEffect(dismissed ? 0.95 : 1)
        .blur(radius: dismissed ? 4 : 0)
        .onAppear { startSequence() }
    }

    private func startSequence() {
        withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) {
            showLogo = true
        }

        let fullText = greeting
        Task {
            try? await Task.sleep(for: .milliseconds(400))
            for (i, char) in fullText.enumerated() {
                displayedText.append(char)
                let delay: UInt64 = char == "," ? 120 : char == "." ? 80 : UInt64.random(in: 25...50)
                try? await Task.sleep(for: .milliseconds(delay))
                if i == fullText.count - 1 {
                    try? await Task.sleep(for: .milliseconds(500))
                    withAnimation(.easeOut(duration: 0.3)) {
                        showSubtitle = true
                    }
                    try? await Task.sleep(for: .milliseconds(1200))
                    withAnimation(.spring(response: 0.4, dampingFraction: 0.85)) {
                        dismissed = true
                    }
                    try? await Task.sleep(for: .milliseconds(350))
                    onComplete()
                }
            }
        }
    }

}
