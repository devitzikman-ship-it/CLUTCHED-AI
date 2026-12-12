import Foundation

@_silgen_name("ptrace")
private func sys_ptrace(_ request: CInt, _ pid: pid_t, _ addr: UnsafeMutableRawPointer?, _ data: CInt) -> CInt

enum AntiTamper {
    nonisolated(unsafe) private static var periodicTimer: DispatchSourceTimer?

    static func performChecks() {
        #if !DEBUG
        denyDebuggerAttach()
        if isDebuggerAttached() {
            exit(1)
        }
        if hasInjectedLibraries() {
            exit(1)
        }
        #endif
    }

    static func startPeriodicCheck() {
        #if !DEBUG
        let timer = DispatchSource.makeTimerSource(queue: DispatchQueue.global(qos: .utility))
        timer.schedule(deadline: .now() + 5, repeating: 5)
        timer.setEventHandler {
            if isDebuggerAttached() || hasInjectedLibraries() {
                exit(1)
            }
        }
        timer.resume()
        periodicTimer = timer
        #endif
    }

    private static func denyDebuggerAttach() {
        let PT_DENY_ATTACH: CInt = 31
        _ = sys_ptrace(PT_DENY_ATTACH, 0, nil, 0)
    }

    private static func isDebuggerAttached() -> Bool {
        var info = kinfo_proc()
        var size = MemoryLayout<kinfo_proc>.size
        var mib: [Int32] = [CTL_KERN, KERN_PROC, KERN_PROC_PID, getpid()]
        let result = sysctl(&mib, 4, &info, &size, nil, 0)
        guard result == 0 else { return false }
        return (info.kp_proc.p_flag & P_TRACED) != 0
    }

    private static func hasInjectedLibraries() -> Bool {
        if let val = ProcessInfo.processInfo.environment["DYLD_INSERT_LIBRARIES"],
           !val.isEmpty {
            return true
        }
        return false
    }

    static func scrubMemory(_ data: inout Data) {
        data.withUnsafeMutableBytes { buffer in
            if let base = buffer.baseAddress {
                memset(base, 0, buffer.count)
            }
        }
        data = Data()
    }

    static func scrubString(_ string: inout String) {
        var utf8 = Array(string.utf8)
        for i in utf8.indices { utf8[i] = 0 }
        string = ""
    }
}
