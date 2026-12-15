import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { requireText, RequestError } from './validation.js'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { FormBody } from './validation.js'

// Edit Initial Admin Credentials in backend/.env

interface Credentials {
  username: string
  passwordHash: string
}

// Edit Local Credential Storage

const credentialFile = fileURLToPath(new URL('../.local/admin-credentials.json', import.meta.url))
let credentials = readCredentials()
const sessionLifetime = 8 * 60 * 60 * 1000
const attemptWindow = 15 * 60 * 1000
const cookieName = 'pixeltech_admin'
const sessions = new Map<string, number>()
const attempts = new Map<string, { count: number; expires: number }>()

export function checkAdminConfiguration() {
  if (!/^[a-f\d]{32}:[a-f\d]{128}$/i.test(credentials.passwordHash)) {
    throw new Error('The admin password hash in the local configuration is invalid.')
  }
}

function readCredentials(): Credentials {
  try {
    const stored = JSON.parse(readFileSync(credentialFile, 'utf8')) as Partial<Credentials> | null
    if (typeof stored?.username !== 'string' || typeof stored.passwordHash !== 'string') {
      throw new Error('The local admin credentials file is invalid.')
    }
    return { username: stored.username, passwordHash: stored.passwordHash }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    return {
      username: process.env.ADMIN_USERNAME ?? 'pixeltech',
      passwordHash: process.env.ADMIN_PASSWORD_HASH ?? '',
    }
  }
}

function writeCredentials(next: Credentials) {
  mkdirSync(dirname(credentialFile), { recursive: true })
  const temporaryFile = `${credentialFile}.${randomBytes(12).toString('hex')}.tmp`
  try {
    writeFileSync(temporaryFile, JSON.stringify(next), { flag: 'wx', mode: 0o600 })
    renameSync(temporaryFile, credentialFile)
  } catch (error) {
    try { rmSync(temporaryFile, { force: true }) } catch { /* Preserve the original write error. */ }
    throw error
  }
}

function derivePassword(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 65536, r: 8, p: 2, maxmem: 134217728 }, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

async function verifyPassword(password: unknown, passwordHash: string) {
  if (typeof password !== 'string' || password.length > 256) return false
  const [salt, expected] = passwordHash.split(':')
  return timingSafeEqual(await derivePassword(password, salt), Buffer.from(expected, 'hex'))
}

function tokenFrom(request: IncomingMessage) {
  const match = request.headers.cookie?.match(/(?:^|;\s*)pixeltech_admin=([a-f0-9]{64})(?:;|$)/)
  return match?.[1]
}

function cookie(token: string, maxAge: number) {
  return `${cookieName}=${token}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`
}

function countAttempt(key: string, message: string) {
  const now = Date.now()
  const recent = attempts.get(key)
  const record = recent && recent.expires > now ? recent : { count: 0, expires: now + attemptWindow }

  if (record.count >= 5) throw new RequestError(429, message)
  record.count += 1
  attempts.set(key, record)
}

export async function login(request: IncomingMessage, response: ServerResponse, body: FormBody) {
  const key = request.socket.remoteAddress ?? 'loopback'
  countAttempt(key, 'Too many sign-in attempts. Try again in 15 minutes.')
  const current = credentials
  const validPassword = await verifyPassword(body.password, current.passwordHash)
  if (!validPassword || body.username !== current.username || credentials !== current) {
    throw new RequestError(401, 'Incorrect username or password.')
  }

  attempts.delete(key)
  const priorToken = tokenFrom(request)
  if (priorToken) sessions.delete(priorToken)
  const token = randomBytes(32).toString('hex')
  sessions.set(token, Date.now() + sessionLifetime)
  response.setHeader('Set-Cookie', cookie(token, sessionLifetime / 1000))
  return { username: current.username }
}

export function getSession(request: IncomingMessage) {
  const token = tokenFrom(request)
  if (!token) throw new RequestError(401, 'Sign in to continue.')
  const expires = sessions.get(token)
  if (!expires || expires <= Date.now()) {
    sessions.delete(token)
    throw new RequestError(401, 'Sign in to continue.')
  }
  return { username: credentials.username }
}

// Edit Admin Username and Password Reset

const maxNewPasswordLength = 6

export async function resetCredentials(request: IncomingMessage, response: ServerResponse, body: FormBody) {
  getSession(request)

  const username = requireText(body.username, 'Username', 120)
  const { currentPassword, newPassword, confirmPassword } = body
  if (typeof newPassword !== 'string' || newPassword.length > maxNewPasswordLength) {
    throw new RequestError(400, `Use up to ${maxNewPasswordLength} characters for a new password.`)
  }
  if (newPassword !== confirmPassword) throw new RequestError(400, 'The new passwords do not match.')

  const current = credentials
  const key = `credentials:${request.socket.remoteAddress ?? 'loopback'}`
  countAttempt(key, 'Too many password attempts. Try again in 15 minutes.')
  if (!await verifyPassword(currentPassword, current.passwordHash)) {
    throw new RequestError(403, 'The current password is incorrect.')
  }
  if (username === current.username && (!newPassword || newPassword === currentPassword)) {
    throw new RequestError(400, 'Enter a different username or password.')
  }

  let passwordHash = current.passwordHash
  if (newPassword) {
    const salt = randomBytes(16).toString('hex')
    passwordHash = `${salt}:${(await derivePassword(newPassword, salt)).toString('hex')}`
  }

  getSession(request)
  const next = { username, passwordHash }
  writeCredentials(next)
  credentials = next
  sessions.clear()
  attempts.delete(key)
  response.setHeader('Set-Cookie', cookie('', 0))
  return { changed: true }
}

export function logout(request: IncomingMessage, response: ServerResponse) {
  const token = tokenFrom(request)
  if (token) sessions.delete(token)
  response.setHeader('Set-Cookie', cookie('', 0))
  return { signedOut: true }
}

setInterval(() => {
  const now = Date.now()
  for (const [token, expires] of sessions) if (expires <= now) sessions.delete(token)
  for (const [key, record] of attempts) if (record.expires <= now) attempts.delete(key)
}, 60000).unref()

