import SwiftUI

struct ModeToggle: View {
    @Binding var selection: ModelTier

    @Namespace private var toggleNamespace

    var body: some View {
        HStack(spacing: 0) {
            segment(tier: .fast, label: "Fast", credit: "1cr")
            segment(tier: .smart, label: "Smart", credit: "3cr")
        }
        .frame(width: 170, height: 30)
        .background(Color.white.opacity(0.05))
        .clipShape(Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.1), lineWidth: 0.5))
    }

    private func segment(tier: ModelTier, label: String, credit: String) -> some View {
        Button {
            withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                selection = tier
            }
        } label: {
            HStack(spacing: 4) {
                Text(label)
                    .font(.system(size: 11, weight: .semibold, design: .rounded))
                Text(credit)
                    .font(.system(size: 10, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(selection == tier ? 0.7 : 0.3))
            }
            .foregroundStyle(.white.opacity(selection == tier ? 1 : 0.4))
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background {
                if selection == tier {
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
    }
}
