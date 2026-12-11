import SwiftUI

@MainActor
struct CompactView: View {
    let state: AppState
    let onExpand: () -> Void

    @State private var glowOpacity: Double = 0.3
    @State private var isHovering = false

    var body: some View {
        Button(action: onExpand) {
            HStack(spacing: 10) {
                Image(systemName: "sparkles")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(
                        LinearGradient(
                            colors: [.accentBlue, .accentViolet],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )

                Text("Ask anything\u{2026}")
                    .font(.system(size: 13, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.4))

                Spacer()

                HStack(spacing: 4) {
                    Image(systemName: "bolt.fill")
                        .font(.system(size: 9, weight: .bold))
                    Text("\(state.credits)")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                }
                .foregroundStyle(.white.opacity(0.9))
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(
                    LinearGradient(
                        colors: [.accentViolet.opacity(0.4), .accentBlue.opacity(0.3)],
                        startPoint: .leading,
                        endPoint: .trailing
                    )
                )
                .clipShape(Capsule())
                .overlay(
                    Capsule().stroke(Color.white.opacity(0.15), lineWidth: 0.5)
                )
            }
            .padding(.horizontal, 16)
            .frame(width: 240, height: 44)
            .background(.ultraThinMaterial)
            .clipShape(Capsule())
            .overlay(
                Capsule()
                    .strokeBorder(
                        state.isLDBDetected
                            ? AnyShapeStyle(
                                LinearGradient(
                                    colors: [
                                        Color(hex: "34D399").opacity(glowOpacity),
                                        Color(hex: "10B981").opacity(glowOpacity * 0.6),
                                    ],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                )
                            )
                            : AnyShapeStyle(
                                LinearGradient(
                                    colors: [
                                        Color.white.opacity(isHovering ? 0.2 : 0.12),
                                        Color.white.opacity(isHovering ? 0.1 : 0.06),
                                    ],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            ),
                        lineWidth: state.isLDBDetected ? 1 : 0.5
                    )
            )
            .shadow(
                color: state.isLDBDetected
                    ? Color(hex: "10B981").opacity(0.3)
                    : Color.glassShadow,
                radius: state.isLDBDetected ? 20 : 15,
                y: 5
            )
            .scaleEffect(isHovering ? 1.02 : 1.0)
            .animation(.spring(response: 0.3, dampingFraction: 0.8), value: isHovering)
        }
        .buttonStyle(.plain)
        .onHover { hovering in isHovering = hovering }
        .onChange(of: state.isLDBDetected) { _, detected in
            if detected {
                withAnimation(.easeInOut(duration: 2).repeatForever(autoreverses: true)) {
                    glowOpacity = 0.8
                }
            } else {
                withAnimation(.easeInOut(duration: 0.3)) {
                    glowOpacity = 0.3
                }
            }
        }
        .onAppear {
            if state.isLDBDetected {
                withAnimation(.easeInOut(duration: 2).repeatForever(autoreverses: true)) {
                    glowOpacity = 0.8
                }
            }
        }
    }
}
