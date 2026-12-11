import SwiftUI

struct TypingIndicator: View {
    @State private var animating = false

    private let dotSize: CGFloat = 6
    private let dotSpacing: CGFloat = 4
    private let dotColor = Color(red: 0.345, green: 0.337, blue: 0.839).opacity(0.6)

    var body: some View {
        HStack(spacing: dotSpacing) {
            ForEach(0..<3, id: \.self) { index in
                Circle()
                    .fill(dotColor)
                    .frame(width: dotSize, height: dotSize)
                    .scaleEffect(animating ? 1.0 : 0.5)
                    .animation(
                        .easeInOut(duration: 0.6)
                            .repeatForever(autoreverses: true)
                            .delay(Double(index) * 0.15),
                        value: animating
                    )
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(Color.white.opacity(0.06))
        .clipShape(Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.15), lineWidth: 0.5))
        .onAppear {
            animating = true
        }
    }
}
