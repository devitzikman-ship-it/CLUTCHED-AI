import SwiftUI

// MARK: - Design Tokens

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&int)
        let r, g, b, a: UInt64
        switch cleaned.count {
        case 6:
            (r, g, b, a) = ((int >> 16) & 0xFF, (int >> 8) & 0xFF, int & 0xFF, 255)
        case 8:
            (r, g, b, a) = ((int >> 24) & 0xFF, (int >> 16) & 0xFF, (int >> 8) & 0xFF, int & 0xFF)
        default:
            (r, g, b, a) = (0, 0, 0, 255)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }

    static let accentBlue = Color(hex: "007AFF")
    static let accentPurple = Color(hex: "5856D6")
    static let accentViolet = Color(hex: "8B5CF6")
    static let accentIndigo = Color(hex: "6366F1")
    static let accentFuchsia = Color(hex: "D946EF")
    static let successGreen = Color(hex: "34D399")
    static let errorRed = Color(hex: "FF6B6B")
    static let glassStroke = Color.white.opacity(0.12)
    static let glassFill = Color.white.opacity(0.04)
    static let glassFillHover = Color.white.opacity(0.07)
    static let glassShadow = Color.black.opacity(0.45)
    static let inputBg = Color.white.opacity(0.05)
    static let inputBgFocused = Color.white.opacity(0.08)
}

// MARK: - Shared Gradients

extension LinearGradient {
    static let brandAccent = LinearGradient(
        colors: [.accentBlue, .accentViolet, .accentFuchsia],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )

    static let subtleBrand = LinearGradient(
        colors: [.accentBlue.opacity(0.6), .accentViolet.opacity(0.5)],
        startPoint: .leading,
        endPoint: .trailing
    )

    static let panelGlow = LinearGradient(
        colors: [
            Color.accentViolet.opacity(0.15),
            Color.accentBlue.opacity(0.05),
            Color.clear,
        ],
        startPoint: .top,
        endPoint: .bottom
    )

    static let topHighlight = LinearGradient(
        colors: [Color.white.opacity(0.2), Color.white.opacity(0.06), Color.white.opacity(0.02)],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )
}

// MARK: - Shake Effect (error feedback)

struct ShakeEffect: GeometryEffect {
    var amount: CGFloat = 8
    var shakesPerUnit: CGFloat = 3
    var animatableData: CGFloat

    func effectValue(size: CGSize) -> ProjectionTransform {
        let translation = amount * sin(animatableData * .pi * shakesPerUnit)
        return ProjectionTransform(CGAffineTransform(translationX: translation, y: 0))
    }
}

extension View {
    func shake(trigger: Int) -> some View {
        modifier(ShakeModifier(trigger: trigger))
    }
}

private struct ShakeModifier: ViewModifier {
    let trigger: Int
    @State private var shakeCount: CGFloat = 0

    func body(content: Content) -> some View {
        content
            .modifier(ShakeEffect(animatableData: shakeCount))
            .onChange(of: trigger) { _, _ in
                withAnimation(.spring(response: 0.25, dampingFraction: 0.3)) {
                    shakeCount += 1
                }
            }
    }
}

// MARK: - Hover Scale

struct HoverScale: ViewModifier {
    var scale: CGFloat = 1.02
    @State private var isHovering = false

    func body(content: Content) -> some View {
        content
            .scaleEffect(isHovering ? scale : 1.0)
            .animation(.spring(response: 0.3, dampingFraction: 0.75), value: isHovering)
            .onHover { hovering in isHovering = hovering }
    }
}

extension View {
    func hoverScale(_ scale: CGFloat = 1.02) -> some View {
        modifier(HoverScale(scale: scale))
    }
}

// MARK: - Glass Input Field

struct GlassInputStyle: ViewModifier {
    let isFocused: Bool

