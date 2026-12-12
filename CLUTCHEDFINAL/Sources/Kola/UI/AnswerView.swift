import AppKit

enum AnswerStatus {
    case idle
    case loading
    case streaming
    case done
    case error(String)
}

@MainActor
final class AnswerView: NSView {
    private let textView = NSTextView()
    private let statusLabel = NSTextField(labelWithString: "")
    private let copyButton = NSButton(title: "Copy", target: nil, action: nil)
    private let expandButton = NSButton(title: "Expand", target: nil, action: nil)
    private var fullText = ""
    private let visibleCap = 2000
    private var isExpanded = false

    override init(frame: NSRect) {
        super.init(frame: frame)
        setup()
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setup()
    }

    private func setup() {
        textView.isEditable = false
        textView.isSelectable = true
        textView.drawsBackground = false
        textView.isRichText = false
        textView.font = .monospacedSystemFont(ofSize: 12.5, weight: .regular)
        textView.textColor = .labelColor
        textView.textContainerInset = NSSize(width: 0, height: 4)
        textView.textContainer?.lineFragmentPadding = 0
        textView.isVerticallyResizable = true
        textView.isHorizontallyResizable = false
        textView.autoresizingMask = [.width]

        statusLabel.font = .systemFont(ofSize: 11, weight: .medium)
        statusLabel.textColor = .secondaryLabelColor

        copyButton.target = self
        copyButton.action = #selector(copyAnswer)
        copyButton.bezelStyle = .accessoryBarAction
        copyButton.font = .systemFont(ofSize: 11)
        copyButton.isHidden = true

        expandButton.target = self
        expandButton.action = #selector(toggleExpand)
        expandButton.bezelStyle = .accessoryBarAction
        expandButton.font = .systemFont(ofSize: 11)
        expandButton.isHidden = true

        for v in [statusLabel, textView, copyButton, expandButton] as [NSView] {
            v.translatesAutoresizingMaskIntoConstraints = false
            addSubview(v)
        }

        NSLayoutConstraint.activate([
            statusLabel.topAnchor.constraint(equalTo: topAnchor),
            statusLabel.leadingAnchor.constraint(equalTo: leadingAnchor),

            copyButton.centerYAnchor.constraint(equalTo: statusLabel.centerYAnchor),
            copyButton.trailingAnchor.constraint(equalTo: trailingAnchor),

            expandButton.centerYAnchor.constraint(equalTo: statusLabel.centerYAnchor),
            expandButton.trailingAnchor.constraint(equalTo: copyButton.leadingAnchor, constant: -4),

            textView.topAnchor.constraint(equalTo: statusLabel.bottomAnchor, constant: 4),
            textView.leadingAnchor.constraint(equalTo: leadingAnchor),
            textView.trailingAnchor.constraint(equalTo: trailingAnchor),
            textView.bottomAnchor.constraint(equalTo: bottomAnchor),
        ])
    }

    func clear() {
        fullText = ""
        isExpanded = false
        textView.string = ""
        copyButton.isHidden = true
        expandButton.isHidden = true
        statusLabel.stringValue = ""
    }

    func setStatus(_ status: AnswerStatus) {
        switch status {
        case .idle:
            statusLabel.stringValue = ""
            copyButton.isHidden = true
        case .loading:
            statusLabel.stringValue = "Thinking…"
            statusLabel.textColor = .secondaryLabelColor
            copyButton.isHidden = true
        case .streaming:
            statusLabel.stringValue = "Answering…"
            statusLabel.textColor = .secondaryLabelColor
        case .done:
            statusLabel.stringValue = "Done"
            statusLabel.textColor = .secondaryLabelColor
            copyButton.isHidden = false
            updateExpandVisibility()
        case .error(let msg):
            statusLabel.stringValue = msg
            statusLabel.textColor = .systemRed
            copyButton.isHidden = true
        }
    }

    func appendText(_ chunk: String) {
        fullText += chunk
        updateVisibleText()
        scrollToBottom()
    }

    private func updateVisibleText() {
        if isExpanded || fullText.count <= visibleCap {
            textView.string = fullText
        } else {
            let truncated = String(fullText.prefix(visibleCap))
            textView.string = truncated + "\n…"
        }
    }

    private func updateExpandVisibility() {
        expandButton.isHidden = fullText.count <= visibleCap
        expandButton.title = isExpanded ? "Collapse" : "Expand"
    }

    private func scrollToBottom() {
        let range = NSRange(location: textView.string.count, length: 0)
        textView.scrollRangeToVisible(range)
    }

    @objc private func copyAnswer() {
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(fullText, forType: .string)

        let prev = copyButton.title
        copyButton.title = "Copied"
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { [weak self] in
            self?.copyButton.title = prev
        }
    }

    @objc private func toggleExpand() {
        isExpanded.toggle()
        updateVisibleText()
        updateExpandVisibility()
        if !isExpanded {
            textView.scrollToBeginningOfDocument(nil)
        }
    }
}
