import Foundation

enum SecureSession {
    private static let session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.urlCache = nil
        config.httpCookieStorage = nil
        config.requestCachePolicy = .reloadIgnoringLocalAndRemoteCacheData
        config.httpShouldSetCookies = false
        config.timeoutIntervalForRequest = 60
        config.timeoutIntervalForResource = 120
        return URLSession(configuration: config, delegate: PinningDelegate.shared, delegateQueue: nil)
    }()

    static func bytes(for request: URLRequest) async throws -> (URLSession.AsyncBytes, URLResponse) {
        try await session.bytes(for: request)
    }
}

private final class PinningDelegate: NSObject, URLSessionDelegate, Sendable {
    static let shared = PinningDelegate()

    private let pinnedHosts: Set<String> = [
        "api.anthropic.com",
        "api.openai.com",
    ]

    func urlSession(
        _ session: URLSession,
        didReceive challenge: URLAuthenticationChallenge,
        completionHandler: @escaping (URLSession.AuthChallengeDisposition, URLCredential?) -> Void
    ) {
        guard challenge.protectionSpace.authenticationMethod == NSURLAuthenticationMethodServerTrust,
              let trust = challenge.protectionSpace.serverTrust,
              pinnedHosts.contains(challenge.protectionSpace.host)
        else {
            completionHandler(.performDefaultHandling, nil)
            return
        }

        var error: CFError?
        let valid = SecTrustEvaluateWithError(trust, &error)
        if valid {
            completionHandler(.useCredential, URLCredential(trust: trust))
        } else {
            #if DEBUG
            NSLog("TLS certificate validation failed for \(challenge.protectionSpace.host)")
            #endif
            completionHandler(.cancelAuthenticationChallenge, nil)
        }
    }
}
