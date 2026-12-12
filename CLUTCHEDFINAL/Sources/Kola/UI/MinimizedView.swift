import SwiftUI

@MainActor
struct MinimizedView: View {
    let onRestore: () -> Void

    @State private var isHovered = false
    @State private var pulseScale: CGFloat = 1.0
    @State private var rotation: Double = 0

    var body: some View {
        Button(action: onRestore) {
            ZStack {
                Circle()
                    .fill(
                        AngularGradient(
                            colors: [
                                .accentBlue.opacity(0.6),
                                .accentViolet.opacity(0.4),
                                .accentFuchsia.opacity(0.3),
                                .accentBlue.opacity(0.6),
                            ],
                            center: .center
                        )
                    )
                    .frame(width: 14, height: 14)
                    .blur(radius: isHovered ? 4 : 2)
                    .rotationEffect(.degrees(rotation))

                Circle()
                    .fill(
                        LinearGradient(
                            colors: [.accentBlue.opacity(0.8), .accentViolet.opacity(0.6)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: 10, height: 10)
                    .overlay(
                        Circle().stroke(Color.white.opacity(0.3), lineWidth: 0.5)
                    )
            }
            .scaleEffect(isHovered ? 1.4 : pulseScale)
            .animation(.spring(response: 0.3, dampingFraction: 0.7), value: isHovered)
        }
        .buttonStyle(.plain)
        .frame(width: 44, height: 44)
        .contentShape(Circle())
        .help("Clutched AI")
        .onHover { hovering in isHovered = hovering }
        .onAppear {
            withAnimation(.easeInOut(duration: 2.5).repeatForever(autoreverses: true)) {
                pulseScale = 1.15
            }
            withAnimation(.linear(duration: 6).repeatForever(autoreverses: false)) {
                rotation = 360
            }
        }
    }
}
