import AppKit
import Carbon

@MainActor
final class SettingsPanel: NSView {
    private let tierSegment = NSSegmentedControl(labels: ["Fast", "Smart"], trackingMode: .selectOne, target: nil, action: nil)
    private let hotkeyLabel = NSTextField(labelWithString: "")
    private let recordButton = NSButton(title: "Record", target: nil, action: nil)
    private var isRecording = false
    private var keyMonitor: Any?

    override init(frame: NSRect) {
        super.init(frame: frame)
        setup()
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setup()
    }

    private func setup() {
        let accountHeader = sectionLabel("ACCOUNT")

        let emailLabel = NSTextField(labelWithString: AuthManager.shared.userEmail ?? "Not signed in")
        emailLabel.font = .systemFont(ofSize: 13)
        emailLabel.textColor = .labelColor

        let creditLabel = NSTextField(labelWithString: "\(CreditManager.shared.balance) credits remaining")
        creditLabel.font = .systemFont(ofSize: 11)
        creditLabel.textColor = .secondaryLabelColor

        CreditManager.shared.onBalanceChanged = { [weak creditLabel] bal in
            MainActor.assumeIsolated {
                creditLabel?.stringValue = "\(bal) credits remaining"
            }
        }

        let buyButton = NSButton(title: "Buy Credits", target: self, action: #selector(buyCredits))
        buyButton.bezelStyle = .rounded
        buyButton.font = .systemFont(ofSize: 12, weight: .medium)

        let sep1 = NSBox()
        sep1.boxType = .separator

        let tierHeader = sectionLabel("SPEED")

        tierSegment.selectedSegment = 1
        tierSegment.segmentStyle = .capsule
        tierSegment.target = self
        tierSegment.action = #selector(tierChanged)

        let tierHint = NSTextField(labelWithString: "Fast = 1 credit/question  \u{2022}  Smart = 3 credits")
        tierHint.font = .systemFont(ofSize: 10)
        tierHint.textColor = .quaternaryLabelColor

        let sep2 = NSBox()
        sep2.boxType = .separator

        let hotkeyHeader = sectionLabel("HOTKEY")

        hotkeyLabel.stringValue = HotkeySettings.shared.displayString
        hotkeyLabel.font = .monospacedSystemFont(ofSize: 13, weight: .medium)

        recordButton.target = self
        recordButton.action = #selector(toggleRecord)
        recordButton.bezelStyle = .accessoryBarAction

        let sep3 = NSBox()
        sep3.boxType = .separator

        let supportButton = NSButton(title: "Contact Support", target: self, action: #selector(openSupport))
        supportButton.isBordered = false
        supportButton.font = .systemFont(ofSize: 11)
        supportButton.contentTintColor = .tertiaryLabelColor

        let signOutButton = NSButton(title: "Sign Out", target: self, action: #selector(signOut))
        signOutButton.isBordered = false
        signOutButton.font = .systemFont(ofSize: 11)
        signOutButton.contentTintColor = .systemRed

        let stack = NSStackView(views: [
            accountHeader, emailLabel, creditLabel, buyButton,
            sep1,
            tierHeader, tierSegment, tierHint,
            sep2,
            hotkeyHeader, hotkeyLabel, recordButton,
            sep3,
            supportButton, signOutButton,
        ])
        stack.orientation = .vertical
        stack.alignment = .leading
        stack.spacing = 6
        stack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(stack)

        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: topAnchor),
            stack.leadingAnchor.constraint(equalTo: leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: trailingAnchor),
            tierSegment.widthAnchor.constraint(equalTo: stack.widthAnchor),
            buyButton.widthAnchor.constraint(equalTo: stack.widthAnchor),
            sep1.widthAnchor.constraint(equalTo: stack.widthAnchor),
            sep2.widthAnchor.constraint(equalTo: stack.widthAnchor),
            sep3.widthAnchor.constraint(equalTo: stack.widthAnchor),
        ])
    }

    @objc private func tierChanged() {
        NotificationCenter.default.post(
            name: NSNotification.Name("sys.tierDidChange"),
            object: tierSegment.selectedSegment == 0 ? ModelTier.fast : ModelTier.smart
        )
    }

    @objc private func buyCredits() {
        if let url = URL(string: KolaConfig.creditsURL) {
            NSWorkspace.shared.open(url)
        }
    }

    @objc private func openSupport() {
        if let url = URL(string: KolaConfig.supportURL) {
            NSWorkspace.shared.open(url)
        }
    }

    @objc private func signOut() {
        AuthManager.shared.logout()
        NotificationCenter.default.post(name: NSNotification.Name("sys.didSignOut"), object: nil)
    }

    @objc private func toggleRecord() {
        if isRecording { stopRecording() } else { startRecording() }
    }

    private func startRecording() {
        isRecording = true
        recordButton.title = "Press keys..."
        hotkeyLabel.stringValue = "..."

        keyMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] event in
            guard let self else { return event }
            let mods = self.carbonModifiers(from: event.modifierFlags)
            guard mods != 0 else { return event }

            HotkeySettings.shared.save(keyCode: UInt32(event.keyCode), modifiers: mods)
            self.hotkeyLabel.stringValue = HotkeySettings.shared.displayString
            self.stopRecording()

            NotificationCenter.default.post(name: .hotkeyDidChange, object: nil)
            return nil
        }
    }

    private func stopRecording() {
        isRecording = false
        recordButton.title = "Record"
        if let monitor = keyMonitor {
            NSEvent.removeMonitor(monitor)
            keyMonitor = nil
        }
    }

    private func carbonModifiers(from flags: NSEvent.ModifierFlags) -> UInt32 {
        var m: UInt32 = 0
        if flags.contains(.command) { m |= UInt32(cmdKey) }
        if flags.contains(.option) { m |= UInt32(optionKey) }
        if flags.contains(.control) { m |= UInt32(controlKey) }
        if flags.contains(.shift) { m |= UInt32(shiftKey) }
        return m
    }

    private func sectionLabel(_ text: String) -> NSTextField {
        let label = NSTextField(labelWithString: text)
        label.font = .systemFont(ofSize: 10, weight: .semibold)
        label.textColor = .quaternaryLabelColor
        return label
    }
}
