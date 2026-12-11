import Foundation

struct AnswerEntry: Sendable {
    let question: String
    let answer: String
    let provider: String
    let model: String
    let timestamp: Date
}

@MainActor
final class AnswerHistory {
    static let shared = AnswerHistory()

    private var entries: [AnswerEntry] = []
    private(set) var currentIndex: Int = -1

    var count: Int { entries.count }
    var isEmpty: Bool { entries.isEmpty }

    var current: AnswerEntry? {
        guard currentIndex >= 0, currentIndex < entries.count else { return nil }
        return entries[currentIndex]
    }

    var positionLabel: String {
        guard !isEmpty else { return "" }
        return "\(currentIndex + 1) / \(entries.count)"
    }

    func push(question: String, answer: String, provider: String, model: String) {
        let entry = AnswerEntry(
            question: question,
            answer: answer,
            provider: provider,
            model: model,
            timestamp: Date()
        )
        entries.append(entry)
        currentIndex = entries.count - 1
    }

    var canGoBack: Bool { currentIndex > 0 }
    var canGoForward: Bool { currentIndex < entries.count - 1 }

    func goBack() -> AnswerEntry? {
        guard canGoBack else { return nil }
        currentIndex -= 1
        return current
    }

    func goForward() -> AnswerEntry? {
        guard canGoForward else { return nil }
        currentIndex += 1
        return current
    }

    func goToLatest() -> AnswerEntry? {
        guard !isEmpty else { return nil }
        currentIndex = entries.count - 1
        return current
    }

    func clear() {
        entries.removeAll()
        currentIndex = -1
    }

    private init() {}
}
