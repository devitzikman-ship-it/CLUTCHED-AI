import Foundation
import os.signpost

enum LatencyPath: String {
    case hotkeyToVisible = "hotkey_to_visible"
    case hotkeyToCapture = "hotkey_to_capture"
    case captureToOCR = "capture_to_ocr"
    case ocrToFirstToken = "ocr_to_first_token"
    case keystrokeToScroll = "keystroke_to_scroll"
    case modeSwitch = "mode_switch"

    var budgetMs: Double {
        switch self {
        case .hotkeyToVisible: return 50
        case .hotkeyToCapture: return 150
        case .captureToOCR: return 300
        case .ocrToFirstToken: return 800
        case .keystrokeToScroll: return 16
        case .modeSwitch: return 250
        }
    }
}

enum LatencyTracer {
    #if DEBUG
    private static let subsystem = "com.apple.performance.trace"
    private static let log = OSLog(subsystem: subsystem, category: .pointsOfInterest)
    #endif
    nonisolated(unsafe) private static var pending: [LatencyPath: (id: OSSignpostID, start: UInt64)] = [:]

    static func begin(_ path: LatencyPath) {
        #if DEBUG
        let id = OSSignpostID(log: log)
        os_signpost(.begin, log: log, name: "latency", signpostID: id, "%{public}s", path.rawValue)
        pending[path] = (id, mach_absolute_time())
        #endif
    }

    static func end(_ path: LatencyPath) {
        #if DEBUG
        guard let entry = pending.removeValue(forKey: path) else { return }
        os_signpost(.end, log: log, name: "latency", signpostID: entry.id, "%{public}s", path.rawValue)

        let elapsed = machToMs(mach_absolute_time() - entry.start)
        if elapsed > path.budgetMs {
            NSLog("BUDGET EXCEEDED: %@ took %.1fms (budget: %.0fms)", path.rawValue, elapsed, path.budgetMs)
        }

        assert(elapsed <= path.budgetMs * 2, "\(path.rawValue) way over budget: \(elapsed)ms")
        #endif
    }

    #if DEBUG
    private static let timebaseInfo: mach_timebase_info_data_t = {
        var info = mach_timebase_info_data_t()
        mach_timebase_info(&info)
        return info
    }()

    private static func machToMs(_ ticks: UInt64) -> Double {
        Double(ticks) * Double(timebaseInfo.numer) / Double(timebaseInfo.denom) / 1_000_000
    }
    #endif
}
