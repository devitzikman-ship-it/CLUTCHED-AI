import Foundation

enum ProxyError: Error, LocalizedError, Sendable {
    case insufficientCredits(have: Int, need: Int)
    case notAuthenticated

    var userMessage: String {
        switch self {
        case .insufficientCredits(let have, let need):
            return "Not enough credits (\(have)/\(need)). Tap Buy Credits."
        case .notAuthenticated:
            return "Not signed in."
        }
    }

    var errorDescription: String? { userMessage }
}

@MainActor
final class ProxyProvider {
    static let shared = ProxyProvider()

    func stream(
        question: String,
        tier: ModelTier,
        history: [ChatMessage]? = nil,
        imageBase64: String? = nil
    ) async throws -> AsyncThrowingStream<String, Error> {
        guard let token = AuthManager.shared.accessToken else {
            throw ProxyError.notAuthenticated
        }

        guard CreditManager.shared.canAfford(tier: tier) else {
            throw ProxyError.insufficientCredits(
                have: CreditManager.shared.balance,
                need: tier.creditCost
            )
        }

        guard let url = URL(string: "\(KolaConfig.supabaseURL)/functions/v1/ask") else {
            throw ProviderError.badResponse(statusCode: 0, body: "Bad URL")
        }

        var request = URLRequest(url: url, timeoutInterval: 60)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")

        var body: [String: Any] = [
            "question": question,
            "tier": tier.rawValue,
        ]

        if let history, !history.isEmpty {
            body["history"] = history.map { ["role": $0.role.rawValue, "content": $0.content] }
        }

        if let imageBase64 {
            body["image"] = imageBase64
        }

        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        return AsyncThrowingStream { continuation in
            let task = Task {
                do {
                    var (bytes, response) = try await SecureSession.bytes(for: request)

                    if let http = response as? HTTPURLResponse, http.statusCode == 401 {
                        try await AuthManager.shared.refreshSession()
                        guard let newToken = AuthManager.shared.accessToken else {
                            continuation.finish(throwing: ProxyError.notAuthenticated)
                            return
                        }
                        var retry = request
                        retry.setValue("Bearer \(newToken)", forHTTPHeaderField: "Authorization")
                        retry.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")
                        (bytes, response) = try await SecureSession.bytes(for: retry)
                    }

                    guard let http = response as? HTTPURLResponse else {
                        continuation.finish(throwing: ProviderError.badResponse(statusCode: 0, body: "No HTTP response"))
                        return
                    }

                    switch http.statusCode {
                    case 200:
                        break
                    case 402:
                        continuation.finish(throwing: ProxyError.insufficientCredits(
                            have: CreditManager.shared.balance,
                            need: tier.creditCost
                        ))
                        return
                    case 429:
                        continuation.finish(throwing: ProviderError.rateLimited(retryAfter: nil))
                        return
                    default:
                        var errBody = ""
                        for try await line in bytes.lines { errBody += line; if errBody.count > 500 { break } }
                        continuation.finish(throwing: ProviderError.badResponse(statusCode: http.statusCode, body: errBody))
                        return
                    }

                    for try await line in bytes.lines {
                        if Task.isCancelled { break }
                        guard line.hasPrefix("data: ") else { continue }
                        let payload = String(line.dropFirst(6))

                        guard let data = payload.data(using: .utf8),
                              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
                        else { continue }

                        if let text = json["t"] as? String {
                            continuation.yield(text)
                        }

                        if let done = json["done"] as? Bool, done {
                            if let credits = json["credits"] as? Int {
                                await MainActor.run { CreditManager.shared.updateBalance(credits) }
                            }
                            break
                        }

                        if let error = json["error"] as? String {
                            continuation.finish(throwing: ProviderError.badResponse(statusCode: 0, body: error))
                            return
                        }
                    }
                    continuation.finish()
                } catch is CancellationError {
                    continuation.finish()
                } catch let error as ProxyError {
                    continuation.finish(throwing: error)
                } catch let error as ProviderError {
                    continuation.finish(throwing: error)
                } catch {
                    if (error as NSError).code == NSURLErrorTimedOut {
                        continuation.finish(throwing: ProviderError.timeout)
                    } else {
                        continuation.finish(throwing: ProviderError.networkError(error.localizedDescription))
                    }
                }
            }

            continuation.onTermination = { _ in
                task.cancel()
            }
        }
    }

    private init() {}
}
