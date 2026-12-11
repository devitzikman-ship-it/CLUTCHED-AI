import AppKit

// MARK: - Deprecated: replaced by SwiftUI AuthView
// This AppKit login screen is superseded by Sources/Kola/UI/AuthView.swift.
// Kept for backward compatibility until all callers migrate to the SwiftUI stack.

@MainActor
final class LoginViewController: NSViewController {
    var onLoginSuccess: (() -> Void)?

    // MARK: - Shared Controls

    private let modeSegment = NSSegmentedControl(labels: ["Password", "Magic Link"], trackingMode: .selectOne, target: nil, action: nil)
    private let statusLabel = NSTextField(labelWithString: "")

    // MARK: - Password Mode Controls

    private let emailField = NSTextField()
    private let passwordField = NSSecureTextField()
    private let loginButton = NSButton()

    // MARK: - Magic Link Mode Controls

    private let magicEmailField = NSTextField()
    private let sendLinkButton = NSButton()
    private let magicStatusLabel = NSTextField(labelWithString: "")
    private let checkLinkButton = NSButton()

    // MARK: - Sign Up Controls

    private let signUpEmailField = NSTextField()
    private let signUpPasswordField = NSSecureTextField()
    private let signUpButton = NSButton()

    // MARK: - Layout Containers

    private let passwordContainer = NSView()
    private let magicLinkContainer = NSView()
    private let signUpContainer = NSView()

    private var authObserver: Any?

    // MARK: - Lifecycle

    override func loadView() {
        let effect = NSVisualEffectView(frame: NSRect(x: 0, y: 0, width: 380, height: 580))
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
        buildUI()
        observeAuthCallback()
    }

    deinit {
        if let observer = authObserver {
            NotificationCenter.default.removeObserver(observer)
        }
    }

    // MARK: - Build UI

