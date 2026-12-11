import SwiftUI

struct StreamingText: View {
    let text: String

    @State private var cursorVisible = true

    var body: some View {
        HStack(alignment: .lastTextBaseline, spacing: 0) {
            Text(text)
                .font(.system(size: 13.5, design: .rounded))
                .foregroundStyle(.white.opacity(0.9))
                .textSelection(.enabled)

            RoundedRectangle(cornerRadius: 1)
                .fill(
                    LinearGradient(
                        colors: [.accentBlue, .accentViolet],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )
                .frame(width: 2, height: 14)
                .opacity(cursorVisible ? 1 : 0)
                .animation(
                    .easeInOut(duration: 0.5).repeatForever(autoreverses: true),
                    value: cursorVisible
                )
                .padding(.leading, 1)
        }
        .onAppear { cursorVisible = false }
    }
}
