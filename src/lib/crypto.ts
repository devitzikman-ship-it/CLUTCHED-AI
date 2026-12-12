import { randomBytes, createCipheriv, createDecipheriv } from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const KEY = Buffer.from(process.env.VAULT_ENCRYPTION_KEY || randomBytes(32).toString('hex'), 'hex')

export function encrypt(plaintext: string): string {
  const iv = randomBytes(16)
  const cipher = createCipheriv(ALGORITHM, KEY, iv)
  let encrypted = cipher.update(plaintext, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const tag = cipher.getAuthTag().toString('hex')
  return `${iv.toString('hex')}:${tag}:${encrypted}`
}

export function decrypt(ciphertext: string): string {
  const parts = ciphertext.split(':')
  const iv = Buffer.from(parts[0] ?? '', 'hex')
  const tag = Buffer.from(parts[1] ?? '', 'hex')
  const decipher = createDecipheriv(ALGORITHM, KEY, iv)
  decipher.setAuthTag(tag)
  let decrypted = decipher.update(parts[2] ?? '', 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}
