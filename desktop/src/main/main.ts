import { app, BrowserWindow, ipcMain, Menu, net, protocol, session, shell, type IpcMainEvent, type IpcMainInvokeEvent } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { REFRESH_INTERVAL_MS, SUPABASE_ORIGIN, isAllowedExternal } from './config'
import * as license from './license'
import { secure } from './secure-store'
import type { AppInfo } from '../shared/types'

declare const __DEMO__: boolean

const isMac = process.platform === 'darwin'
const isWin = process.platform === 'win32'
const DEV_URL = process.env.CLUTCHED_DEV_URL ?? ''
const ORIGIN = 'app://clutched'
const rendererDir = path.join(__dirname, '..', 'dist', 'renderer')
const shotsMode = !app.isPackaged && process.argv.includes('--screenshots')

let win: BrowserWindow | null = null

// A secure, standard scheme so the UI is served from "app://" instead of file://.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }])

const info = (): AppInfo => ({
  version: app.getVersion(),
  platform: isMac ? 'darwin' : isWin ? 'win32' : 'linux',
  isPackaged: app.isPackaged,
  demo: __DEMO__ && !app.isPackaged && process.env.CLUTCHED_DEMO === '1',
})

/** Only our own pages may use the bridge. */
const trusted = (e: IpcMainInvokeEvent | IpcMainEvent): boolean => {
  const url = e.senderFrame?.url ?? ''
  return url.startsWith(`${ORIGIN}/`) || (Boolean(DEV_URL) && url.startsWith(DEV_URL))
}

function handle<A extends unknown[], R>(channel: string, fn: (...args: A) => R | Promise<R>) {
  ipcMain.handle(channel, (event, ...args) => {
    if (!trusted(event)) throw new Error('untrusted sender')
    return fn(...(args as A))
  })
}

const str = (v: unknown, max = 4096): string => (typeof v === 'string' && v.length <= max ? v : '')

function contentSecurityPolicy(): string {
  const connect = ["'self'", SUPABASE_ORIGIN].filter(Boolean).join(' ')
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connect}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ')
}

function createWindow(): BrowserWindow {
  const w = new BrowserWindow({
    width: 1240,
    height: 800,
    minWidth: 980,
    minHeight: 640,
    show: false,
    title: 'Clutched AI',
    frame: isMac,
    titleBarStyle: isMac ? 'hiddenInset' : undefined,
    trafficLightPosition: isMac ? { x: 18, y: 17 } : undefined,
    backgroundColor: '#5B98E6',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
      devTools: !app.isPackaged,
      spellcheck: false,
      navigateOnDragDrop: false,
    },
  })

  w.once('ready-to-show', () => w.show())
  w.on('maximize', () => w.webContents.send('window:maximized', true))
  w.on('unmaximize', () => w.webContents.send('window:maximized', false))

  if (app.isPackaged) {
    // No inspector in shipped builds.
    w.webContents.on('before-input-event', (event, input) => {
      const k = input.key.toLowerCase()
      if (k === 'f12' || ((input.control || input.meta) && input.shift && ['i', 'j', 'c'].includes(k))) event.preventDefault()
    })
  }

  void w.loadURL(DEV_URL || `${ORIGIN}/index.html`)
  return w
}

function installSecurity() {
  const ses = session.defaultSession
  ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
  ses.setPermissionCheckHandler(() => false)

  if (!DEV_URL) {
    ses.webRequest.onHeadersReceived((details, callback) => {
      callback({ responseHeaders: { ...details.responseHeaders, 'Content-Security-Policy': [contentSecurityPolicy()] } })
    })
  }

  protocol.handle('app', (request) => {
    const url = new URL(request.url)
    const relative = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)
    const target = path.normalize(path.join(rendererDir, relative))
    if (!target.startsWith(rendererDir + path.sep)) return new Response('Forbidden', { status: 403 })
    return net.fetch(pathToFileURL(target).toString())
  })

  app.on('web-contents-created', (_event, contents) => {
    contents.on('will-navigate', (event, url) => {
      if (!url.startsWith(ORIGIN) && !(DEV_URL && url.startsWith(DEV_URL))) event.preventDefault()
    })
    contents.setWindowOpenHandler(({ url }) => {
      if (isAllowedExternal(url)) void shell.openExternal(url)
      return { action: 'deny' }
    })
    contents.on('will-attach-webview', (event) => event.preventDefault())
  })
}

function installMenu() {
  const template: Electron.MenuItemConstructorOptions[] = [
    ...(isMac ? [{ role: 'appMenu' as const }] : []),
    { role: 'editMenu' },
    { role: 'windowMenu' },
  ]
  Menu.setApplicationMenu(isMac || !app.isPackaged ? Menu.buildFromTemplate(template) : null)
}

function installIpc() {
  ipcMain.on('app:info', (event) => {
    event.returnValue = trusted(event) ? info() : null
  })

  // The renderer may only touch the sign-in session, never the license.
  handle('secure:get', (key: unknown) => (str(key).startsWith('sb-') ? secure.get(str(key)) : null))
  handle('secure:set', (key: unknown, value: unknown) => {
    if (!str(key).startsWith('sb-')) throw new Error('key not allowed')
    secure.set(str(key), str(value, 65_536))
  })
  handle('secure:remove', (key: unknown) => {
    if (str(key).startsWith('sb-')) secure.remove(str(key))
  })

  handle('license:state', () => license.state())
  handle('license:activate', async (key: unknown, accessToken: unknown) => {
    const result = await license.activate(str(key, 40), str(accessToken, 8192))
    if (result.ok) win?.webContents.send('license:changed', result.state)
    return result
  })
  handle('license:refresh', async () => {
    const result = await license.refresh()
    win?.webContents.send('license:changed', license.state())
    return result
  })
  handle('license:deactivate', () => license.deactivate())

  handle('api:call', (path: unknown, body: unknown) => license.api(str(path, 200), body))

  handle('window:minimize', () => win?.minimize())
  handle('window:toggleMaximize', () => (win?.isMaximized() ? win.unmaximize() : win?.maximize()))
  handle('window:close', () => win?.close())
  handle('shell:openExternal', async (url: unknown) => {
    if (isAllowedExternal(str(url, 2048))) await shell.openExternal(str(url, 2048))
  })
}

async function captureScreenshots() {
  const out = path.resolve(__dirname, '..', '..', 'design', 'reference')
  fs.mkdirSync(out, { recursive: true })
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
  for (const name of ['signin', 'key', 'workspace']) {
    await win?.loadURL(`${DEV_URL || `${ORIGIN}/index.html`}${DEV_URL ? '/' : ''}?preview=${name}`)
    await wait(2600)
    const image = await win?.webContents.capturePage()
    if (image) fs.writeFileSync(path.join(out, `desktop-${name}-${process.platform}.png`), image.toPNG())
  }
  app.quit()
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })

  void app.whenReady().then(() => {
    installSecurity()
    installMenu()
    installIpc()
    win = createWindow()

    if (shotsMode) {
      win.webContents.once('did-finish-load', () => void captureScreenshots())
    } else {
      // Re-check the license in the background so a revoked or expired key locks the app.
      setInterval(() => {
        void license.refresh().then(() => win?.webContents.send('license:changed', license.state()))
      }, REFRESH_INTERVAL_MS)
    }

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) win = createWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (!isMac) app.quit()
  })
}
