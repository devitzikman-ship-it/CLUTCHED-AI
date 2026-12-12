import AppKit

@MainActor
final class OverlayViewController: NSViewController {
    private let inputField = NSTextField()
    private let answerView = AnswerView()
    private let settingsPanel = SettingsPanel()
    private let answerScrollView = NSScrollView()
    private let positionLabel = NSTextField(labelWithString: "")
    private let navBack = NSButton(title: "\u{25C0}", target: nil, action: nil)
    private let navForward = NSButton(title: "\u{25B6}", target: nil, action: nil)
    private let creditLabel = NSTextField(labelWithString: "")
    private let tierSegment = NSSegmentedControl(labels: ["Fast", "Smart"], trackingMode: .selectOne, target: nil, action: nil)
    private var currentTask: Task<Void, Never>?
    private var isShowingSettings = false
    private var chatThread: ChatThread?
    private var currentStreamedAnswer = ""
    private var currentTier: ModelTier = .smart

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
        setupInput()
        setupTierBar()
        setupNavBar()
        setupAnswerArea()
        setupSettingsPanel()
        layoutSubviews()
        updateCreditDisplay()

        CreditManager.shared.onBalanceChanged = { [weak self] _ in
            MainActor.assumeIsolated {
                self?.updateCreditDisplay()
            }
        }
    }

    func showSettings() {
        isShowingSettings.toggle()
        settingsPanel.isHidden = !isShowingSettings
        answerScrollView.isHidden = isShowingSettings
    }

    private func setupInput() {
        inputField.placeholderString = "Ask a question... (\u{2318}\u{23CE} for chat)"
        inputField.isBordered = false
        inputField.drawsBackground = false
        inputField.font = .systemFont(ofSize: 14)
        inputField.textColor = .labelColor
        inputField.focusRingType = .none
        inputField.cell?.wraps = true
        inputField.cell?.isScrollable = false
        inputField.translatesAutoresizingMaskIntoConstraints = false
        inputField.delegate = self
        view.addSubview(inputField)
    }

    private func setupTierBar() {
        tierSegment.selectedSegment = 1
        tierSegment.segmentStyle = .capsule
        tierSegment.target = self
        tierSegment.action = #selector(tierChanged)
        tierSegment.translatesAutoresizingMaskIntoConstraints = false
        tierSegment.font = .systemFont(ofSize: 10, weight: .medium)
        view.addSubview(tierSegment)

        creditLabel.font = .monospacedSystemFont(ofSize: 10, weight: .medium)
        creditLabel.textColor = .secondaryLabelColor
        creditLabel.alignment = .right
        creditLabel.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(creditLabel)
    }

    private func setupNavBar() {
        positionLabel.font = .monospacedSystemFont(ofSize: 11, weight: .medium)
        positionLabel.textColor = .secondaryLabelColor
        positionLabel.alignment = .center
        positionLabel.translatesAutoresizingMaskIntoConstraints = false

        navBack.target = self
        navBack.action = #selector(goBack)
        navBack.bezelStyle = .accessoryBarAction
        navBack.font = .systemFont(ofSize: 10)
        navBack.translatesAutoresizingMaskIntoConstraints = false

        navForward.target = self
        navForward.action = #selector(goForward)
        navForward.bezelStyle = .accessoryBarAction
        navForward.font = .systemFont(ofSize: 10)
        navForward.translatesAutoresizingMaskIntoConstraints = false

        view.addSubview(navBack)
        view.addSubview(positionLabel)
        view.addSubview(navForward)

        updateNavState()
    }

    private func setupAnswerArea() {
        answerScrollView.hasVerticalScroller = true
        answerScrollView.hasHorizontalScroller = false
        answerScrollView.drawsBackground = false
        answerScrollView.documentView = answerView
        answerScrollView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(answerScrollView)
    }

    private func setupSettingsPanel() {
        settingsPanel.isHidden = true
        settingsPanel.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(settingsPanel)
    }

    private func layoutSubviews() {
        let pad: CGFloat = 12
        NSLayoutConstraint.activate([
            inputField.topAnchor.constraint(equalTo: view.topAnchor, constant: pad),
            inputField.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: pad),
            inputField.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -pad),

            tierSegment.topAnchor.constraint(equalTo: inputField.bottomAnchor, constant: 6),
            tierSegment.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: pad),

            creditLabel.centerYAnchor.constraint(equalTo: tierSegment.centerYAnchor),
            creditLabel.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -pad),

            navBack.topAnchor.constraint(equalTo: tierSegment.bottomAnchor, constant: 6),
            navBack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: pad),
            navBack.widthAnchor.constraint(equalToConstant: 24),

            positionLabel.centerYAnchor.constraint(equalTo: navBack.centerYAnchor),
            positionLabel.centerXAnchor.constraint(equalTo: view.centerXAnchor),

            navForward.centerYAnchor.constraint(equalTo: navBack.centerYAnchor),
            navForward.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -pad),
            navForward.widthAnchor.constraint(equalToConstant: 24),

            answerScrollView.topAnchor.constraint(equalTo: navBack.bottomAnchor, constant: 6),
            answerScrollView.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: pad),
            answerScrollView.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -pad),
            answerScrollView.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -pad),

            settingsPanel.topAnchor.constraint(equalTo: inputField.bottomAnchor, constant: 8),
            settingsPanel.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: pad),
            settingsPanel.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -pad),
            settingsPanel.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -pad),
        ])
    }

    @objc private func tierChanged() {
        currentTier = tierSegment.selectedSegment == 0 ? .fast : .smart
        updateCreditDisplay()
    }

    private func updateCreditDisplay() {
        let bal = CreditManager.shared.balance
        creditLabel.stringValue = "\(bal) credits"
        creditLabel.textColor = bal > 5 ? .secondaryLabelColor : .systemOrange
    }

    private func submitQuestion(_ question: String, isChatContinuation: Bool = false) {
        currentTask?.cancel()
        answerView.clear()
        answerView.setStatus(.loading)
        currentStreamedAnswer = ""

        guard CreditManager.shared.canAfford(tier: currentTier) else {
            answerView.setStatus(.error("Not enough credits. Buy more in your account."))
            return
        }

        var history: [ChatMessage]?
        if isChatContinuation {
            if chatThread == nil {
                chatThread = ChatThread(providerKind: .anthropic, model: "proxy")
            }
            chatThread?.addUser(question)
            history = chatThread?.messages
        } else {
            chatThread = nil
        }

        LatencyTracer.begin(.ocrToFirstToken)
        var firstToken = true

        currentTask = Task {
            do {
                let stream = try await ProxyProvider.shared.stream(
                    question: question,
                    tier: currentTier,
                    history: history
                )
                answerView.setStatus(.streaming)
                for try await chunk in stream {
                    if Task.isCancelled { return }
                    if firstToken {
                        LatencyTracer.end(.ocrToFirstToken)
                        firstToken = false
                    }
                    currentStreamedAnswer += chunk
                    answerView.appendText(chunk)
                }
                answerView.setStatus(.done)

                AnswerHistory.shared.push(
                    question: question,
                    answer: currentStreamedAnswer,
                    provider: "System",
                    model: currentTier.displayName
                )
                chatThread?.addAssistant(currentStreamedAnswer)
                updateNavState()
                updateCreditDisplay()
            } catch is CancellationError {
                return
            } catch let error as ProxyError {
                answerView.setStatus(.error(error.userMessage))
            } catch let error as ProviderError {
                answerView.setStatus(.error(error.userMessage))
            } catch {
                answerView.setStatus(.error(error.localizedDescription))
            }
        }
    }

    @objc private func goBack() {
        guard let entry = AnswerHistory.shared.goBack() else { return }
        showHistoryEntry(entry)
    }

    @objc private func goForward() {
        guard let entry = AnswerHistory.shared.goForward() else { return }
        showHistoryEntry(entry)
    }

    private func showHistoryEntry(_ entry: AnswerEntry) {
        answerView.clear()
        answerView.appendText(entry.answer)
        answerView.setStatus(.done)
        inputField.stringValue = entry.question
        updateNavState()
    }

    private func updateNavState() {
        let history = AnswerHistory.shared
        navBack.isEnabled = history.canGoBack
        navForward.isEnabled = history.canGoForward
        positionLabel.stringValue = history.positionLabel

        let hidden = history.isEmpty
        navBack.isHidden = hidden
        navForward.isHidden = hidden
        positionLabel.isHidden = hidden
    }

    override func keyDown(with event: NSEvent) {
        let flags = event.modifierFlags.intersection(.deviceIndependentFlagsMask)

        if event.keyCode == 53 {
            view.window?.orderOut(nil)
            return
        }

        if flags.contains(.command) && event.keyCode == 8 {
            NSPasteboard.general.clearContents()
            if let entry = AnswerHistory.shared.current {
                NSPasteboard.general.setString(entry.answer, forType: .string)
            }
            return
        }

        if event.keyCode == 123 { goBack(); return }
        if event.keyCode == 124 { goForward(); return }

        super.keyDown(with: event)
    }
}

extension OverlayViewController: NSTextFieldDelegate {
    func control(_ control: NSControl, textView: NSTextView, doCommandBy commandSelector: Selector) -> Bool {
        if commandSelector == #selector(NSResponder.insertNewline(_:)) {
            let flags = NSEvent.modifierFlags
            let text = inputField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !text.isEmpty else { return true }

            if flags.contains(.command) {
                submitQuestion(text, isChatContinuation: true)
            } else {
                submitQuestion(text)
            }
            return true
        }
        return false
    }
}
