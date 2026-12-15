import './feedback.css'
import { api, errorMessage } from '../../api'

import { mountReviewCarousel, type Review } from './carousel'

export const feedbackMarkup = `

  <!-- Edit Feedback -->

  <section class="feedback" id="feedback" aria-labelledby="feedback-title">
    <div class="container feedback-inner">

      <!-- Edit Feedback Title -->

      <h2 id="feedback-title">Client feedback</h2>
      <p class="feedback-empty" role="status">Loading feedback…</p>

      <!-- Edit Feedback Carousel -->

      <div class="feedback-gallery" hidden>
        <div class="feedback-track" role="region" aria-label="Approved client reviews" aria-roledescription="carousel"></div>
        <div class="feedback-controls" hidden>
          <div class="feedback-dots" role="group" aria-label="Review pages"></div>
          <button class="feedback-autoplay" type="button">Pause slideshow</button>
        </div>
      </div>

      <!-- Edit Add Feedback Button -->

      <button type="button" class="button button-primary feedback-toggle" aria-expanded="false" aria-controls="feedback-form">Add Feedback</button>

      <!-- Edit Feedback Form -->

      <form class="feedback-form" id="feedback-form" hidden>
        <div class="feedback-fields">
          <label>Client Name<input name="name" placeholder="Enter your name" maxlength="120" autocomplete="name" required /></label>
          <label>Project / Work Completed<input name="project" placeholder="e.g. Business website" maxlength="160" required /></label>
        </div>
        <label>Your Feedback<textarea name="review" rows="4" placeholder="Write about your experience…" maxlength="2000" required></textarea></label>
        <button class="button button-primary" type="submit">Share your feedback</button>
      </form>
      <p class="feedback-status" role="status"></p>
    </div>
  </section>
`

export function setupFeedback(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>('#feedback')!
  const toggle = section.querySelector<HTMLButtonElement>('.feedback-toggle')!
  const form = section.querySelector<HTMLFormElement>('#feedback-form')!
  const status = section.querySelector<HTMLElement>('.feedback-status')!
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!
  const empty = section.querySelector<HTMLElement>('.feedback-empty')!
  const gallery = section.querySelector<HTMLElement>('.feedback-gallery')!

  function showForm(open: boolean) {
    form.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    toggle.textContent = open ? 'Close Feedback Form' : 'Add Feedback'
    if (open) form.querySelector('input')?.focus()
  }

  toggle.addEventListener('click', () => {
    status.textContent = ''
    showForm(form.hasAttribute('hidden'))
  })
  api<Review[]>('/feedback').then((published) => {
    empty.textContent = 'Tell us about your experience with Pixeltech-IT.'
    if (published.length) {
      empty.hidden = true
      mountReviewCarousel(gallery, published)
    }
  }).catch(() => {
    empty.textContent = 'Reviews are temporarily unavailable.'
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    submit.disabled = true
    status.textContent = 'Submitting your feedback…'

    try {
      await api('/feedback', 'POST', Object.fromEntries(new FormData(form)))
      form.reset()
      showForm(false)
      toggle.focus()
      status.textContent = 'Thank you. Your feedback was sent for approval.'
    } catch (error) {
      status.textContent = errorMessage(error)
    } finally {
      submit.disabled = false
    }
  })
}
