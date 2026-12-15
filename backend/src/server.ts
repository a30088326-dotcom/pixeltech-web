import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { checkAdminConfiguration, getSession, login, logout, resetCredentials } from './admin.js'
import { db } from './database.js'
import { createFeedback, deleteFeedback, listFeedback, moderateFeedback, publishedFeedback } from './feedback.js'
import { createMessage, listMessages } from './messages.js'
import { readJson, RequestError } from './validation.js'

// Edit Local Server Port

const port = Number(process.env.PORT ?? 3001)
const localOrigins = new Set([
  'http://localhost:4173', 'http://127.0.0.1:4173',
])

function send(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  response.end(JSON.stringify(body))
}

// Edit Public and Admin API Routes

type Route = (request: IncomingMessage, response: ServerResponse) => unknown

const routes: Partial<Record<string, Route>> = {
  'GET /api/feedback': publishedFeedback,
  'POST /api/feedback': async (request) => createFeedback(await readJson(request)),
  'POST /api/messages': async (request) => createMessage(await readJson(request)),
  'POST /api/admin/login': async (request, response) => login(request, response, await readJson(request)),
  'GET /api/admin/session': getSession,
  'POST /api/admin/logout': logout,

  // Edit Admin Credential Reset Route

  'POST /api/admin/credentials': async (request, response) => resetCredentials(request, response, await readJson(request)),
  'GET /api/admin/feedback': listFeedback,
  'GET /api/admin/messages': listMessages,
}

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost')
    const key = `${request.method} ${pathname}`
    const origin = request.headers.origin

    if (request.method !== 'GET' && origin && !localOrigins.has(origin)) {
      throw new RequestError(403, 'This request is not allowed.')
    }

    if (pathname.startsWith('/api/admin/') && key !== 'POST /api/admin/login') getSession(request)

    const feedbackId = pathname.match(/^\/api\/admin\/feedback\/(\d{1,10})$/)?.[1]

    // Edit Delete Feedback Route

    if (feedbackId && request.method === 'DELETE') {
      if (!await deleteFeedback(Number(feedbackId))) throw new RequestError(404, 'This feedback is no longer available.')
      return send(response, 200, { deleted: true })
    }

    if (feedbackId && request.method === 'PATCH') {
      const { status } = await readJson(request)
      if (status !== 'approved' && status !== 'rejected') throw new RequestError(400, 'Choose Accept or Reject.')
      if (!await moderateFeedback(Number(feedbackId), status)) {
        throw new RequestError(409, 'This review has already been moderated or is unavailable.')
      }
      return send(response, 200, { status })
    }

    const route = routes[key]
    if (!route) throw new RequestError(404, 'Page not found.')
    const body = await route(request, response)
    send(response, key === 'POST /api/messages' || key === 'POST /api/feedback' ? 201 : 200, body)
  } catch (error) {
    if (error instanceof RequestError) return send(response, error.status, { error: error.message })
    console.error('Request failed:', error instanceof Error ? error.name : 'Unknown error')
    send(response, 503, { error: 'The service is temporarily unavailable. Please try again.' })
  }
})

checkAdminConfiguration()
await db.query('SELECT 1')
server.listen(port, '127.0.0.1', () => {
  console.log(`Pixeltech API ready at http://127.0.0.1:${port}/api`)
})

