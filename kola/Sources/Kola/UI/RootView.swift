import SwiftUI

struct RootView: View {
    @Bindable var state: AppState
    var onMinimize: () -> Void = {}
    var onClose: () -> Void = {}
    var onResize: (CGSize) -> Void = { _ in }

    var body: some View {
        Group {
            switch state.panelMode {
            case .auth:
                AuthView(state: state)
            case .compact:
                CompactView(state: state, onExpand: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        state.panelMode = .expanded
                        onResize(CGSize(width: 380, height: 520))
                    }
                })
            case .expanded:
                ChatView(state: state, onMinimize: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        state.panelMode = .compact
                        onResize(CGSize(width: 220, height: 44))
                    }
                }, onDot: {
                    withAnimation(.spring(response: 0.3, dampingFraction: 0.85)) {
                        state.panelMode = .minimized
                        onResize(CGSize(width: 16, height: 16))
                        onMinimize()
                    }
                })
            case .minimized:
                MinimizedView(onRestore: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        state.panelMode = .compact
                        onResize(CGSize(width: 220, height: 44))
                    }
                })
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
