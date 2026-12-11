import AppKit

@MainActor
final class PreExamCheckViewController: NSViewController {
    private let stackView = NSStackView()
    private let runButton = NSButton()
    private let summaryLabel = NSTextField(labelWithString: "")
    private var resultViews: [NSView] = []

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

        let icon = NSImageView()
        icon.image = NSImage(systemSymbolName: "checkmark.shield", accessibilityDescription: "Check")
        icon.contentTintColor = .tertiaryLabelColor
        icon.symbolConfiguration = NSImage.SymbolConfiguration(pointSize: 24, weight: .ultraLight)

        let title = NSTextField(labelWithString: "Pre-exam check")
        title.font = .systemFont(ofSize: 18, weight: .semibold)
        title.textColor = .labelColor
        title.alignment = .center

        let subtitle = NSTextField(labelWithString: "Verifies stealth, connectivity, and permissions")
        subtitle.font = .systemFont(ofSize: 11)
        subtitle.textColor = .tertiaryLabelColor
        subtitle.alignment = .center

        runButton.title = "Run check"
        runButton.bezelStyle = .rounded
        runButton.font = .systemFont(ofSize: 13, weight: .medium)
        runButton.target = self
        runButton.action = #selector(runCheck)
        runButton.wantsLayer = true
        runButton.layer?.cornerRadius = 8

        summaryLabel.font = .systemFont(ofSize: 12, weight: .medium)
        summaryLabel.alignment = .center
        summaryLabel.alphaValue = 0

        stackView.orientation = .vertical
        stackView.alignment = .leading
        stackView.spacing = 6
        stackView.translatesAutoresizingMaskIntoConstraints = false

        let container = NSStackView(views: [icon, title, subtitle, runButton, stackView, summaryLabel])
        container.orientation = .vertical
        container.alignment = .centerX
        container.spacing = 12
        container.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(container)

        NSLayoutConstraint.activate([
            container.topAnchor.constraint(equalTo: view.topAnchor, constant: 32),
            container.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            container.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            stackView.widthAnchor.constraint(equalTo: container.widthAnchor),
        ])
    }

    @objc private func runCheck() {
        for v in resultViews { v.removeFromSuperview() }
        resultViews.removeAll()
        summaryLabel.alphaValue = 0
        runButton.isEnabled = false
        runButton.title = "Checking..."

        Task {
            let results = await PreExamCheck.runAll()
            showResults(results)
            runButton.isEnabled = true
            runButton.title = "Run again"
        }
    }

    private func showResults(_ results: [CheckResult]) {
        var passCount = 0

        for (i, result) in results.enumerated() {
            let row = NSView()
            row.wantsLayer = true
            row.layer?.cornerRadius = 10
            row.layer?.borderWidth = 0.5
            row.translatesAutoresizingMaskIntoConstraints = false

            let icon = NSImageView()
            icon.symbolConfiguration = NSImage.SymbolConfiguration(pointSize: 13, weight: .medium)
            icon.translatesAutoresizingMaskIntoConstraints = false

            let label = NSTextField(wrappingLabelWithString: "")
            label.font = .systemFont(ofSize: 12)
            label.translatesAutoresizingMaskIntoConstraints = false

            switch result {
            case .pass(let msg):
                passCount += 1
                row.layer?.backgroundColor = NSColor.systemGreen.withAlphaComponent(0.06).cgColor
                row.layer?.borderColor = NSColor.systemGreen.withAlphaComponent(0.15).cgColor
                icon.image = NSImage(systemSymbolName: "checkmark.circle.fill", accessibilityDescription: "Pass")
                icon.contentTintColor = .systemGreen
                label.stringValue = msg
                label.textColor = .labelColor

            case .fail(let msg, let fix):
                row.layer?.backgroundColor = NSColor.systemRed.withAlphaComponent(0.06).cgColor
                row.layer?.borderColor = NSColor.systemRed.withAlphaComponent(0.15).cgColor
                icon.image = NSImage(systemSymbolName: "xmark.circle.fill", accessibilityDescription: "Fail")
                icon.contentTintColor = .systemRed
                label.stringValue = "\(msg)\n\(fix)"
                label.textColor = .labelColor
            }

            row.addSubview(icon)
            row.addSubview(label)

            NSLayoutConstraint.activate([
                icon.leadingAnchor.constraint(equalTo: row.leadingAnchor, constant: 10),
                icon.centerYAnchor.constraint(equalTo: row.centerYAnchor),
                icon.widthAnchor.constraint(equalToConstant: 16),
                label.leadingAnchor.constraint(equalTo: icon.trailingAnchor, constant: 8),
                label.trailingAnchor.constraint(equalTo: row.trailingAnchor, constant: -10),
                label.topAnchor.constraint(equalTo: row.topAnchor, constant: 8),
                label.bottomAnchor.constraint(equalTo: row.bottomAnchor, constant: -8),
            ])

            row.alphaValue = 0
            stackView.addArrangedSubview(row)
            resultViews.append(row)

            let delay = Double(i) * 0.08
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
                NSAnimationContext.runAnimationGroup { ctx in
                    ctx.duration = 0.25
                    ctx.timingFunction = CAMediaTimingFunction(name: .easeOut)
                    row.animator().alphaValue = 1
                }
            }
        }

        let allPassed = passCount == results.count
        DispatchQueue.main.asyncAfter(deadline: .now() + Double(results.count) * 0.08 + 0.2) { [weak self] in
            guard let self else { return }
            if allPassed {
                self.summaryLabel.stringValue = "All checks passed"
                self.summaryLabel.textColor = .systemGreen
            } else {
                self.summaryLabel.stringValue = "\(results.count - passCount) issue(s) found"
                self.summaryLabel.textColor = .systemOrange
            }
            NSAnimationContext.runAnimationGroup { ctx in
                ctx.duration = 0.3
                self.summaryLabel.animator().alphaValue = 1
            }
        }
    }
}
