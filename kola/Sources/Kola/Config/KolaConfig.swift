import Foundation

enum KolaConfig {
    static let supabaseURL = "SUPABASE_URL_PLACEHOLDER"
    static let supabaseAnonKey = "SUPABASE_ANON_KEY_PLACEHOLDER"
    static let magicLinkRedirect = "clutchedai://auth/callback"
    static let siteURL = "https://clutched-ai.vercel.app"

    static var creditsURL: String { "\(siteURL)/credits" }
    static var resetPasswordURL: String { "\(siteURL)/reset-password" }
    static var supportURL: String { "\(siteURL)/support" }

    enum Credits {
        static let fastCost = 1
        static let smartCost = 3
    }
}
