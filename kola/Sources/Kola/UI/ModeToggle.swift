import SwiftUI

struct ModeToggle: View {
    @Binding var selection: ModelTier

    @Namespace private var toggleNamespace
    @State private var hoveredTier: ModelTier?

    var body: some View {
        HStack(spacing: 0) {
            segment(tier: .fast, label: "Fast", icon: "hare.fill")
            segment(tier: .smart, label: "Smart", icon: "brain.head.profile")
        }
        .frame(width: 170, height: 30)
        .background(Color.white.opacity(0.05))
        .clipShape(Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.1), lineWidth: 0.5))
    }

    private func segment(tier: ModelTier, label: String, icon: String) -> some View {
        let isSelected = selection == tier
        let isHovered = hoveredTier == tier && !isSelected

        return Button {
            withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                selection = tier
            }
        } label: {
            HStack(spacing: 4) {
                Image(systemName: icon)
                    .font(.system(size: 10, weight: .semibold))
                Text(label)
                    .font(.system(size: 11, weight: .semibold, design: .rounded))
            }
            .foregroundStyle(.white.opacity(isSelected ? 1 : isHovered ? 0.6 : 0.4))
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background {
                if isSelected {
                    Capsule()
                        .fill(
                            LinearGradient(
                                colors: [.accentBlue.opacity(0.8), .accentViolet.opacity(0.6)],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                        .overlay(
                            Capsule().stroke(Color.white.opacity(0.15), lineWidth: 0.5)
                        )
                        .shadow(color: Color.accentViolet.opacity(0.3), radius: 8, y: 2)
                        .matchedGeometryEffect(id: "selector", in: toggleNamespace)
                }
            }
        }
        .buttonStyle(.plain)
        .onHover { hovering in
            withAnimation(.easeInOut(duration: 0.15)) {
                hoveredTier = hovering ? tier : nil
            }
        }
    }
}
