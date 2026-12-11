import SwiftUI

struct MessageBubble: View {
    let bubble: ChatBubble

    private var isUser: Bool { bubble.role == .user }

    private var bubbleBackground: some ShapeStyle {
        if isUser {
            AnyShapeStyle(Color.white.opacity(0.07))
        } else {
            AnyShapeStyle(
                LinearGradient(
                    colors: [
                        Color.accentViolet.opacity(0.1),
                        Color.accentBlue.opacity(0.06),
                    ],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )
        }
    }

    private var strokeColor: some ShapeStyle {
        if isUser {
            AnyShapeStyle(Color.white.opacity(0.1))
        } else {
            AnyShapeStyle(
                LinearGradient(
                    colors: [
                        Color.accentViolet.opacity(0.15),
                        Color.accentBlue.opacity(0.08),
                    ],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )
        }
    }

    private var corners: UnevenRoundedRectangle {
        if isUser {
            UnevenRoundedRectangle(
                topLeadingRadius: 16,
                bottomLeadingRadius: 16,
                bottomTrailingRadius: 6,
                topTrailingRadius: 16,
                style: .continuous
            )
        } else {
            UnevenRoundedRectangle(
                topLeadingRadius: 16,
                bottomLeadingRadius: 6,
                bottomTrailingRadius: 16,
                topTrailingRadius: 16,
                style: .continuous
            )
        }
    }

    var body: some View {
        HStack {
            if isUser { Spacer(minLength: 0) }

            VStack(alignment: isUser ? .trailing : .leading, spacing: 0) {
                contentView
                    .padding(.horizontal, 12)
                    .padding(.vertical, 10)
                    .background(bubbleBackground)
                    .clipShape(corners)
                    .overlay(corners.stroke(strokeColor, lineWidth: 0.5))
            }
            .frame(maxWidth: 300, alignment: isUser ? .trailing : .leading)

            if !isUser { Spacer(minLength: 0) }
        }
        .transition(.asymmetric(
            insertion: .move(edge: .bottom).combined(with: .opacity),
            removal: .opacity
        ))
    }

    @ViewBuilder
    private var contentView: some View {
        VStack(alignment: .leading, spacing: 6) {
            if let imageBase64 = bubble.imageBase64, isUser {
                screenshotThumbnail(imageBase64)
            }

            let segments = parseSegments(bubble.content)
            ForEach(Array(segments.enumerated()), id: \.offset) { _, segment in
                switch segment {
                case .text(let value):
                    if isUser {
                        Text(value)
                            .font(.system(size: 13.5, design: .rounded))
                            .foregroundStyle(.white)
                            .textSelection(.enabled)
                    } else {
                        formattedAIText(value)
                            .textSelection(.enabled)
                    }
                case .code(let value):
                    CodeBlockView(code: value)
                }
            }
        }
    }

    @ViewBuilder
    private func screenshotThumbnail(_ base64: String) -> some View {
        if let data = Data(base64Encoded: base64),
           let nsImage = NSImage(data: data) {
            HStack(spacing: 6) {
                Image(nsImage: nsImage)
                    .resizable()
                    .aspectRatio(contentMode: .fill)
                    .frame(width: 120, height: 72)
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 8, style: .continuous)
                            .stroke(Color.white.opacity(0.15), lineWidth: 0.5)
                    )

                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 4) {
                        Image(systemName: "camera.viewfinder")
                            .font(.system(size: 10, weight: .semibold))
                        Text("Screenshot sent")
                            .font(.system(size: 11, weight: .semibold, design: .rounded))
                    }
                    .foregroundStyle(.white.opacity(0.5))
                }
            }
        }
    }

    private func formattedAIText(_ text: String) -> some View {
        let attributed = parseInlineBold(text)
        return Text(attributed)
            .font(.system(size: 13.5, design: .rounded))
            .foregroundStyle(.white.opacity(0.9))
    }

    private func parseInlineBold(_ text: String) -> AttributedString {
        var result = AttributedString()
        let parts = text.components(separatedBy: "**")
        for (index, part) in parts.enumerated() {
            var attr = AttributedString(part)
            if index % 2 == 1 {
                attr.font = .system(size: 14, weight: .bold, design: .rounded)
                attr.foregroundColor = .white
            }
            result.append(attr)
        }
        return result
    }

    private enum Segment {
        case text(String)
        case code(String)
    }

    private func parseSegments(_ content: String) -> [Segment] {
        var segments: [Segment] = []
        let parts = content.components(separatedBy: "```")
        for (index, part) in parts.enumerated() {
            let trimmed = part.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !trimmed.isEmpty else { continue }
            if index % 2 == 1 {
                var code = part
                if let newlineIndex = code.firstIndex(of: "\n") {
                    code = String(code[code.index(after: newlineIndex)...])
                }
                segments.append(.code(code.trimmingCharacters(in: .whitespacesAndNewlines)))
            } else {
                segments.append(.text(trimmed))
            }
        }
        if segments.isEmpty {
            segments.append(.text(content))
        }
        return segments
    }
}
