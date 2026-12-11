// DesignComponents.swift
// The one canonical SwiftUI implementation of each shared component.
// Every value comes from DesignTokens.swift. If you need a new number, add it to design/tokens.json first.
// Written without a Swift toolchain on hand. Compile before you trust it.
//
// Rule: do not build a second button, card, field or chip. Extend the one here.

import SwiftUI

// MARK: - Glass surface (materials)

/// Wraps any view in one of the six approved glass surfaces.
/// Material + tint, 1pt border, 1pt inner top highlight, shadow stack. Nothing else is allowed.
struct GlassSurface: ViewModifier {
    let surface: Design.Surface
    var radius: CGFloat? = nil

    func body(content: Content) -> some View {
        let shape = Design.Radius.shape(radius ?? surface.radius)
        content
            .background {
                ZStack {
                    shape.fill(surface.material)
                    shape.fill(surface.fill)
                }
            }
            .overlay {
                if surface.bottomBorderOnly {
                    VStack {
                        Spacer()
                        Rectangle().fill(Design.Palette.glassBorder).frame(height: 1)
                    }
                } else {
                    ZStack {
                        shape.strokeBorder(Design.Palette.glassBorder, lineWidth: 1)
                        shape.strokeBorder(
                            LinearGradient(
                                colors: [Design.Palette.glassHighlight, .clear],
                                startPoint: .top,
                                endPoint: UnitPoint(x: 0.5, y: 0.35)
                            ),
                            lineWidth: 1
                        )
                    }
                    .allowsHitTesting(false)
                }
            }
            .clipShape(shape)
            .modifier(ShadowStack(shadows: surface.shadows))
    }
}

private struct ShadowStack: ViewModifier {
    let shadows: [Shadow]

    func body(content: Content) -> some View {
        shadows.reduce(AnyView(content)) { view, s in
            AnyView(view.shadow(color: s.color, radius: s.radius, x: s.x, y: s.y))
        }
    }
}

extension View {
    func glass(_ surface: Design.Surface = .card, radius: CGFloat? = nil) -> some View {
        modifier(GlassSurface(surface: surface, radius: radius))
    }
}

// MARK: - Rainbow ring (one per screen)

struct RainbowRing: ViewModifier {
    var radius: CGFloat = Design.Radius.button
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content.overlay {
            TimelineView(.animation(paused: reduceMotion)) { context in
                let seconds = Design.Effect.ringSeconds
                let t = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: seconds)
                let angle = reduceMotion ? 0 : (t / seconds) * 360
                Design.Radius.shape(radius)
                    .strokeBorder(
                        AngularGradient(colors: Design.Palette.rainbow, center: .center, angle: .degrees(angle)),
                        lineWidth: Design.Effect.ringWidth
                    )
            }
            .allowsHitTesting(false)
        }
    }
}

extension View {
    func rainbowRing(radius: CGFloat = Design.Radius.button) -> some View {
        modifier(RainbowRing(radius: radius))
    }
}

// MARK: - Pop burst (bubbles on click)

/// Nine small bubbles fly out from the center. Change `trigger` to fire it.
struct PopBurst: View {
    let trigger: Int
    @State private var t: CGFloat = 1
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack {
            ForEach(0..<Design.Effect.burstCount, id: \.self) { i in
                let angle = Double(i) / Double(Design.Effect.burstCount) * 2 * Double.pi
                Circle()
                    .fill(Design.Palette.rainbow[i % 4])
                    .frame(width: Design.Effect.burstSize, height: Design.Effect.burstSize)
                    .offset(
                        x: CGFloat(cos(angle)) * Design.Effect.burstDistance * t,
                        y: CGFloat(sin(angle)) * Design.Effect.burstDistance * t
                    )
                    .scaleEffect(1 - 0.8 * t)
                    .opacity(Double(1 - t))
            }
        }
        .allowsHitTesting(false)
        .onChange(of: trigger) { _ in
            guard !reduceMotion else { return }
            t = 0
            DispatchQueue.main.async {
                withAnimation(.timingCurve(0.2, 0.8, 0.2, 1, duration: Design.Effect.burstSeconds)) { t = 1 }
            }
        }
    }
}

// MARK: - Button (also the chip)

struct GlassButtonStyle: ButtonStyle {
    enum Kind { case solid, glass, ring, ghost }
    enum Size {
        case md, lg
        var height: CGFloat { self == .md ? Design.Layout.minHit : 56 }
        var horizontal: CGFloat { self == .md ? Design.Spacing.s5 : Design.Spacing.s8 }
    }

