import SwiftUI

struct MessageBubble: View {
    let bubble: ChatBubble

    private var isUser: Bool { bubble.role == .user }

    private var bubbleBackground: Color {
        isUser
            ? Color.white.opacity(0.08)
            : Color(red: 0.345, green: 0.337, blue: 0.839).opacity(0.08)
    }

    private var corners: UnevenRoundedRectangle {
        if isUser {
            UnevenRoundedRectangle(
                topLeadingRadius: 16,
                bottomLeadingRadius: 16,
                bottomTrailingRadius: 12,
                topTrailingRadius: 16
            )
        } else {
            UnevenRoundedRectangle(
                topLeadingRadius: 16,
                bottomLeadingRadius: 12,
                bottomTrailingRadius: 16,
                topTrailingRadius: 16
            )
        }
    }

    var body: some View {
        HStack {
            if isUser { Spacer(minLength: 0) }

            VStack(alignment: isUser ? .trailing : .leading, spacing: 0) {
                contentView
                    .padding(.horizontal, 10)
                    .padding(.vertical, 8)
                    .background(bubbleBackground)
                    .clipShape(corners)
                    .overlay(corners.stroke(Color.white.opacity(0.15), lineWidth: 0.5))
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
        let segments = parseSegments(bubble.content)
        VStack(alignment: .leading, spacing: 6) {
            ForEach(Array(segments.enumerated()), id: \.offset) { _, segment in
                switch segment {
                case .text(let value):
                    Text(value)
                        .font(.system(size: 13.5))
                        .foregroundStyle(.white)
                        .textSelection(.enabled)
                case .code(let value):
                    CodeBlockView(code: value)
                }
            }
        }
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
