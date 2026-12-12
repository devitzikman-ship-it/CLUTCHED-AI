import SwiftUI

struct TypingIndicator: View {
    @State private var animating = false

    private let dotSize: CGFloat = 6

    var body: some View {
        HStack(spacing: 5) {
            ForEach(0..<3, id: \.self) { index in
                Circle()
                    .fill(
                        LinearGradient(
                            colors: [
                                Color.accentViolet.opacity(0.7),
                                Color.accentBlue.opacity(0.5),
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: dotSize, height: dotSize)
                    .scaleEffect(animating ? 1.0 : 0.5)
                    .opacity(animating ? 1 : 0.4)
                    .animation(
                        .easeInOut(duration: 0.6)
                            .repeatForever(autoreverses: true)
                            .delay(Double(index) * 0.15),
                        value: animating
                    )
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(Color.accentViolet.opacity(0.06))
        .clipShape(Capsule())
        .overlay(
            Capsule().stroke(Color.accentViolet.opacity(0.1), lineWidth: 0.5)
        )
        .onAppear { animating = true }
    }
}
