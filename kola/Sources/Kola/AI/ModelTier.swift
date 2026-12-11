import Foundation

enum ModelTier: String, Sendable {
    case fast
    case smart

    var creditCost: Int {
        switch self {
        case .fast: return KolaConfig.Credits.fastCost
        case .smart: return KolaConfig.Credits.smartCost
        }
    }

    var displayName: String {
        switch self {
        case .fast: return "Fast"
        case .smart: return "Smart"
        }
    }
}
