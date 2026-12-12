import Carbon
import Foundation

@MainActor
final class GlobalHotkey {
    nonisolated(unsafe) private var hotkeyRef: EventHotKeyRef?
    private let handler: @MainActor @Sendable () -> Void
    private static var nextID: UInt32 = 1
    private let hotkeyID: UInt32

    nonisolated(unsafe) private static var registry: [UInt32: @MainActor @Sendable () -> Void] = [:]
    nonisolated(unsafe) private static var handlerInstalled = false

    init(keyCode: UInt32, modifiers: UInt32, handler: @escaping @MainActor @Sendable () -> Void) {
        self.handler = handler
        self.hotkeyID = GlobalHotkey.nextID
        GlobalHotkey.nextID += 1

        GlobalHotkey.registry[hotkeyID] = handler
        register(keyCode: keyCode, modifiers: modifiers)
    }

    deinit {
        if let ref = hotkeyRef {
            UnregisterEventHotKey(ref)
        }
        GlobalHotkey.registry.removeValue(forKey: hotkeyID)
    }

    func rebind(keyCode: UInt32, modifiers: UInt32) {
        unregister()
        register(keyCode: keyCode, modifiers: modifiers)
    }

    private func register(keyCode: UInt32, modifiers: UInt32) {
        let id = EventHotKeyID(signature: OSType(0x53594853), id: hotkeyID)
        installHandlerIfNeeded()

        let status = RegisterEventHotKey(
            keyCode,
            modifiers,
            id,
            GetApplicationEventTarget(),
            0,
            &hotkeyRef
        )
        #if DEBUG
        if status != noErr {
            NSLog("RegisterEventHotKey failed: \(status)")
        }
        #endif
    }

    private func unregister() {
        if let ref = hotkeyRef {
            UnregisterEventHotKey(ref)
            hotkeyRef = nil
        }
    }

    private func installHandlerIfNeeded() {
        guard !GlobalHotkey.handlerInstalled else { return }
        GlobalHotkey.handlerInstalled = true

        var eventType = EventTypeSpec(
            eventClass: OSType(kEventClassKeyboard),
            eventKind: UInt32(kEventHotKeyPressed)
        )

        InstallEventHandler(
            GetApplicationEventTarget(),
            { (_: EventHandlerCallRef?, event: EventRef?, _: UnsafeMutableRawPointer?) -> OSStatus in
                guard let event else { return OSStatus(eventNotHandledErr) }
                var id = EventHotKeyID()
                let status = GetEventParameter(
                    event,
                    EventParamName(kEventParamDirectObject),
                    EventParamType(typeEventHotKeyID),
                    nil,
                    MemoryLayout<EventHotKeyID>.size,
                    nil,
                    &id
                )
                guard status == noErr else { return OSStatus(eventNotHandledErr) }

                let handlerID = id.id
                DispatchQueue.main.async {
                    GlobalHotkey.registry[handlerID]?()
                }
                return noErr
            },
            1,
            &eventType,
            nil,
            nil
        )
    }
}
