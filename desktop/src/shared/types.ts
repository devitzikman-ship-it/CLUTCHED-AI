/** Types shared by the main process, the preload bridge and the renderer. Types only, no code. */

export type PlanInfo = { id: string; name: string }

export type LockReason = 'expired' | 'revoked' | 'invalid' | 'offline_grace_over' | 'clock' | 'device_limit' | 'upgrade_required'

export type LicenseState =
  | { status: 'none' }
  | { status: 'active'; plan: PlanInfo; expiresAt: string; offline: boolean; demo: boolean }
  | { status: 'locked'; reason: LockReason }

export type ActivateReason =
  | 'invalid_key'
  | 'expired'
  | 'revoked'
  | 'device_limit'
  | 'belongs_to_other'
  | 'upgrade_required'
  | 'rate_limited'
  | 'auth_required'
  | 'not_registered'
  | 'bad_request'
  | 'unsigned'
  | 'not_configured'
  | 'network'

export type ActivateResult = { ok: true; state: LicenseState } | { ok: false; reason: ActivateReason }

export type ApiResult = { ok: boolean; status: number; body: unknown }

export type AppInfo = { version: string; platform: 'darwin' | 'win32' | 'linux'; isPackaged: boolean; demo: boolean }

export interface ClutchedBridge {
  info: AppInfo
  /** Encrypted storage for the sign-in session. Keys must start with "sb-". The license is never exposed here. */
  secure: {
    get(key: string): Promise<string | null>
    set(key: string, value: string): Promise<void>
    remove(key: string): Promise<void>
  }
  license: {
    state(): Promise<LicenseState>
    activate(key: string, accessToken: string): Promise<ActivateResult>
    refresh(): Promise<ActivateResult>
    deactivate(): Promise<void>
    onChange(callback: (state: LicenseState) => void): () => void
  }
  /** Calls a server feature. Only /api/ai/* paths are allowed. The token is attached in the main process. */
  api: { call(path: string, body?: unknown): Promise<ApiResult> }
  window: {
    minimize(): Promise<void>
    toggleMaximize(): Promise<void>
    close(): Promise<void>
    onMaximizeChange(callback: (maximized: boolean) => void): () => void
  }
  openExternal(url: string): Promise<void>
}

declare global {
  interface Window {
    clutched: ClutchedBridge
  }
}
