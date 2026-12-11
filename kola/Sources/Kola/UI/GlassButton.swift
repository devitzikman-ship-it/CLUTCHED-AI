import SwiftUI

enum GlassButtonVariant {
    case accent
    case glass
}

struct GlassButton: View {
    let title: String
    var icon: String? = nil
    var variant: GlassButtonVariant = .accent
    var isLoading: Bool = false
    var disabled: Bool = false
    let action: () -> Void

    @State private var isHovering = false
    @State private var isPressed = false
    @State private var loadingRotation: Double = 0

    private var isDisabled: Bool { disabled || isLoading }

    var body: some View {
        Button(action: {
            guard !isDisabled else { return }
            action()
        }) {
            HStack(spacing: 7) {
                if isLoading {
                    loadingSpinner
                } else {
                    if let icon {
                        Image(systemName: icon)
                            .font(.system(size: 12, weight: .bold))
                            .transition(.scale.combined(with: .opacity))
                    }
                    Text(title)
                        .font(.system(size: 14, weight: .semibold, design: .rounded))
                        .transition(.opacity)
                }
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .frame(height: 44)
            .background { buttonBackground }
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .strokeBorder(buttonStroke, lineWidth: 0.5)
            )
            .shadow(color: buttonShadow, radius: shadowRadius, y: 4)
            .opacity(isDisabled && !isLoading ? 0.4 : 1)
            .scaleEffect(isPressed ? 0.965 : isHovering ? 1.01 : 1.0)
            .brightness(isHovering && !isDisabled ? 0.05 : 0)
            .animation(.spring(response: 0.2, dampingFraction: 0.7), value: isPressed)
            .animation(.spring(response: 0.3, dampingFraction: 0.8), value: isHovering)
            .animation(.easeOut(duration: 0.2), value: isLoading)
        }
        .buttonStyle(.plain)
        .disabled(isDisabled)
        .onHover { hovering in isHovering = hovering }
        .simultaneousGesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in if !isDisabled { isPressed = true } }
                .onEnded { _ in isPressed = false }
        )
    }

    private var loadingSpinner: some View {
        Circle()
            .trim(from: 0, to: 0.7)
            .stroke(Color.white.opacity(0.9), lineWidth: 2)
            .frame(width: 16, height: 16)
            .rotationEffect(.degrees(loadingRotation))
            .onAppear {
                withAnimation(.linear(duration: 0.8).repeatForever(autoreverses: false)) {
                    loadingRotation = 360
                }
            }
    }

    @ViewBuilder
    private var buttonBackground: some View {
        switch variant {
        case .accent:
            ZStack {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(LinearGradient.brandAccent)

                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(
                        LinearGradient(
                            colors: [Color.white.opacity(0.15), Color.clear],
                            startPoint: .top,
                            endPoint: .center
                        )
                    )
            }
        case .glass:
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(Color.white.opacity(isHovering ? 0.1 : 0.07))
        }
    }

    private var buttonStroke: some ShapeStyle {
        switch variant {
        case .accent:
            AnyShapeStyle(Color.white.opacity(0.25))
        case .glass:
            AnyShapeStyle(Color.glassStroke)
        }
    }

    private var buttonShadow: Color {
        switch variant {
        case .accent:
            Color.accentViolet.opacity(isHovering ? 0.4 : 0.25)
        case .glass:
            Color.clear
        }
    }

    private var shadowRadius: CGFloat {
        variant == .accent ? (isHovering ? 20 : 12) : 0
    }
}
