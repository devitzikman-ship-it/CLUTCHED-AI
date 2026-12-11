import { app, safeStorage } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Key value storage encrypted by the operating system: Keychain on macOS, DPAPI on Windows.
 * Values are unreadable to other user accounts and to anything outside this app.
 * The license lives here and is only ever read by the main process, never the renderer.
 */

const file = () => path.join(app.getPath('userData'), 'secure.json')

function read(): Record<string, string> {
  try {
    return JSON.parse(fs.readFileSync(file(), 'utf8')) as Record<string, string>
  } catch {
    return {}
  }
}

function write(data: Record<string, string>): void {
  fs.mkdirSync(path.dirname(file()), { recursive: true })
  fs.writeFileSync(file(), JSON.stringify(data), { mode: 0o600 })
}

export const secure = {
  available: () => safeStorage.isEncryptionAvailable(),
  get(key: string): string | null {
    const value = read()[key]
    if (!value || !safeStorage.isEncryptionAvailable()) return null
    try {
      return safeStorage.decryptString(Buffer.from(value, 'base64'))
    } catch {
      return null
    }
  },
  set(key: string, value: string): void {
    if (!safeStorage.isEncryptionAvailable()) throw new Error('Secure storage is not available on this computer')
    write({ ...read(), [key]: safeStorage.encryptString(value).toString('base64') })
  },
  remove(key: string): void {
    const data = read()
    delete data[key]
    write(data)
  },
}
