import AppKit

// MARK: - Deprecated: replaced by SwiftUI RootView mode switcher
// This AppKit mode gate is superseded by Sources/Kola/UI/RootView.swift.
// Kept for backward compatibility until all callers migrate to the SwiftUI stack.

@MainActor
final class ModeGateViewController: NSViewController {
    var onModeSelected: ((AppMode) -> Void)?

    private let workCard = ModeCard(
        title: "Work",
        subtitle: "Normal browsing. Overlay stays dormant.",
        symbol: "desktopcomputer",
        hint: "Nothing is armed. Overlay is invisible."
    )
    private let testCard = ModeCard(
        title: "Test",
        subtitle: "Arms capture, hotkey, and overlay.",
        symbol: "shield.lefthalf.filled",
        hint: "LDB-safe. Capture + AI ready."
    )
    private let armedBanner = NSTextField(labelWithString: "")
    private let versionLabel = NSTextField(labelWithString: "")

    override func loadView() {
        let effect = NSVisualEffectView(frame: NSRect(x: 0, y: 0, width: 380, height: 480))
        effect.material = .hudWindow
        effect.blendingMode = .behindWindow
        effect.state = .active
        effect.wantsLayer = true
        effect.layer?.cornerRadius = 16
        effect.layer?.masksToBounds = true
        view = effect
    }

    override func viewDidLoad() {
        super.viewDidLoad()

        workCard.onClick = { [weak self] in self?.selectWork() }
        testCard.onClick = { [weak self] in self?.selectTest() }

        armedBanner.font = .systemFont(ofSize: 13, weight: .medium)
        armedBanner.textColor = .secondaryLabelColor
        armedBanner.alignment = .center
        armedBanner.alphaValue = 0

        let icon = NSImageView()
        icon.image = NSImage(systemSymbolName: "eye.slash", accessibilityDescription: nil)
        icon.contentTintColor = .tertiaryLabelColor
        icon.symbolConfiguration = NSImage.SymbolConfiguration(pointSize: 28, weight: .ultraLight)

        let title = NSTextField(labelWithString: "Study Assistant")
        title.font = .systemFont(ofSize: 24, weight: .semibold)
        title.textColor = .labelColor
        title.alignment = .center

        let tagline = NSTextField(labelWithString: "Invisible study companion")
        tagline.font = .systemFont(ofSize: 12, weight: .regular)
        tagline.textColor = .tertiaryLabelColor
        tagline.alignment = .center

        versionLabel.stringValue = "v1.0"
        versionLabel.font = .monospacedSystemFont(ofSize: 10, weight: .regular)
        versionLabel.textColor = .quaternaryLabelColor
        versionLabel.alignment = .center

        let header = NSStackView(views: [icon, title, tagline])
        header.orientation = .vertical
        header.alignment = .centerX
        header.spacing = 4

        let sep = NSBox()
        sep.boxType = .separator
        sep.translatesAutoresizingMaskIntoConstraints = false

        let instructionLabel = NSTextField(labelWithString: "Choose a mode to begin")
        instructionLabel.font = .systemFont(ofSize: 11, weight: .medium)
        instructionLabel.textColor = .quaternaryLabelColor
        instructionLabel.alignment = .center

        let stack = NSStackView(views: [header, sep, instructionLabel, workCard, testCard, armedBanner, versionLabel])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.spacing = 12
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: view.centerYAnchor, constant: -8),
            workCard.widthAnchor.constraint(equalToConstant: 320),
            workCard.heightAnchor.constraint(equalToConstant: 72),
            testCard.widthAnchor.constraint(equalToConstant: 320),
            testCard.heightAnchor.constraint(equalToConstant: 72),
            sep.widthAnchor.constraint(equalToConstant: 200),
        ])
    }

    private func selectWork() {
        onModeSelected?(.work)
    }

    private func selectTest() {
        let hotkey = HotkeySettings.shared.displayString
        armedBanner.stringValue = "Armed — \(hotkey) to summon"

        NSAnimationContext.runAnimationGroup({ ctx in
            ctx.duration = 0.2
            ctx.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
            self.testCard.animator().alphaValue = 0.3
            self.workCard.animator().alphaValue = 0.3
        }, completionHandler: { @Sendable [weak self] in
            Task { @MainActor [weak self] in
                NSAnimationContext.runAnimationGroup({ ctx in
                    ctx.duration = 0.25
                    ctx.timingFunction = CAMediaTimingFunction(name: .easeOut)
                    self?.armedBanner.animator().alphaValue = 1
                }, completionHandler: { @Sendable [weak self] in
                    Task { @MainActor [weak self] in
                        try? await Task.sleep(for: .milliseconds(600))
                        self?.onModeSelected?(.test)
                    }
                })
            }
        })
    }
}

