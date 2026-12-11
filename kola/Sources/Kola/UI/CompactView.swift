import SwiftUI

@MainActor
struct CompactView: View {
    let state: AppState
    let onExpand: () -> Void

    @State private var glowOpacity: Double = 0.3

    var body: some View {
        Button(action: onExpand) {
            HStack(spacing: 10) {
                Image(systemName: "sparkles")
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(Color.accentBlue)

                Text("Ask anything...")
                    .font(.system(size: 13))
                    .foregroundStyle(.secondary)

                Spacer()

                Text("\(state.credits)")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color.accentBlue.opacity(0.4))
                    .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
            }
            .padding(.horizontal, 14)
            .frame(width: 220, height: 44)
            .background(.ultraThinMaterial)
            .clipShape(Capsule())
            .overlay(
                Capsule()
                    .stroke(
                        state.isLDBDetected
                            ? Color.green.opacity(glowOpacity)
                            : Color.glassStroke,
                        lineWidth: state.isLDBDetected ? 1 : 0.5
                    )
            )
            .shadow(color: .glassShadow, radius: 15, y: 5)
        }
        .buttonStyle(.plain)
        .onChange(of: state.isLDBDetected) { _, detected in
            if detected {
                withAnimation(.easeInOut(duration: 2).repeatForever(autoreverses: true)) {
                    glowOpacity = 0.7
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
                    glowOpacity = 0.7
                }
            }
        }
    }
}
