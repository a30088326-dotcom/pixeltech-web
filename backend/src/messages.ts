import { db } from './database.js'
import { RequestError, requireText } from './validation.js'
import type { FormBody } from './validation.js'
import type { RowDataPacket } from 'mysql2/promise'

interface MessageRow extends RowDataPacket {
  id: number
  name: string
  email: string
  phone: string
  subject: string
  message: string
  submittedAt: string
}

// Edit Message Validation

export async function createMessage(body: FormBody) {
  const name = requireText(body.name, 'Name', 120)
  const email = requireText(body.email, 'Email', 254)
  const phone = requireText(body.phone, 'Contact number', 30)
  const subject = requireText(body.subject, 'Subject', 160)
  const message = requireText(body.message, 'Message', 4000)

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RequestError(400, 'Enter a valid email address.')
  if (!/^\+?[0-9 ()-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7) {
    throw new RequestError(400, 'Enter a valid contact number.')
  }

  await db.execute('INSERT INTO messages (client_name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
    [name, email, phone, subject, message])
  return { sent: true }
}

// Edit Admin Message List

export async function listMessages() {
  const [rows] = await db.query<MessageRow[]>(`SELECT id, client_name AS name, email, phone, subject, message, submitted_at AS submittedAt
    FROM messages ORDER BY id DESC`)
  return rows
}