@MainActor
private final class ModeCard: NSView {
    var onClick: (() -> Void)?
    private let hintLabel: NSTextField
    private var isHovering = false

    init(title: String, subtitle: String, symbol: String, hint: String) {
        hintLabel = NSTextField(labelWithString: hint)
        super.init(frame: .zero)

        wantsLayer = true
        layer?.cornerRadius = 14
        layer?.backgroundColor = NSColor.white.withAlphaComponent(0.06).cgColor
        layer?.borderWidth = 0.5
        layer?.borderColor = NSColor.white.withAlphaComponent(0.1).cgColor

        let icon = NSImageView()
        icon.image = NSImage(systemSymbolName: symbol, accessibilityDescription: title)
        icon.contentTintColor = .secondaryLabelColor
        icon.symbolConfiguration = NSImage.SymbolConfiguration(pointSize: 20, weight: .light)

        let titleLabel = NSTextField(labelWithString: title)
        titleLabel.font = .systemFont(ofSize: 15, weight: .medium)
        titleLabel.textColor = .labelColor

        let subLabel = NSTextField(labelWithString: subtitle)
        subLabel.font = .systemFont(ofSize: 11)
        subLabel.textColor = .tertiaryLabelColor

        hintLabel.font = .systemFont(ofSize: 10)
        hintLabel.textColor = .quaternaryLabelColor
        hintLabel.alphaValue = 0

        let textStack = NSStackView(views: [titleLabel, subLabel, hintLabel])
        textStack.orientation = .vertical
        textStack.alignment = .leading
        textStack.spacing = 1

        let chevron = NSImageView()
        chevron.image = NSImage(systemSymbolName: "chevron.right", accessibilityDescription: nil)
        chevron.contentTintColor = .quaternaryLabelColor
        chevron.symbolConfiguration = NSImage.SymbolConfiguration(pointSize: 11, weight: .medium)

        let hStack = NSStackView(views: [icon, textStack, chevron])
        hStack.orientation = .horizontal
        hStack.spacing = 12
        hStack.alignment = .centerY
        hStack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(hStack)

        NSLayoutConstraint.activate([
            hStack.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 16),
            hStack.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -16),
            hStack.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])

        addTrackingArea(NSTrackingArea(
            rect: .zero,
            options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect],
            owner: self,
            userInfo: nil
        ))
    }

    required init?(coder: NSCoder) { fatalError() }

    override func mouseEntered(with event: NSEvent) {
        isHovering = true
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.2
            ctx.timingFunction = CAMediaTimingFunction(name: .easeOut)
            animator().layer?.backgroundColor = NSColor.white.withAlphaComponent(0.12).cgColor
            animator().layer?.borderColor = NSColor.white.withAlphaComponent(0.2).cgColor
            hintLabel.animator().alphaValue = 1
        }
    }

    override func mouseExited(with event: NSEvent) {
        isHovering = false
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.2
            animator().layer?.backgroundColor = NSColor.white.withAlphaComponent(0.06).cgColor
            animator().layer?.borderColor = NSColor.white.withAlphaComponent(0.1).cgColor
            hintLabel.animator().alphaValue = 0
        }
    }

    override func mouseDown(with event: NSEvent) {
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.06
            animator().layer?.backgroundColor = NSColor.white.withAlphaComponent(0.18).cgColor
        }
    }

    override func mouseUp(with event: NSEvent) {
        let bg = isHovering ? NSColor.white.withAlphaComponent(0.12) : NSColor.white.withAlphaComponent(0.06)
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.1
            animator().layer?.backgroundColor = bg.cgColor
        }
        onClick?()
    }
}
