import SwiftUI

@MainActor
struct MinimizedView: View {
    let onRestore: () -> Void

    @State private var isHovered = false
    @State private var pulseScale: CGFloat = 1.0

    var body: some View {
        Button(action: onRestore) {
            Circle()
                .fill(Color.accentBlue.opacity(0.6))
                .frame(width: 12, height: 12)
                .scaleEffect(isHovered ? 1.33 : pulseScale)
                .animation(.spring(response: 0.35, dampingFraction: 0.8), value: isHovered)
        }
        .buttonStyle(.plain)
        .help("Clutched AI")
        .onHover { hovering in
            isHovered = hovering
        }
        .onAppear {
            withAnimation(.easeInOut(duration: 2).repeatForever(autoreverses: true)) {
                pulseScale = 1.1
            }
        }
    }
}
