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
                    .transition(.asymmetric(
                        insertion: .opacity.combined(with: .scale(scale: 0.95)),
                        removal: .opacity.combined(with: .scale(scale: 1.02))
                    ))

            case .welcome:
                WelcomeView(state: state) {
                    withAnimation(.spring(response: 0.45, dampingFraction: 0.85)) {
                        state.panelMode = .compact
                        onResize(CGSize(width: 240, height: 44))
                    }
                    NotificationCenter.default.post(name: .welcomeDidFinish, object: nil)
                }
                .transition(.opacity.combined(with: .scale(scale: 0.96)))

            case .compact:
                CompactView(state: state, onExpand: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        state.panelMode = .expanded
                        onResize(CGSize(width: 380, height: 520))
                    }
                })
                .transition(.asymmetric(
                    insertion: .opacity.combined(with: .scale(scale: 0.9)),
                    removal: .opacity.combined(with: .scale(scale: 0.95))
                ))

            case .expanded:
                ChatView(state: state, onMinimize: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        state.panelMode = .compact
                        onResize(CGSize(width: 240, height: 44))
                    }
                }, onDot: {
                    withAnimation(.spring(response: 0.3, dampingFraction: 0.85)) {
                        state.panelMode = .minimized
                        onResize(CGSize(width: 16, height: 16))
                        onMinimize()
                    }
                })
                .transition(.asymmetric(
                    insertion: .opacity.combined(with: .scale(scale: 0.95)),
                    removal: .opacity.combined(with: .scale(scale: 1.02))
                ))

            case .minimized:
                MinimizedView(onRestore: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        state.panelMode = .compact
                        onResize(CGSize(width: 240, height: 44))
                    }
                })
                .transition(.opacity.combined(with: .scale(scale: 0.5)))
            }
        }
        .animation(.spring(response: 0.4, dampingFraction: 0.85), value: state.panelMode)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