    var kind: Kind = .solid
    var size: Size = .md

    func makeBody(configuration: Configuration) -> some View {
        Body(configuration: configuration, kind: kind, size: size)
    }

    private struct Body: View {
        let configuration: Configuration
        let kind: Kind
        let size: Size
        @State private var hovering = false
        @State private var burst = 0
        @Environment(\.isEnabled) private var isEnabled

        var body: some View {
            configuration.label
                .textStyle(Design.Typography.App.headline)
                .foregroundStyle(foreground)
                .padding(.horizontal, size.horizontal)
                .frame(minHeight: size.height)
                .background { background }
                .overlay { if kind == .ring { Color.clear.rainbowRing() } }
                .overlay { PopBurst(trigger: burst) }
                .contentShape(Capsule(style: .continuous))
                .scaleEffect(scale)
                .opacity(isEnabled ? 1 : 0.45)
                .animation(configuration.isPressed ? Design.Motion.pressDown : Design.Motion.press, value: configuration.isPressed)
                .animation(Design.Motion.hover, value: hovering)
                .onHover { hovering = $0 }
                .onChange(of: configuration.isPressed) { pressed in
                    if !pressed { burst += 1 }
                }
        }

        private var scale: CGFloat {
            if configuration.isPressed { return Design.Motion.Distance.pressScale }
            return hovering ? Design.Motion.Distance.hoverScale : 1
        }

        private var foreground: Color {
            switch kind {
            case .solid, .ring: return Design.Palette.onSolid
            case .glass, .ghost: return Design.Palette.ink
            }
        }

        @ViewBuilder private var background: some View {
            switch kind {
            case .solid, .ring:
                Capsule(style: .continuous).fill(Design.Palette.solid)
            case .glass:
                Color.clear.glass(.chip)
            case .ghost:
                Capsule(style: .continuous).fill(hovering ? Design.Palette.glassFill : .clear)
            }
        }
    }
}

/// A pill chip. Same implementation as a glass button, sized to the 44pt minimum.
struct PillChip: View {
    let title: String
    let action: () -> Void

    var body: some View {
        Button(title, action: action)
            .buttonStyle(GlassButtonStyle(kind: .glass, size: .md))
    }
}

// MARK: - Badge

struct Badge: View {
    enum Tone { case accent, success, solid, glass }
    let text: String
    var tone: Tone = .accent

    var body: some View {
        Text(text)
            .textStyle(Design.Typography.App.caption)
            .fontWeight(.bold)
            .foregroundStyle(foreground)
            .padding(.horizontal, Design.Spacing.s3)
            .frame(minHeight: Design.Spacing.s6)
            .background { Capsule(style: .continuous).fill(fill) }
    }

    private var foreground: Color {
        switch tone {
        case .accent: return Design.Palette.onAccent
        case .success: return Design.Palette.onAccent
        case .solid: return Design.Palette.onSolid
        case .glass: return Design.Palette.ink
        }
    }

    private var fill: Color {
        switch tone {
        case .accent: return Design.Palette.accent
        case .success: return Design.Palette.success
        case .solid: return Design.Palette.solid
        case .glass: return Design.Palette.glassFillStrong
        }
    }
}

// MARK: - Field

struct GlassField: View {
    let title: String
    @Binding var text: String
    var prompt: String = ""
    var error: String? = nil
    @FocusState private var focused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: Design.Spacing.s2) {
            Text(title)
                .textStyle(Design.Typography.App.callout)
                .foregroundStyle(Design.Palette.ink2)

            TextField(prompt, text: $text)
                .textFieldStyle(.plain)
                .textStyle(Design.Typography.App.body)
                .foregroundStyle(Design.Palette.ink)
                .padding(.horizontal, Design.Spacing.s4)
                .frame(minHeight: Design.Layout.minHit)
                .glass(.field)
                .overlay {
                    Design.Radius.shape(Design.Radius.field)
                        .strokeBorder(
                            error != nil ? Design.Palette.danger : Design.Palette.accent,
                            lineWidth: focused || error != nil ? Design.Effect.focusWidth - 1 : 0
                        )
                }
                .focused($focused)
                .animation(Design.Motion.hover, value: focused)

            if let error {
                Text(error)
                    .textStyle(Design.Typography.App.callout)
                    .foregroundStyle(Design.Palette.danger)
            }
        }
    }
}

// MARK: - Prompt card (the hero object)

struct PromptCard: View {
    @Binding var text: String
    var placeholder: String = "Ask Clutch to quiz you on anything"
    var onSubmit: () -> Void

