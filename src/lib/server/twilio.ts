import { createHmac, timingSafeEqual } from 'node:crypto'

/** Twilio signs the full URL plus every POST param, sorted by name, with HMAC-SHA1 and your auth token. */
export function twilioSignature(url: string, params: Record<string, string>, authToken: string): string {
  const data = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + (params[key] ?? ''), url)
  return createHmac('sha1', authToken).update(data).digest('base64')
}

export function validateTwilioSignature(url: string, params: Record<string, string>, header: string | null, authToken: string): boolean {
  if (!header || !authToken) return false
  const expected = Buffer.from(twilioSignature(url, params, authToken))
  const given = Buffer.from(header)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

const STOP_WORDS = new Set(['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT'])
const START_WORDS = new Set(['START', 'YES', 'UNSTOP'])

export type SmsCommand = 'stop' | 'start' | 'help' | 'other'

export function parseSmsCommand(body: string): SmsCommand {
  const word = body.trim().toUpperCase()
  if (STOP_WORDS.has(word)) return 'stop'
  if (START_WORDS.has(word)) return 'start'
  if (word === 'HELP' || word === 'INFO') return 'help'
  return 'other'
}

export const twiml = (message?: string) =>
  `<?xml version="1.0" encoding="UTF-8"?><Response>${message ? `<Message>${message.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</Message>` : ''}</Response>`
