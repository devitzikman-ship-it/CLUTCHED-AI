import SwiftUI

@MainActor
struct WelcomeView: View {
    let state: AppState
    let onComplete: () -> Void

    @State private var displayedText = ""
    @State private var showSubtitle = false
    @State private var showLogo = false
    @State private var showProgress = false
    @State private var progress: CGFloat = 0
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
                BrandLogo(size: 56, glowRadius: 18, glowOpacity: 0.4)
                    .transition(.scale(scale: 0.8).combined(with: .opacity))
            }

            VStack(spacing: 10) {
                Text(displayedText)
                    .font(.system(size: 22, weight: .bold, design: .rounded))
                    .foregroundStyle(.white)
                    .frame(minHeight: 30)

                if showSubtitle {
                    Text("Ready when you are.")
                        .font(.system(size: 14, weight: .medium, design: .rounded))
                        .foregroundStyle(.white.opacity(0.35))
                        .transition(.opacity.combined(with: .offset(y: 4)))
                }
            }

            if showProgress {
                VStack(spacing: 6) {
                    ZStack(alignment: .leading) {
                        RoundedRectangle(cornerRadius: 3, style: .continuous)
                            .fill(Color.white.opacity(0.08))
                            .frame(height: 4)

                        RoundedRectangle(cornerRadius: 3, style: .continuous)
                            .fill(
                                LinearGradient(
                                    colors: [.accentViolet, .accentBlue],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                )
                            )
                            .frame(width: max(0, 200 * progress), height: 4)
                            .animation(.easeInOut(duration: 0.3), value: progress)
                    }
                    .frame(width: 200)

                    Text("Loading\u{2026}")
                        .font(.system(size: 11, weight: .medium, design: .rounded))
                        .foregroundStyle(.white.opacity(0.2))
                }
                .transition(.opacity)
            }

            Spacer()
        }
        .frame(width: 360, height: 280)
        .panelBackground()
        .opacity(dismissed ? 0 : 1)
        .scaleEffect(dismissed ? 0.92 : 1)
        .blur(radius: dismissed ? 6 : 0)
        .animation(.easeInOut(duration: 0.4), value: dismissed)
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
                    try? await Task.sleep(for: .milliseconds(400))
                    withAnimation(.easeOut(duration: 0.3)) {
                        showSubtitle = true
                    }
                    try? await Task.sleep(for: .milliseconds(300))
                    withAnimation(.easeOut(duration: 0.2)) {
                        showProgress = true
                    }
                    for step in stride(from: 0.0, through: 1.0, by: 0.1) {
                        try? await Task.sleep(for: .milliseconds(80))
                        progress = CGFloat(step)
                    }
                    progress = 1.0
                    try? await Task.sleep(for: .milliseconds(400))
                    dismissed = true
                    try? await Task.sleep(for: .milliseconds(450))
                    onComplete()
                }
            }
        }
    }

}