    func body(content: Content) -> some View {
        content
            .textFieldStyle(.plain)
            .font(.system(size: 13, weight: .regular, design: .rounded))
            .padding(.horizontal, 14)
            .padding(.vertical, 11)
            .background {
                ZStack {
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .fill(isFocused ? Color.inputBgFocused : Color.inputBg)

                    if isFocused {
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .fill(
                                LinearGradient(
                                    colors: [Color.accentViolet.opacity(0.04), Color.clear],
                                    startPoint: .top,
                                    endPoint: .bottom
                                )
                            )
                    }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 10, style: .continuous)
                    .stroke(
                        isFocused
                            ? AnyShapeStyle(LinearGradient.subtleBrand)
                            : AnyShapeStyle(Color.glassStroke),
                        lineWidth: isFocused ? 1 : 0.5
                    )
            )
            .shadow(
                color: isFocused ? Color.accentViolet.opacity(0.12) : .clear,
                radius: 12, y: 2
            )
            .animation(.spring(response: 0.3, dampingFraction: 0.8), value: isFocused)
    }
}

extension View {
    func glassInput(focused: Bool) -> some View {
        modifier(GlassInputStyle(isFocused: focused))
    }
}

// MARK: - Glass Card

struct GlassCard: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background(.ultraThinMaterial)
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .stroke(LinearGradient.topHighlight, lineWidth: 0.5)
            )
            .shadow(color: .glassShadow, radius: 20, y: 8)
    }
}

// MARK: - Panel Background

struct PanelBackground: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background {
                ZStack {
                    RoundedRectangle(cornerRadius: 20, style: .continuous)
                        .fill(.ultraThinMaterial)

                    RoundedRectangle(cornerRadius: 20, style: .continuous)
                        .fill(LinearGradient.panelGlow)

                    VStack {
                        RoundedRectangle(cornerRadius: 20, style: .continuous)
                            .fill(Color.white.opacity(0.03))
                            .frame(height: 80)
                            .mask(
                                LinearGradient(
                                    colors: [.white, .clear],
                                    startPoint: .top,
                                    endPoint: .bottom
                                )
                            )
                        Spacer()
                    }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .strokeBorder(LinearGradient.topHighlight, lineWidth: 0.5)
            )
            .shadow(color: Color.black.opacity(0.5), radius: 40, y: 16)
            .shadow(color: Color.accentViolet.opacity(0.06), radius: 60, y: 20)
    }
}

extension View {
    func glassCard() -> some View { modifier(GlassCard()) }
    func panelBackground() -> some View { modifier(PanelBackground()) }
}

// MARK: - Brand Logo

struct BrandLogo: View {
    var size: CGFloat = 44
    var glowRadius: CGFloat = 14
    var glowOpacity: Double = 0.4
    var rotating: Bool = true

    @State private var rotation: Double = 0

    var body: some View {
        ZStack {
            Circle()
                .fill(
                    AngularGradient(
                        colors: [
                            .accentBlue, .accentViolet, .accentFuchsia,
                            .accentViolet, .accentBlue,
                        ],
                        center: .center
                    )
                )
                .frame(width: size * 1.2, height: size * 1.2)
                .blur(radius: glowRadius)
                .opacity(glowOpacity)
                .rotationEffect(.degrees(rotation))

            if let url = Bundle.module.url(forResource: "logo-128", withExtension: "png"),
               let nsImage = NSImage(contentsOf: url) {
                Image(nsImage: nsImage)
                    .resizable()
                    .interpolation(.high)
                    .aspectRatio(contentMode: .fit)
                    .frame(width: size, height: size)
            }
        }
        .onAppear {
            guard rotating else { return }
            withAnimation(.linear(duration: 10).repeatForever(autoreverses: false)) {
                rotation = 360
            }
        }
    }
}

// MARK: - Staggered Appear

struct StaggeredAppear: ViewModifier {
    let index: Int
    @State private var visible = false

    func body(content: Content) -> some View {
        content
            .opacity(visible ? 1 : 0)
            .offset(y: visible ? 0 : 8)
            .onAppear {
                withAnimation(
                    .spring(response: 0.45, dampingFraction: 0.8)
                    .delay(Double(index) * 0.06)
                ) {
                    visible = true
                }
            }
    }
}

extension View {
    func staggerIn(_ index: Int) -> some View {
        modifier(StaggeredAppear(index: index))
    }
}
