import Foundation

struct OpenAIProvider: AnswerProvider {
    let name = "OpenAI"
    let modelID: String
    private let apiKey: String
    private let timeout: TimeInterval

    init(apiKey: String, model: String = "gpt-4o", timeout: TimeInterval = 60) {
        self.apiKey = apiKey
        self.modelID = model
        self.timeout = timeout
    }

    func stream(prompt: String) async throws -> AsyncThrowingStream<String, Error> {
        guard let url = URL(string: "https://api.openai.com/v1/chat/completions") else {
            throw ProviderError.badResponse(statusCode: 0, body: "Bad URL")
        }
        var request = URLRequest(url: url, timeoutInterval: timeout)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")

        let body: [String: Any] = [
            "model": modelID,
            "max_tokens": 2048,
            "stream": true,
            "messages": [
                ["role": "system", "content": "You are a concise exam study assistant. Give direct, accurate answers. No markdown formatting, no code fences. Plain text only. Keep answers focused."],
                ["role": "user", "content": prompt],
            ],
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
                              let choices = json["choices"] as? [[String: Any]],
                              let delta = choices.first?["delta"] as? [String: Any],
                              let content = delta["content"] as? String else { continue }

                        continuation.yield(content)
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
