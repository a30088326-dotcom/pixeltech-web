import '../../style.css'
import './admin.css'
import { api, ApiError, errorMessage } from '../../api'

type View = 'feedback' | 'messages'
type Decision = 'approved' | 'rejected'

interface AdminSession {
  username: string
}

interface Feedback {
  id: number
  name: string
  project: string
  review: string
  status: 'pending' | Decision
}

interface Message {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  submittedAt: string
}

const form = document.querySelector<HTMLFormElement>('#admin-login')!
const loginButton = form.querySelector('button')!
const dashboard = document.querySelector<HTMLElement>('#admin-dashboard')!
const panel = document.querySelector<HTMLElement>('#admin-panel')!
const status = document.querySelector<HTMLElement>('#admin-status')!
const tabs = dashboard.querySelectorAll<HTMLButtonElement>('[data-view]')
const logout = dashboard.querySelector<HTMLButtonElement>('#admin-logout')!
const resetToggle = dashboard.querySelector<HTMLButtonElement>('#admin-reset-toggle')!
const resetForm = dashboard.querySelector<HTMLFormElement>('#admin-credentials')!
const resetCancel = resetForm.querySelector<HTMLButtonElement>('#admin-reset-cancel')!
const resetSave = resetForm.querySelector<HTMLButtonElement>('[type="submit"]')!
const resetStatus = resetForm.querySelector<HTMLElement>('#admin-credentials-status')!
const resetUsername = resetForm.querySelector<HTMLInputElement>('[name="username"]')!
const currentPasswordField = resetForm.querySelector<HTMLInputElement>('[name="currentPassword"]')!
let activeUsername = ''
let currentView: View = 'feedback'
let loadVersion = 0

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) {
  const item = document.createElement(tag)
  if (text) item.textContent = text
  if (className) item.className = className
  return item
}

function showLogin(message = '') {
  loadVersion += 1
  dashboard.hidden = true
  closeResetForm()
  panel.replaceChildren()
  form.hidden = false
  status.textContent = message
}

function showDashboard(session: AdminSession) {
  activeUsername = session.username
  form.reset()
  form.hidden = true
  dashboard.hidden = false
  void showView('feedback')
}

function showError(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    showLogin(error.message)
  } else {
    status.textContent = errorMessage(error)
  }
}

// Edit Feedback Moderation Cards

function feedbackCard(review: Feedback) {
  const card = element('article', undefined, 'admin-card')
  const header = element('div', undefined, 'admin-review-header')
  header.append(element('h3', review.name), element('span', review.status, `review-state state-${review.status}`))
  card.append(header, element('p', review.project, 'admin-muted'), element('blockquote', review.review))

  const actions = element('div', undefined, 'admin-actions')

  async function changeFeedback(action: Decision | 'delete') {
    const buttons = actions.querySelectorAll('button')
    buttons.forEach((button) => { button.disabled = true })

    try {
      const path = `/admin/feedback/${review.id}`
      if (action === 'delete') await api(path, 'DELETE')
      else await api(path, 'PATCH', { status: action })

      if (currentView === 'feedback' && !dashboard.hidden) await showView('feedback')
      if (action === 'delete' && currentView === 'feedback' && !dashboard.hidden && !status.textContent) {
        status.textContent = 'Feedback deleted.'
      }
    } catch (error) {
      showError(error)
    } finally {
      buttons.forEach((button) => { button.disabled = false })
    }
  }

  if (review.status === 'pending') {
    const accept = element('button', 'Accept', 'button button-primary')
    const reject = element('button', 'Reject', 'button button-outline')
    actions.append(accept, reject)
    accept.addEventListener('click', () => void changeFeedback('approved'))
    reject.addEventListener('click', () => void changeFeedback('rejected'))
  }

  // Edit Delete Feedback Button

  const remove = element('button', 'Delete', 'button admin-delete-feedback')
  remove.setAttribute('aria-label', `Delete feedback from ${review.name}`)
  remove.addEventListener('click', () => {
    if (window.confirm(`Permanently delete this feedback from ${review.name}?`)) void changeFeedback('delete')
  })
  actions.append(remove)
  card.append(actions)

  return card
}

// Edit Client Message Details

function messageCard(message: Message) {
  const details = element('details', undefined, 'admin-card client-message')
  details.append(element('summary', message.subject), element('p', `${message.name} · ${message.submittedAt}`, 'admin-muted'))
  const fields = element('dl')
  for (const [label, value] of [
    ['Name', message.name], ['Email', message.email], ['Contact Number', message.phone],
    ['Subject', message.subject], ['Message', message.message],
  ]) {
    fields.append(element('dt', label), element('dd', value))
  }
  details.append(fields)
  return details
}

async function showView(view: View) {
  currentView = view
  const version = ++loadVersion
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.view === view))
  panel.replaceChildren(element('h2', view === 'feedback' ? 'Feedback moderation' : 'Client messages'))
  status.textContent = 'Loading…'

  try {
    const cards = view === 'feedback'
      ? (await api<Feedback[]>('/admin/feedback')).map(feedbackCard)
      : (await api<Message[]>('/admin/messages')).map(messageCard)

    if (version !== loadVersion) return
    panel.append(...(cards.length ? cards : [element('p', view === 'feedback' ? 'No feedback yet.' : 'No client messages yet.')]))
    status.textContent = ''
  } catch (error) {
    if (version === loadVersion) showError(error)
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  loginButton.disabled = true
  status.textContent = 'Signing in…'
  try {
    const session = await api<AdminSession>('/admin/login', 'POST', Object.fromEntries(new FormData(form)))
    showDashboard(session)
  } catch (error) {
    showLogin(errorMessage(error))
  } finally {
    loginButton.disabled = false
  }
})

for (const tab of tabs) tab.addEventListener('click', () => {
  void showView(tab.dataset.view === 'messages' ? 'messages' : 'feedback')
})

// Edit Admin Credential Reset Form Behaviour

function closeResetForm() {
  resetForm.reset()
  resetForm.hidden = true
  resetToggle.setAttribute('aria-expanded', 'false')
  resetStatus.textContent = ''
}

resetToggle.addEventListener('click', () => {
  if (!resetForm.hidden) {
    closeResetForm()
    return
  }
  resetUsername.value = activeUsername
  resetForm.hidden = false
  resetToggle.setAttribute('aria-expanded', 'true')
  currentPasswordField.focus()
})

resetCancel.addEventListener('click', () => {
  closeResetForm()
  resetToggle.focus()
})

resetForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  resetSave.disabled = resetToggle.disabled = resetCancel.disabled = true
  resetStatus.textContent = 'Saving changes…'

  try {
    await api('/admin/credentials', 'POST', Object.fromEntries(new FormData(resetForm)))
    showLogin('Sign-in details updated. Sign in with your new details.')
    form.querySelector('input')?.focus()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) showLogin(error.message)
    else resetStatus.textContent = errorMessage(error)
  } finally {
    resetSave.disabled = resetToggle.disabled = resetCancel.disabled = false
  }
})

logout.addEventListener('click', async () => {
  try {
    await api('/admin/logout', 'POST')
    showLogin('Signed out.')
  } catch (error) {
    showError(error)
  }
})

api<AdminSession>('/admin/session').then(showDashboard).catch((error) => {
  showLogin(error instanceof ApiError && error.status === 401 ? '' : errorMessage(error))
})
