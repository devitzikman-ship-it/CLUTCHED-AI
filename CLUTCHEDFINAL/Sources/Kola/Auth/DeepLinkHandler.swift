import AppKit

/// Handles the `clutchedai://` URL scheme for magic link auth callbacks.
///
/// When a user clicks the magic link in their email, the browser redirects to
/// `clutchedai://auth/callback?access_token=...&refresh_token=...`.
/// macOS routes the URL to this app via the registered URL scheme (Info.plist).
/// This handler extracts the tokens and stores them through AuthManager.
@MainActor
final class DeepLinkHandler {
    static let shared = DeepLinkHandler()
    private init() {}

    /// Register this handler with the system to receive `clutchedai://` URLs.
    func register() {
        NSAppleEventManager.shared().setEventHandler(
            self,
            andSelector: #selector(handleURLEvent(_:withReply:)),
            forEventClass: AEEventClass(kInternetEventClass),
            andEventID: AEEventID(kAEGetURL)
        )
    }

    @objc private func handleURLEvent(
        _ event: NSAppleEventDescriptor,
        withReply reply: NSAppleEventDescriptor
    ) {
        guard let urlString = event.paramDescriptor(forKeyword: keyDirectObject)?.stringValue,
              let url = URL(string: urlString)
        else { return }

        handleURL(url)
    }

    /// Parse a callback URL and store tokens if valid.
    func handleURL(_ url: URL) {
        // Expected format: clutchedai://auth/callback#access_token=...&refresh_token=...
        // or:              clutchedai://auth/callback?access_token=...&refresh_token=...
        //
        // Supabase sends tokens in the URL fragment (#), but some redirects convert
        // them to query parameters (?). Handle both.

        // XOR-decoded scheme and host to avoid plaintext in binary
        let schemeBytes: [UInt8] = [0x39, 0x36, 0x2F, 0x2E, 0x39, 0x32, 0x3F, 0x3E, 0x3B, 0x33]
        let hostBytes: [UInt8] = [0x3B, 0x2F, 0x2E, 0x32]
        let expectedScheme = String(bytes: schemeBytes.map { $0 ^ 0x5A }, encoding: .utf8) ?? ""
        let expectedHost = String(bytes: hostBytes.map { $0 ^ 0x5A }, encoding: .utf8) ?? ""
        guard url.scheme == expectedScheme, url.host == expectedHost else { return }

        let params = parseParams(from: url)

        guard let accessToken = params["access_token"],
              let refreshToken = params["refresh_token"],
              !accessToken.isEmpty,
              !refreshToken.isEmpty
        else {
            #if DEBUG
            NSLog("Auth callback missing tokens")
            #endif
            return
        }

        Task { @MainActor in
            await AuthManager.shared.handleDeepLinkTokens(
                accessToken: accessToken,
                refreshToken: refreshToken
            )
        }
    }

    /// Parse parameters from either the query string or the fragment.
    /// Supabase typically puts tokens in the fragment (#access_token=...).
    private func parseParams(from url: URL) -> [String: String] {
        var params: [String: String] = [:]

        // Try query parameters first
        if let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
           let items = components.queryItems {
            for item in items {
                if let value = item.value {
                    params[item.name] = value
                }
            }
        }

        // Also parse fragment (Supabase default for implicit flow)
        if let fragment = url.fragment {
            let pairs = fragment.components(separatedBy: "&")
            for pair in pairs {
                let parts = pair.components(separatedBy: "=")
                if parts.count == 2,
                   let key = parts.first,
                   let value = parts.last {
                    let decodedValue = value.removingPercentEncoding ?? value
                    params[key] = decodedValue
                }
            }
        }

        return params
    }
}
