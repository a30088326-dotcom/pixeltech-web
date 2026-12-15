import { db } from './database.js'
import { requireText } from './validation.js'
import type { FormBody } from './validation.js'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'

interface ReviewRow extends RowDataPacket {
  name: string
  project: string
  review: string
}

type Decision = 'approved' | 'rejected'

interface AdminReviewRow extends ReviewRow {
  id: number
  status: 'pending' | Decision
  submittedAt: string
}

// Edit Public Feedback List

export async function publishedFeedback() {
  const [rows] = await db.query<ReviewRow[]>(`SELECT client_name AS name, project, review
    FROM feedback WHERE status = 'approved' ORDER BY moderated_at DESC, id DESC`)
  return rows
}

// Edit Feedback Validation

export async function createFeedback(body: FormBody) {
  const name = requireText(body.name, 'Client name', 120)
  const project = requireText(body.project, 'Project', 160)
  const review = requireText(body.review, 'Feedback', 2000)

  await db.execute('INSERT INTO feedback (client_name, project, review) VALUES (?, ?, ?)', [name, project, review])
  return { submitted: true }
}

// Edit Admin Feedback List

export async function listFeedback() {
  const [rows] = await db.query<AdminReviewRow[]>(`SELECT id, client_name AS name, project, review, status, submitted_at AS submittedAt
    FROM feedback ORDER BY (status = 'pending') DESC, id DESC`)
  return rows
}

export async function moderateFeedback(id: number, status: Decision) {
  const [result] = await db.execute<ResultSetHeader>(
    'UPDATE feedback SET status = ?, moderated_at = NOW() WHERE id = ? AND status = ? ',
    [status, id, 'pending'],
  )
  return result.affectedRows === 1
}

// Edit Feedback Deletion

export async function deleteFeedback(id: number) {
  const [result] = await db.execute<ResultSetHeader>('DELETE FROM feedback WHERE id = ?', [id])
  return result.affectedRows === 1
}

