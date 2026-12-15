import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// Edit Local API Address

const proxy = { '/api': 'http://127.0.0.1:3001' }

// Edit Website Port

const localServer = { host: '127.0.0.1', port: 4173, strictPort: true, proxy }

// Edit Admin Login URL

function redirectAdmin(server) {
  server.middlewares.use((request, response, next) => {
    const url = new URL(request.url ?? '/', 'http://localhost')
    if (url.pathname !== '/admin') return next()

    response.writeHead(302, { Location: `/admin/${url.search}` })
    response.end()
  })
}

export default defineConfig({
  plugins: [{
    name: 'pixeltech-admin-url',
    configureServer: redirectAdmin,
    configurePreviewServer: redirectAdmin,
  }],
  server: localServer,
  preview: localServer,
  build: {
    rolldownOptions: {
      input: {
        site: fileURLToPath(new URL('./index.html', import.meta.url)),
        admin: fileURLToPath(new URL('./admin/index.html', import.meta.url)),
      },
    },
  },
})
