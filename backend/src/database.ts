import { createPool } from 'mysql2/promise'
import { readFileSync } from 'node:fs'

// Edit Database Connection in backend/.env

export const db = createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3307),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME ?? 'pixeltech web',
  serverPublicKey: readFileSync(process.env.DB_PUBLIC_KEY ?? new URL('../.local/mysql/public_key.pem', import.meta.url), 'utf8'),
  charset: 'utf8mb4',
  dateStrings: true,
  connectionLimit: 5,
  connectTimeout: 5000,
})

