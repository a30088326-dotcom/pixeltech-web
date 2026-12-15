import type { IncomingMessage } from 'node:http'

export type FormBody = Record<string, unknown>

export class RequestError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function requireText(value: unknown, label: string, maxLength: number) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text || text.length > maxLength) {
    throw new RequestError(400, `${label} must be between 1 and ${maxLength} characters.`)
  }
  return text
}

export async function readJson(request: IncomingMessage): Promise<FormBody> {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new RequestError(415, 'Send the form as JSON.')
  }

  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    total += chunk.length
    if (total > 32000) {
      request.resume()
      throw new RequestError(413, 'The submitted form is too large.')
    }
    chunks.push(chunk)
  }

  let body: unknown
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new RequestError(400, 'Invalid form data.')
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new RequestError(400, 'Invalid form data.')
  }
  return body as FormBody
}

