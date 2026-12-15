export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, method = 'GET', body?: object): Promise<T> {
  let response: Response

  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Could not connect to the server. Please try again.')
  }

  const result = await response.json().catch(() => null)

  if (!response.ok || result === null) {
    throw new ApiError(result?.error ?? 'The service is currently unavailable. Please try again.', response.status)
  }

  return result as T
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
