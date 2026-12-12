import Foundation

struct AnthropicProvider: AnswerProvider {
    let name = "Anthropic"
    let modelID: String
    private let apiKey: String
    private let timeout: TimeInterval

    init(apiKey: String, model: String = "claude-sonnet-4-20250514", timeout: TimeInterval = 60) {
        self.apiKey = apiKey
        self.modelID = model
        self.timeout = timeout
    }

    func stream(prompt: String) async throws -> AsyncThrowingStream<String, Error> {
        guard let url = URL(string: "https://api.anthropic.com/v1/messages") else {
            throw ProviderError.badResponse(statusCode: 0, body: "Bad URL")
        }
        var request = URLRequest(url: url, timeoutInterval: timeout)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "content-type")
        request.setValue(apiKey, forHTTPHeaderField: "x-api-key")
        request.setValue("2023-06-01", forHTTPHeaderField: "anthropic-version")

        let body: [String: Any] = [
            "model": modelID,
            "max_tokens": 2048,
            "stream": true,
            "messages": [
                ["role": "user", "content": prompt]
            ],
            "system": "You are a concise exam study assistant. Give direct, accurate answers. No markdown formatting, no code fences. Plain text only. Keep answers focused."
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)
        let builtRequest = request

        return AsyncThrowingStream { continuation in
            let task = Task {
                do {
                    let (bytes, response) = try await SecureSession.bytes(for: builtRequest)
                    guard let http = response as? HTTPURLResponse else {
                        continuation.finish(throwing: ProviderError.badResponse(statusCode: 0, body: "No HTTP response"))
                        return
                    }

                    switch http.statusCode {
                    case 200:
                        break
                    case 401:
                        continuation.finish(throwing: ProviderError.unauthorized)
                        return
                    case 429:
                        let retry = http.value(forHTTPHeaderField: "retry-after").flatMap(TimeInterval.init)
                        continuation.finish(throwing: ProviderError.rateLimited(retryAfter: retry))
                        return
                    case 529:
                        continuation.finish(throwing: ProviderError.overloaded)
                        return
                    default:
                        var body = ""
                        for try await line in bytes.lines { body += line; if body.count > 500 { break } }
                        continuation.finish(throwing: ProviderError.badResponse(statusCode: http.statusCode, body: body))
                        return
                    }

                    for try await line in bytes.lines {
                        if Task.isCancelled { break }
                        guard line.hasPrefix("data: ") else { continue }
                        let payload = String(line.dropFirst(6))
                        if payload == "[DONE]" { break }

                        guard let data = payload.data(using: .utf8),
                              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                              let type = json["type"] as? String else { continue }

                        if type == "content_block_delta",
                           let delta = json["delta"] as? [String: Any],
                           let text = delta["text"] as? String {
                            continuation.yield(text)
                        }
                    }
                    continuation.finish()
                } catch is CancellationError {
                    continuation.finish()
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
}
