import SwiftUI

struct ModeToggle: View {
    @Binding var selection: ModelTier

    @Namespace private var toggleNamespace

    private let accentBlue = Color(red: 0, green: 0.478, blue: 1)

    var body: some View {
        HStack(spacing: 0) {
            segment(tier: .fast, label: "Fast · 1cr")
            segment(tier: .smart, label: "Smart · 3cr")
        }
        .frame(width: 160, height: 28)
        .background(Color.white.opacity(0.06))
        .clipShape(Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.15), lineWidth: 0.5))
    }

    private func segment(tier: ModelTier, label: String) -> some View {
        Button {
            withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                selection = tier
            }
        } label: {
            Text(label)
                .font(.system(size: 11, weight: .medium))
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background {
                    if selection == tier {
                        Capsule()
                            .fill(accentBlue)
                            .matchedGeometryEffect(id: "selector", in: toggleNamespace)
                    }
                }
        }
        .buttonStyle(.plain)
    }
}
