import Foundation

enum KolaConfig {
    static let supabaseURL = "https://zunnirqymzpnszhxxsld.supabase.co"
    static let supabaseAnonKey = "sb_publishable_bVLOJ2vZQJ-7lR5vzi3SDg_EE-uM9vC"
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
