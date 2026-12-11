/** Build-time constants. esbuild replaces the __NAME__ values from desktop/.env. */

declare const __API_BASE__: string
declare const __SITE_URL__: string
declare const __SUPABASE_URL__: string

/** The only server the main process will talk to. */
export const API_BASE = (__API_BASE__ || 'https://clutched-ai.vercel.app').replace(/\/$/, '')
export const SITE_URL = (__SITE_URL__ || API_BASE).replace(/\/$/, '')
export const SUPABASE_ORIGIN = __SUPABASE_URL__ ? new URL(__SUPABASE_URL__).origin : ''

/** Offline use after a token expires. Online refresh runs at launch and every few hours. */
export const OFFLINE_GRACE_SECONDS = 48 * 3600
export const REFRESH_INTERVAL_MS = 6 * 3600 * 1000

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const EXTERNAL_ALLOW = [new RegExp(`^${escape(SITE_URL)}(/|$)`), /^https:\/\/billing\.stripe\.com\//, /^https:\/\/checkout\.stripe\.com\//]

/** Links the app may open in the system browser. Everything else is refused. */
export const isAllowedExternal = (url: string): boolean => EXTERNAL_ALLOW.some((re) => re.test(url))
