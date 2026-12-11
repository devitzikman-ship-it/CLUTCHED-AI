import SwiftUI

struct StreamingText: View {
    let text: String

    @State private var cursorVisible = true

    var body: some View {
        HStack(alignment: .lastTextBaseline, spacing: 0) {
            Text(text)
                .font(.system(size: 13.5))
                .foregroundStyle(.white)
                .textSelection(.enabled)

            Rectangle()
                .fill(Color.white)
                .frame(width: 1.5, height: 14)
                .opacity(cursorVisible ? 1 : 0)
                .animation(.easeInOut(duration: 0.5).repeatForever(autoreverses: true), value: cursorVisible)
                .padding(.leading, 1)
        }
        .onAppear {
            cursorVisible = false
        }
    }
}
