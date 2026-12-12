import Foundation

enum AuthError: Error, Sendable {
    case invalidCredentials
    case networkError
    case serverError(Int)
    case badResponse
    case notLoggedIn
    case sessionExpired
    case magicLinkFailed

    var userMessage: String {
        switch self {
        case .invalidCredentials: return "Invalid email or password."
        case .networkError: return "Network error. Check your connection."
        case .serverError(let code): return "Server error (\(code)). Try again."
        case .badResponse: return "Unexpected response. Try again."
        case .notLoggedIn: return "Not logged in."
        case .sessionExpired: return "Session expired. Please sign in again."
        case .magicLinkFailed: return "Could not send magic link. Try again."
        }
    }
}

extension Notification.Name {
    static let authLoginDidSucceed = Notification.Name("authLoginDidSucceed")
    static let hotkeyDidChange = Notification.Name("hotkeyDidChange")
    static let welcomeDidFinish = Notification.Name("welcomeDidFinish")
}

@MainActor
final class AuthManager {
    static let shared = AuthManager()

    private let accessTokenAccount = "supabase.access_token"
    private let refreshTokenAccount = "supabase.refresh_token"
    private let emailKey = "sys.user_email"
    private let userIdKey = "sys.user_id"
    private let firstNameKey = "sys.user_first_name"

    private(set) var accessToken: String?
    private(set) var userEmail: String?
    private(set) var userId: String?
    private(set) var firstName: String?

    var isLoggedIn: Bool { accessToken != nil }

    private init() {
        accessToken = KeychainStore.load(account: accessTokenAccount)
        userEmail = UserDefaults.standard.string(forKey: emailKey)
        userId = UserDefaults.standard.string(forKey: userIdKey)
        firstName = UserDefaults.standard.string(forKey: firstNameKey)
    }

    // MARK: - Email + Password Login

    func login(email: String, password: String) async throws {
        guard let url = URL(string: "\(KolaConfig.supabaseURL)/auth/v1/token?grant_type=password") else {
            throw AuthError.networkError
        }
        var request = URLRequest(url: url, timeoutInterval: 15)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body: [String: String] = ["email": email, "password": password]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw AuthError.networkError
        }

        guard http.statusCode == 200 else {
            if http.statusCode == 400 { throw AuthError.invalidCredentials }
            throw AuthError.serverError(http.statusCode)
        }

        let parsed = try parseAuthResponse(data)
        storeSession(parsed)
        NotificationCenter.default.post(name: .authLoginDidSucceed, object: nil)
    }

    // MARK: - Email + Password Sign Up

    func signUp(email: String, password: String, firstName: String? = nil) async throws {
        guard let url = URL(string: "\(KolaConfig.supabaseURL)/auth/v1/signup") else {
            throw AuthError.networkError
        }
        var request = URLRequest(url: url, timeoutInterval: 15)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")

        var body: [String: Any] = ["email": email, "password": password]
        if let name = firstName, !name.isEmpty {
            body["data"] = ["first_name": name]
            UserDefaults.standard.set(name, forKey: firstNameKey)
            self.firstName = name
        }
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw AuthError.networkError
        }

        guard http.statusCode == 200 else {
            if http.statusCode == 400 { throw AuthError.invalidCredentials }
            if http.statusCode == 422 { throw AuthError.invalidCredentials }
            throw AuthError.serverError(http.statusCode)
        }

        let parsed = try parseAuthResponse(data)
        storeSession(parsed)
        NotificationCenter.default.post(name: .authLoginDidSucceed, object: nil)
    }

    // MARK: - Magic Link

    func sendMagicLink(email: String) async throws {
        guard let url = URL(string: "\(KolaConfig.supabaseURL)/auth/v1/magiclink") else {
            throw AuthError.networkError
        }
        var request = URLRequest(url: url, timeoutInterval: 15)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body: [String: Any] = [
            "email": email,
            "options": ["redirectTo": KolaConfig.magicLinkRedirect]
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (_, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw AuthError.networkError
        }

        guard http.statusCode == 200 else {
            if http.statusCode == 429 { throw AuthError.serverError(429) }
            throw AuthError.magicLinkFailed
        }
    }

    // MARK: - Deep Link Token Handling

    /// Called by DeepLinkHandler when the app receives a callback URL
    /// containing access and refresh tokens from a magic link sign-in.
    func handleDeepLinkTokens(accessToken: String, refreshToken: String) async {
        // Exchange the tokens for a full session by refreshing immediately.
        // The access token from the URL is valid; store it and refresh to get user info.
        _ = KeychainStore.save(account: accessTokenAccount, value: accessToken)
        _ = KeychainStore.save(account: refreshTokenAccount, value: refreshToken)
        self.accessToken = accessToken

        do {
            try await refreshSession()
        } catch {
            // Even if refresh fails, we have the tokens stored.
            // The user is effectively logged in.
            #if DEBUG
            NSLog("Deep link token refresh failed: \(error)")
            #endif
        }

        NotificationCenter.default.post(name: .authLoginDidSucceed, object: nil)
    }

    // MARK: - Refresh

    func refreshSession() async throws {
        guard let refresh = KeychainStore.load(account: refreshTokenAccount) else {
            throw AuthError.notLoggedIn
        }

        guard let url = URL(string: "\(KolaConfig.supabaseURL)/auth/v1/token?grant_type=refresh_token") else {
            throw AuthError.networkError
        }
        var request = URLRequest(url: url, timeoutInterval: 15)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body = ["refresh_token": refresh]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, http.statusCode == 200 else {
            logout()
            throw AuthError.sessionExpired
        }

        let parsed = try parseAuthResponse(data)
        storeSession(parsed)
    }

    // MARK: - Logout

    func logout() {
        KeychainStore.delete(account: accessTokenAccount)
        KeychainStore.delete(account: refreshTokenAccount)
        UserDefaults.standard.removeObject(forKey: emailKey)
        UserDefaults.standard.removeObject(forKey: userIdKey)
        UserDefaults.standard.removeObject(forKey: firstNameKey)
        accessToken = nil
        userEmail = nil
        userId = nil
        firstName = nil
    }

    // MARK: - Private

    private struct AuthResponse {
        let accessToken: String
        let refreshToken: String
        let email: String
        let userId: String
    }

    private func parseAuthResponse(_ data: Data) throws -> AuthResponse {
        guard let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let access = json["access_token"] as? String,
              let refresh = json["refresh_token"] as? String
        else { throw AuthError.badResponse }

        var email = ""
        var uid = ""
        if let user = json["user"] as? [String: Any] {
            email = user["email"] as? String ?? ""
            uid = user["id"] as? String ?? ""
        }

        return AuthResponse(accessToken: access, refreshToken: refresh, email: email, userId: uid)
    }

    private func storeSession(_ auth: AuthResponse) {
        _ = KeychainStore.save(account: accessTokenAccount, value: auth.accessToken)
        _ = KeychainStore.save(account: refreshTokenAccount, value: auth.refreshToken)
        if !auth.email.isEmpty { UserDefaults.standard.set(auth.email, forKey: emailKey) }
        if !auth.userId.isEmpty { UserDefaults.standard.set(auth.userId, forKey: userIdKey) }
        accessToken = auth.accessToken
        if !auth.email.isEmpty { userEmail = auth.email }
        if !auth.userId.isEmpty { userId = auth.userId }
    }
}
