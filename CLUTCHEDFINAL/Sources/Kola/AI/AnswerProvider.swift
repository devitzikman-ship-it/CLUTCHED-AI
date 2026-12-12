import Foundation

enum ProviderError: Error, LocalizedError, Sendable {
    case unauthorized
    case rateLimited(retryAfter: TimeInterval?)
    case overloaded
    case timeout
    case badResponse(statusCode: Int, body: String)
    case networkError(String)
    case noAPIKey

    var userMessage: String {
        switch self {
        case .unauthorized:
            return "Invalid API key. Check Settings."
        case .rateLimited(let retry):
            if let retry {
                return "Rate limited. Try again in \(Int(retry))s."
            }
            return "Rate limited. Wait a moment."
        case .overloaded:
            return "API is overloaded. Try again shortly."
        case .timeout:
            return "Request timed out."
        case .badResponse(let code, let body):
            return "Error \(code): \(String(body.prefix(120)))"
        case .networkError(let desc):
            return "Network error: \(desc)"
        case .noAPIKey:
            return "No API key configured. Open Settings."
        }
    }

    var errorDescription: String? { userMessage }
}

protocol AnswerProvider: Sendable {
    var name: String { get }
    var modelID: String { get }
    func stream(prompt: String) async throws -> AsyncThrowingStream<String, Error>
}