    private func buildUI() {
        let icon = NSImageView()
        icon.image = NSImage(systemSymbolName: "eye.slash", accessibilityDescription: nil)
        icon.contentTintColor = .tertiaryLabelColor
        icon.symbolConfiguration = NSImage.SymbolConfiguration(pointSize: 28, weight: .ultraLight)

        let title = NSTextField(labelWithString: "Study Assistant")
        title.font = .systemFont(ofSize: 24, weight: .semibold)
        title.textColor = .labelColor
        title.alignment = .center

        let tagline = NSTextField(labelWithString: "Sign in to continue")
        tagline.font = .systemFont(ofSize: 12)
        tagline.textColor = .tertiaryLabelColor
        tagline.alignment = .center

        // Mode segment
        modeSegment.selectedSegment = 0
        modeSegment.target = self
        modeSegment.action = #selector(modeChanged)
        modeSegment.segmentStyle = .capsule

        // Password mode
        buildPasswordContainer()

        // Magic link mode
        buildMagicLinkContainer()
        magicLinkContainer.isHidden = true

        // Sign up section
        buildSignUpContainer()

        // Status
        statusLabel.font = .systemFont(ofSize: 11)
        statusLabel.textColor = .systemOrange
        statusLabel.alignment = .center
        statusLabel.alphaValue = 0

        // Footer links
        let forgotButton = makeLink("Forgot password?")
        forgotButton.target = self
        forgotButton.action = #selector(openResetPassword)

        let supportButton = makeLink("Need help? Contact support")
        supportButton.target = self
        supportButton.action = #selector(openSupport)

        let versionLabel = NSTextField(labelWithString: "v1.0")
        versionLabel.font = .monospacedSystemFont(ofSize: 10, weight: .regular)
        versionLabel.textColor = .quaternaryLabelColor
        versionLabel.alignment = .center

        let divider = makeDivider(text: "New here?")

        let stack = NSStackView(views: [
            icon, title, tagline,
            modeSegment,
            passwordContainer,
            magicLinkContainer,
            forgotButton,
            statusLabel,
            divider,
            signUpContainer,
            supportButton,
            versionLabel,
        ])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: view.centerYAnchor, constant: -8),
            stack.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, constant: -40),
        ])

        stack.setCustomSpacing(16, after: tagline)
        stack.setCustomSpacing(12, after: modeSegment)
        stack.setCustomSpacing(4, after: passwordContainer)
        stack.setCustomSpacing(4, after: magicLinkContainer)
        stack.setCustomSpacing(12, after: statusLabel)
        stack.setCustomSpacing(12, after: divider)
    }

    private func buildPasswordContainer() {
        let emailLabel = sectionLabel("EMAIL")
        emailField.placeholderString = "you@example.com"
        emailField.font = .systemFont(ofSize: 13)
        emailField.focusRingType = .none
        emailField.bezelStyle = .roundedBezel

        let passLabel = sectionLabel("PASSWORD")
        passwordField.placeholderString = "\u{2022}\u{2022}\u{2022}\u{2022}\u{2022}\u{2022}\u{2022}\u{2022}"
        passwordField.font = .systemFont(ofSize: 13)
        passwordField.focusRingType = .none
        passwordField.bezelStyle = .roundedBezel

        loginButton.title = "Sign In"
        loginButton.bezelStyle = .rounded
        loginButton.font = .systemFont(ofSize: 13, weight: .medium)
        loginButton.target = self
        loginButton.action = #selector(doLogin)
        loginButton.wantsLayer = true
        loginButton.layer?.cornerRadius = 8
        loginButton.keyEquivalent = "\r"

        let stack = NSStackView(views: [emailLabel, emailField, passLabel, passwordField, loginButton])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false

        passwordContainer.translatesAutoresizingMaskIntoConstraints = false
        passwordContainer.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: passwordContainer.topAnchor),
            stack.bottomAnchor.constraint(equalTo: passwordContainer.bottomAnchor),
            stack.leadingAnchor.constraint(equalTo: passwordContainer.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: passwordContainer.trailingAnchor),
            emailField.widthAnchor.constraint(equalToConstant: 280),
            passwordField.widthAnchor.constraint(equalToConstant: 280),
            loginButton.widthAnchor.constraint(equalToConstant: 280),
            emailLabel.leadingAnchor.constraint(equalTo: emailField.leadingAnchor),
            passLabel.leadingAnchor.constraint(equalTo: passwordField.leadingAnchor),
        ])

        stack.setCustomSpacing(4, after: emailLabel)
        stack.setCustomSpacing(12, after: emailField)
        stack.setCustomSpacing(4, after: passLabel)
        stack.setCustomSpacing(16, after: passwordField)
    }

    private func buildMagicLinkContainer() {
        let emailLabel = sectionLabel("EMAIL")
        magicEmailField.placeholderString = "you@example.com"
        magicEmailField.font = .systemFont(ofSize: 13)
        magicEmailField.focusRingType = .none
        magicEmailField.bezelStyle = .roundedBezel

        sendLinkButton.title = "Send Link"
        sendLinkButton.bezelStyle = .rounded
        sendLinkButton.font = .systemFont(ofSize: 13, weight: .medium)
        sendLinkButton.target = self
        sendLinkButton.action = #selector(doSendMagicLink)
        sendLinkButton.wantsLayer = true
        sendLinkButton.layer?.cornerRadius = 8
        sendLinkButton.keyEquivalent = "\r"

        magicStatusLabel.font = .systemFont(ofSize: 11)
        magicStatusLabel.textColor = .secondaryLabelColor
        magicStatusLabel.alignment = .center
        magicStatusLabel.lineBreakMode = .byWordWrapping
        magicStatusLabel.maximumNumberOfLines = 2
        magicStatusLabel.alphaValue = 0

        checkLinkButton.title = "I\u{2019}ve clicked the link"
        checkLinkButton.bezelStyle = .rounded
        checkLinkButton.font = .systemFont(ofSize: 12, weight: .regular)
        checkLinkButton.target = self
        checkLinkButton.action = #selector(doCheckLink)
        checkLinkButton.isHidden = true

        let stack = NSStackView(views: [emailLabel, magicEmailField, sendLinkButton, magicStatusLabel, checkLinkButton])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false

        magicLinkContainer.translatesAutoresizingMaskIntoConstraints = false
        magicLinkContainer.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: magicLinkContainer.topAnchor),
            stack.bottomAnchor.constraint(equalTo: magicLinkContainer.bottomAnchor),
            stack.leadingAnchor.constraint(equalTo: magicLinkContainer.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: magicLinkContainer.trailingAnchor),
            magicEmailField.widthAnchor.constraint(equalToConstant: 280),
            sendLinkButton.widthAnchor.constraint(equalToConstant: 280),
            magicStatusLabel.widthAnchor.constraint(lessThanOrEqualToConstant: 280),
            emailLabel.leadingAnchor.constraint(equalTo: magicEmailField.leadingAnchor),
        ])

        stack.setCustomSpacing(4, after: emailLabel)
        stack.setCustomSpacing(16, after: magicEmailField)
    }

    private func buildSignUpContainer() {
        let header = sectionLabel("CREATE ACCOUNT")

        let emailLabel = sectionLabel("EMAIL")
        signUpEmailField.placeholderString = "you@example.com"
        signUpEmailField.font = .systemFont(ofSize: 13)
        signUpEmailField.focusRingType = .none
        signUpEmailField.bezelStyle = .roundedBezel

        let passLabel = sectionLabel("PASSWORD")
        signUpPasswordField.placeholderString = "At least 6 characters"
        signUpPasswordField.font = .systemFont(ofSize: 13)
        signUpPasswordField.focusRingType = .none
        signUpPasswordField.bezelStyle = .roundedBezel

        signUpButton.title = "Create Account"
        signUpButton.bezelStyle = .rounded
        signUpButton.font = .systemFont(ofSize: 13, weight: .medium)
        signUpButton.target = self
        signUpButton.action = #selector(doSignUp)
        signUpButton.wantsLayer = true
        signUpButton.layer?.cornerRadius = 8

        let stack = NSStackView(views: [header, emailLabel, signUpEmailField, passLabel, signUpPasswordField, signUpButton])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false

        signUpContainer.translatesAutoresizingMaskIntoConstraints = false
        signUpContainer.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: signUpContainer.topAnchor),
            stack.bottomAnchor.constraint(equalTo: signUpContainer.bottomAnchor),
            stack.leadingAnchor.constraint(equalTo: signUpContainer.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: signUpContainer.trailingAnchor),
            signUpEmailField.widthAnchor.constraint(equalToConstant: 280),
            signUpPasswordField.widthAnchor.constraint(equalToConstant: 280),
            signUpButton.widthAnchor.constraint(equalToConstant: 280),
            emailLabel.leadingAnchor.constraint(equalTo: signUpEmailField.leadingAnchor),
            passLabel.leadingAnchor.constraint(equalTo: signUpPasswordField.leadingAnchor),
        ])

        stack.setCustomSpacing(8, after: header)
        stack.setCustomSpacing(4, after: emailLabel)
        stack.setCustomSpacing(12, after: signUpEmailField)
        stack.setCustomSpacing(4, after: passLabel)
        stack.setCustomSpacing(16, after: signUpPasswordField)
    }

    // MARK: - Mode Switching

    @objc private func modeChanged() {
        let isPassword = modeSegment.selectedSegment == 0
        passwordContainer.isHidden = !isPassword
        magicLinkContainer.isHidden = isPassword
        hideStatus()

        // Swap key equivalent so Enter submits whichever mode is visible
        loginButton.keyEquivalent = isPassword ? "\r" : ""
        sendLinkButton.keyEquivalent = isPassword ? "" : "\r"
    }

    // MARK: - Password Login

    @objc private func doLogin() {
        let email = emailField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        let password = passwordField.stringValue
        guard !email.isEmpty, !password.isEmpty else {
            showError("Enter your email and password.")
            return
        }

        loginButton.isEnabled = false
        loginButton.title = "Signing in\u{2026}"

        Task {
            do {
                try await AuthManager.shared.login(email: email, password: password)
                await CreditManager.shared.fetchBalance()
                onLoginSuccess?()
            } catch let error as AuthError {
                showError(error.userMessage)
            } catch {
                showError(error.localizedDescription)
            }
            loginButton.isEnabled = true
            loginButton.title = "Sign In"
        }
    }

    // MARK: - Magic Link

    @objc private func doSendMagicLink() {
        let email = magicEmailField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !email.isEmpty, email.contains("@") else {
            showError("Enter a valid email address.")
            return
        }

        sendLinkButton.isEnabled = false
        sendLinkButton.title = "Sending\u{2026}"

        Task {
            do {
                try await AuthManager.shared.sendMagicLink(email: email)
                showMagicLinkSent()
            } catch let error as AuthError {
                showError(error.userMessage)
            } catch {
                showError(error.localizedDescription)
            }
            sendLinkButton.isEnabled = true
            sendLinkButton.title = "Send Link"
        }
    }

    private func showMagicLinkSent() {
        magicStatusLabel.stringValue = "Check your email for a sign-in link."
        magicStatusLabel.textColor = .secondaryLabelColor
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.2
            magicStatusLabel.animator().alphaValue = 1
        }
        checkLinkButton.isHidden = false
    }

    @objc private func doCheckLink() {
        // If the deep link callback already fired, AuthManager will be logged in.
        if AuthManager.shared.isLoggedIn {
            Task {
                await CreditManager.shared.fetchBalance()
                onLoginSuccess?()
            }
        } else {
            showError("No sign-in detected yet. Click the link in your email first.")
        }
    }

    // MARK: - Sign Up

    @objc private func doSignUp() {
        let email = signUpEmailField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        let password = signUpPasswordField.stringValue
        guard !email.isEmpty, email.contains("@") else {
            showError("Enter a valid email address.")
            return
        }
        guard password.count >= 6 else {
            showError("Password must be at least 6 characters.")
            return
        }

        signUpButton.isEnabled = false
        signUpButton.title = "Creating account\u{2026}"

        Task {
            do {
                try await AuthManager.shared.signUp(email: email, password: password)
                await CreditManager.shared.fetchBalance()
                onLoginSuccess?()
            } catch let error as AuthError {
                showError(error.userMessage)
            } catch {
                showError(error.localizedDescription)
            }
            signUpButton.isEnabled = true
            signUpButton.title = "Create Account"
        }
    }

    // MARK: - Auth Callback Observer

    private func observeAuthCallback() {
        authObserver = NotificationCenter.default.addObserver(
            forName: .authLoginDidSucceed,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            MainActor.assumeIsolated {
                guard let self else { return }
                Task {
                    await CreditManager.shared.fetchBalance()
                    self.onLoginSuccess?()
                }
            }
        }
    }

    // MARK: - Navigation

    @objc private func openResetPassword() {
        if let url = URL(string: KolaConfig.resetPasswordURL) {
            NSWorkspace.shared.open(url)
        }
    }

    @objc private func openSupport() {
        if let url = URL(string: KolaConfig.supportURL) {
            NSWorkspace.shared.open(url)
        }
    }

    // MARK: - Status

    private func showError(_ msg: String) {
        statusLabel.stringValue = msg
        statusLabel.textColor = .systemOrange
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.2
            statusLabel.animator().alphaValue = 1
        }
    }

    private func hideStatus() {
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.15
            statusLabel.animator().alphaValue = 0
        }
    }

    // MARK: - Helpers

    private func sectionLabel(_ text: String) -> NSTextField {
        let label = NSTextField(labelWithString: text)
        label.font = .systemFont(ofSize: 10, weight: .semibold)
        label.textColor = .quaternaryLabelColor
        return label
    }

    private func makeLink(_ text: String) -> NSButton {
        let btn = NSButton(title: text, target: nil, action: nil)
        btn.isBordered = false
        btn.font = .systemFont(ofSize: 10)
        btn.contentTintColor = .tertiaryLabelColor
        return btn
    }

    private func makeDivider(text: String) -> NSView {
        let container = NSView()
        container.translatesAutoresizingMaskIntoConstraints = false

        let left = NSBox()
        left.boxType = .separator
        left.translatesAutoresizingMaskIntoConstraints = false

        let label = NSTextField(labelWithString: text)
        label.font = .systemFont(ofSize: 10)
        label.textColor = .quaternaryLabelColor
        label.alignment = .center
        label.translatesAutoresizingMaskIntoConstraints = false

        let right = NSBox()
        right.boxType = .separator
        right.translatesAutoresizingMaskIntoConstraints = false

        container.addSubview(left)
        container.addSubview(label)
        container.addSubview(right)

        NSLayoutConstraint.activate([
            container.widthAnchor.constraint(equalToConstant: 280),
            container.heightAnchor.constraint(equalToConstant: 20),
            left.leadingAnchor.constraint(equalTo: container.leadingAnchor),
            left.centerYAnchor.constraint(equalTo: container.centerYAnchor),
            left.trailingAnchor.constraint(equalTo: label.leadingAnchor, constant: -8),
            label.centerXAnchor.constraint(equalTo: container.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: container.centerYAnchor),
            right.leadingAnchor.constraint(equalTo: label.trailingAnchor, constant: 8),
            right.trailingAnchor.constraint(equalTo: container.trailingAnchor),
            right.centerYAnchor.constraint(equalTo: container.centerYAnchor),
        ])

        return container
    }
}
