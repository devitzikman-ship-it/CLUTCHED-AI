import Foundation

enum ProviderKind: String, CaseIterable, Sendable {
    case anthropic = "anthropic"
    case openai = "openai"

    var displayName: String {
        switch self {
        case .anthropic: return "Anthropic (Claude)"
        case .openai: return "OpenAI (GPT)"
        }
    }

    var defaultModel: String {
        switch self {
        case .anthropic: return "claude-sonnet-4-20250514"
        case .openai: return "gpt-4o"
        }
    }

    var availableModels: [String] {
        switch self {
        case .anthropic: return ["claude-sonnet-4-20250514", "claude-haiku-4-5-20251001", "claude-opus-4-6"]
        case .openai: return ["gpt-4o", "gpt-4o-mini", "o3-mini"]
        }
    }
}

@MainActor
final class ProviderRegistry {
    static let shared = ProviderRegistry()

    private let providerKey = "sys.activeProvider"
    private let modelKeyPrefix = "sys.model."

    var activeKind: ProviderKind {
        get {
            let raw = UserDefaults.standard.string(forKey: providerKey) ?? ""
            return ProviderKind(rawValue: raw) ?? .anthropic
        }
        set {
            UserDefaults.standard.set(newValue.rawValue, forKey: providerKey)
        }
    }

    func selectedModel(for kind: ProviderKind) -> String {
        UserDefaults.standard.string(forKey: modelKeyPrefix + kind.rawValue) ?? kind.defaultModel
    }

    func setModel(_ model: String, for kind: ProviderKind) {
        UserDefaults.standard.set(model, forKey: modelKeyPrefix + kind.rawValue)
    }

    func activeProvider() -> (any AnswerProvider)? {
        let kind = activeKind
        guard let key = KeychainStore.load(account: kind.rawValue), !key.isEmpty else {
            return nil
        }
        let model = selectedModel(for: kind)
        switch kind {
        case .anthropic:
            return AnthropicProvider(apiKey: key, model: model)
        case .openai:
            return OpenAIProvider(apiKey: key, model: model)
        }
    }

    private init() {}
}