    var body: some View {
        VStack(spacing: Design.Spacing.s3) {
            TextField(placeholder, text: $text, axis: .vertical)
                .textFieldStyle(.plain)
                .textStyle(Design.Typography.App.body)
                .foregroundStyle(Design.Palette.ink)
                .lineLimit(2...5)
                .frame(maxWidth: .infinity, alignment: .topLeading)
                .frame(minHeight: Design.Spacing.s12, alignment: .topLeading)

            HStack {
                Spacer()
                Button(action: onSubmit) {
                    Image(systemName: "arrow.up")
                        .font(.system(size: 15, weight: .bold))
                        .frame(width: Design.Layout.minHit, height: Design.Layout.minHit)
                }
                .buttonStyle(GlassButtonStyle(kind: .solid, size: .md))
                .disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                .accessibilityLabel("Send")
            }
        }
        .padding(Design.Spacing.s5)
        .glass(.panel)
    }
}

// MARK: - Progress ring

struct ProgressRing: View {
    let value: Double          // 0...1
    var lineWidth: CGFloat = 10

    var body: some View {
        ZStack {
            Circle().stroke(Design.Palette.divider, lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: CGFloat(max(0, min(1, value))))
                .stroke(
                    AngularGradient(colors: Design.Palette.rainbow, center: .center),
                    style: StrokeStyle(lineWidth: lineWidth, lineCap: .round)
                )
                .rotationEffect(.degrees(-90))
                .animation(Design.Motion.settle, value: value)
            Text("\(Int((value * 100).rounded()))")
                .textStyle(Design.Typography.App.title)
                .foregroundStyle(Design.Palette.ink)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Readiness")
        .accessibilityValue("\(Int((value * 100).rounded())) percent")
    }
}

// MARK: - Countdown

struct CountdownTiles: View {
    let end: Date

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { context in
            let remaining = max(0, Int(end.timeIntervalSince(context.date)))
            let parts: [(String, Int)] = [
                ("days", remaining / 86_400),
                ("hrs", (remaining % 86_400) / 3_600),
                ("min", (remaining % 3_600) / 60),
                ("sec", remaining % 60)
            ]
            HStack(spacing: Design.Spacing.s3) {
                ForEach(parts, id: \.0) { label, value in
                    VStack(spacing: Design.Spacing.s1) {
                        Text(String(format: "%02d", value))
                            .textStyle(Design.Typography.App.numeral)
                            .monospacedDigit()
                            .foregroundStyle(Design.Palette.ink)
                        Text(label)
                            .textStyle(Design.Typography.App.caption)
                            .foregroundStyle(Design.Palette.ink3)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, Design.Spacing.s4)
                    .glass(.card)
                }
            }
        }
    }
}

// MARK: - Backdrop

/// Sky gradient with the four-color mesh drifting on top. Put this under any glass.
struct HorizonBackground: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack {
            Design.Palette.page
            LinearGradient(colors: Design.Palette.horizon, startPoint: .top, endPoint: .bottom)
            TimelineView(.animation(paused: reduceMotion)) { context in
                let seconds = Design.Motion.Duration.mesh
                let phase = reduceMotion ? 0 : context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: seconds * 2) / seconds
                let wave = CGFloat(0.5 - 0.5 * cos(phase * Double.pi))
                Canvas { ctx, size in
                    let blobs: [(Color, CGPoint)] = [
                        (Design.Palette.violet, CGPoint(x: 0.15 + 0.1 * wave, y: 0.2)),
                        (Design.Palette.cyan, CGPoint(x: 0.85 - 0.1 * wave, y: 0.25)),
                        (Design.Palette.pink, CGPoint(x: 0.3, y: 0.85 - 0.1 * wave)),
                        (Design.Palette.amber, CGPoint(x: 0.8, y: 0.8 + 0.05 * wave))
                    ]
                    for (color, p) in blobs {
                        let r = max(size.width, size.height) * 0.45
                        let rect = CGRect(x: p.x * size.width - r, y: p.y * size.height - r, width: r * 2, height: r * 2)
                        ctx.fill(Path(ellipseIn: rect), with: .color(color.opacity(Design.Effect.meshOpacity)))
                    }
                }
                .blur(radius: Design.Effect.meshBlur)
            }
        }
        .ignoresSafeArea()
    }
}

// MARK: - Pop transition

extension AnyTransition {
    /// For anything that appears on click. Pair with Design.Motion.pop.
    static var pop: AnyTransition {
        .scale(scale: Design.Motion.Distance.popScale).combined(with: .opacity)
    }
}
