import SwiftUI

enum GlassButtonStyle {
    case primary
    case secondary
}

struct GlassButton: View {
    let title: String
    var icon: String? = nil
    var style: GlassButtonStyle = .primary
    let action: () -> Void

    @State private var isHovering = false
    @State private var isPressed = false

    private var background: Color {
        switch style {
        case .primary:
            Color(red: 0, green: 0.478, blue: 1).opacity(0.8)
        case .secondary:
            Color.white.opacity(0.1)
        }
    }

    var body: some View {
        Button(action: action) {
            HStack(spacing: 5) {
                if let icon {
                    Image(systemName: icon)
                        .font(.system(size: 12, weight: .medium))
                }
                Text(title)
                    .font(.system(size: 13, weight: .medium))
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 14)
            .padding(.vertical, 7)
            .background(background)
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .overlay(
                RoundedRectangle(cornerRadius: 10)
                    .stroke(Color.white.opacity(0.15), lineWidth: 0.5)
            )
            .brightness(isHovering ? 0.1 : 0)
            .scaleEffect(isPressed ? 0.97 : 1.0)
            .animation(.spring(response: 0.35, dampingFraction: 0.8), value: isPressed)
        }
        .buttonStyle(.plain)
        .onHover { hovering in
            isHovering = hovering
        }
        .simultaneousGesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in isPressed = true }
                .onEnded { _ in isPressed = false }
        )
    }
}
