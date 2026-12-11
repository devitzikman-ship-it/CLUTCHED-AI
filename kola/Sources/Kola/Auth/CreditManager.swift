import Foundation

@MainActor
final class CreditManager {
    static let shared = CreditManager()

    private(set) var balance: Int = 0

    var onBalanceChanged: ((Int) -> Void)?

    func fetchBalance() async {
        guard let token = AuthManager.shared.accessToken,
              let uid = AuthManager.shared.userId,
              let url = URL(string: "\(KolaConfig.supabaseURL)/rest/v1/profiles?select=credits&id=eq.\(uid)")
        else { return }

        var request = URLRequest(url: url, timeoutInterval: 10)
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.setValue(KolaConfig.supabaseAnonKey, forHTTPHeaderField: "apikey")

        do {
            let (data, _) = try await URLSession.shared.data(for: request)
            if let arr = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]],
               let first = arr.first,
               let credits = first["credits"] as? Int {
                balance = credits
                onBalanceChanged?(credits)
            }
        } catch {
            #if DEBUG
            NSLog("Credit fetch failed: \(error)")
            #endif
        }
    }

    func updateBalance(_ newBalance: Int) {
        balance = newBalance
        onBalanceChanged?(newBalance)
    }

    func canAfford(tier: ModelTier) -> Bool {
        balance >= tier.creditCost
    }

    private init() {}
}
