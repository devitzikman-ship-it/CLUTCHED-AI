import { contextBridge, ipcRenderer } from 'electron'
import type { ActivateResult, ApiResult, AppInfo, ClutchedBridge, LicenseState } from '../shared/types'

const invoke = <T>(channel: string, ...args: unknown[]): Promise<T> => ipcRenderer.invoke(channel, ...args) as Promise<T>

function subscribe<T>(channel: string, callback: (value: T) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, value: T) => callback(value)
  ipcRenderer.on(channel, listener)
  return () => ipcRenderer.removeListener(channel, listener)
}

/**
 * The only door between the page and the computer. Each method maps to one allowlisted channel and
 * the main process checks who is asking. Nothing here exposes Node, the file system or the license.
 */
const bridge: ClutchedBridge = {
  info: ipcRenderer.sendSync('app:info') as AppInfo,
  secure: {
    get: (key) => invoke<string | null>('secure:get', key),
    set: (key, value) => invoke<void>('secure:set', key, value),
    remove: (key) => invoke<void>('secure:remove', key),
  },
  license: {
    state: () => invoke<LicenseState>('license:state'),
    activate: (key, accessToken) => invoke<ActivateResult>('license:activate', key, accessToken),
    refresh: () => invoke<ActivateResult>('license:refresh'),
    deactivate: () => invoke<void>('license:deactivate'),
    onChange: (callback) => subscribe<LicenseState>('license:changed', callback),
  },
  api: { call: (path, body) => invoke<ApiResult>('api:call', path, body) },
  window: {
    minimize: () => invoke<void>('window:minimize'),
    toggleMaximize: () => invoke<void>('window:toggleMaximize'),
    close: () => invoke<void>('window:close'),
    onMaximizeChange: (callback) => subscribe<boolean>('window:maximized', callback),
  },
  openExternal: (url) => invoke<void>('shell:openExternal', url),
}

contextBridge.exposeInMainWorld('clutched', bridge)
