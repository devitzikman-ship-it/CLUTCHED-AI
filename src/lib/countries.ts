export type Country = {
  iso: string
  name: string
  dial: string
  min: number
  max: number
  /** X stands for one digit. Anything else is literal. */
  mask: string
}

const GENERIC = 'XXX XXX XXXX'

export const countries: readonly Country[] = [
  { iso: 'US', name: 'United States', dial: '1', min: 10, max: 10, mask: '(XXX) XXX-XXXX' },
  { iso: 'CA', name: 'Canada', dial: '1', min: 10, max: 10, mask: '(XXX) XXX-XXXX' },
  { iso: 'GB', name: 'United Kingdom', dial: '44', min: 10, max: 10, mask: 'XXXX XXX XXX' },
  { iso: 'AU', name: 'Australia', dial: '61', min: 9, max: 9, mask: 'XXX XXX XXX' },
  { iso: 'NZ', name: 'New Zealand', dial: '64', min: 8, max: 10, mask: 'XX XXX XXXX' },
  { iso: 'IE', name: 'Ireland', dial: '353', min: 8, max: 9, mask: 'XX XXX XXXX' },
  { iso: 'DE', name: 'Germany', dial: '49', min: 10, max: 11, mask: 'XXXX XXXXXXX' },
  { iso: 'FR', name: 'France', dial: '33', min: 9, max: 9, mask: 'X XX XX XX XX' },
  { iso: 'ES', name: 'Spain', dial: '34', min: 9, max: 9, mask: 'XXX XXX XXX' },
  { iso: 'IT', name: 'Italy', dial: '39', min: 9, max: 10, mask: 'XXX XXX XXXX' },
  { iso: 'NL', name: 'Netherlands', dial: '31', min: 9, max: 9, mask: 'X XXXX XXXX' },
  { iso: 'SE', name: 'Sweden', dial: '46', min: 9, max: 9, mask: 'XX XXX XX XX' },
  { iso: 'NO', name: 'Norway', dial: '47', min: 8, max: 8, mask: 'XXX XX XXX' },
  { iso: 'DK', name: 'Denmark', dial: '45', min: 8, max: 8, mask: 'XX XX XX XX' },
  { iso: 'PL', name: 'Poland', dial: '48', min: 9, max: 9, mask: 'XXX XXX XXX' },
  { iso: 'PT', name: 'Portugal', dial: '351', min: 9, max: 9, mask: 'XXX XXX XXX' },
  { iso: 'CH', name: 'Switzerland', dial: '41', min: 9, max: 9, mask: 'XX XXX XX XX' },
  { iso: 'BR', name: 'Brazil', dial: '55', min: 10, max: 11, mask: 'XX XXXXX XXXX' },
  { iso: 'MX', name: 'Mexico', dial: '52', min: 10, max: 10, mask: 'XX XXXX XXXX' },
  { iso: 'AR', name: 'Argentina', dial: '54', min: 10, max: 11, mask: 'XX XXXX XXXX' },
  { iso: 'IN', name: 'India', dial: '91', min: 10, max: 10, mask: 'XXXXX XXXXX' },
  { iso: 'PK', name: 'Pakistan', dial: '92', min: 10, max: 10, mask: 'XXX XXX XXXX' },
  { iso: 'PH', name: 'Philippines', dial: '63', min: 10, max: 10, mask: 'XXX XXX XXXX' },
  { iso: 'SG', name: 'Singapore', dial: '65', min: 8, max: 8, mask: 'XXXX XXXX' },
  { iso: 'JP', name: 'Japan', dial: '81', min: 10, max: 10, mask: 'XX XXXX XXXX' },
  { iso: 'KR', name: 'South Korea', dial: '82', min: 9, max: 10, mask: 'XX XXXX XXXX' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '971', min: 9, max: 9, mask: 'XX XXX XXXX' },
  { iso: 'SA', name: 'Saudi Arabia', dial: '966', min: 9, max: 9, mask: 'XX XXX XXXX' },
  { iso: 'ZA', name: 'South Africa', dial: '27', min: 9, max: 9, mask: 'XX XXX XXXX' },
  { iso: 'NG', name: 'Nigeria', dial: '234', min: 10, max: 10, mask: GENERIC },
  { iso: 'KE', name: 'Kenya', dial: '254', min: 9, max: 9, mask: 'XXX XXX XXX' },
  { iso: 'EG', name: 'Egypt', dial: '20', min: 10, max: 10, mask: GENERIC },
  { iso: 'TR', name: 'Turkey', dial: '90', min: 10, max: 10, mask: 'XXX XXX XXXX' },
]

export const DEFAULT_COUNTRY = 'US'

export function getCountry(iso: string): Country {
  return countries.find((c) => c.iso === iso) ?? countries[0]!
}

/** Regional indicator letters. Renders as a flag on macOS and iOS. */
export function flag(iso: string): string {
  return [...iso.toUpperCase()].map((ch) => String.fromCodePoint(0x1f1e6 + ch.charCodeAt(0) - 65)).join('')
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/** Strips a pasted country code and trunk zero, then caps the length. */
export function nationalDigits(country: Country, raw: string): string {
  let d = digitsOnly(raw)
  if (d.startsWith(country.dial) && d.length > country.max) d = d.slice(country.dial.length)
  if (country.dial === '1' && d.length === 11 && d.startsWith('1')) d = d.slice(1)
  return d.slice(0, country.max)
}

export function formatNational(country: Country, digits: string): string {
  let out = ''
  let i = 0
  for (const ch of country.mask) {
    if (i >= digits.length) break
    if (ch === 'X') out += digits[i++]
    else out += ch
  }
  return out
}

export function isValidNational(country: Country, digits: string): boolean {
  return digits.length >= country.min && digits.length <= country.max
}

export function toE164(country: Country, digits: string): string {
  return `+${country.dial}${digits}`
}

export function maskPhone(e164: string): string {
  const d = digitsOnly(e164)
  return `+${d.slice(0, Math.max(1, d.length - 10))} ••• ${d.slice(-4)}`
}
