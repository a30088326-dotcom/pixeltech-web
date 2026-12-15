import './contact.css'
import { api, errorMessage } from '../../api'

// Edit Call Number and Email

export const contactDetails = {
  email: 'info@pixeltech-it.com',
  primaryPhone: { dial: '+94778656161', label: '+94 77 865 6161' },

  // Edit WhatsApp Number

  secondaryPhone: { dial: '+94772865179', label: '+94 77 286 5179' },
}

const { email, primaryPhone, secondaryPhone } = contactDetails

export const whatsappUrl = `https://wa.me/${secondaryPhone.dial.slice(1)}`
export const whatsappIconMarkup = `
  <svg class="whatsapp-mark" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <use href="${import.meta.env.BASE_URL}icons.svg#whatsapp-icon"></use>
  </svg>
`

export const contactMarkup = `

  <!-- Edit Contact Us -->

  <section class="contact" id="contact" aria-labelledby="contact-title">
    <div class="container contact-inner">
      <div class="section-heading">

        <!-- Edit Contact Title -->

        <p class="section-label">Get in Touch</p>
        <h2 id="contact-title">Let’s Discuss Your Project</h2>
      </div>
      <div class="contact-grid">

        <!-- Edit Contact Form -->

        <form class="contact-form" id="contact-form">
          <h3>Send Us a Message</h3>
          <div class="contact-field">
            <label for="contact-name">Your Name</label>
            <input id="contact-name" name="name" autocomplete="name" placeholder="Enter your name" maxlength="120" required />
          </div>
          <div class="contact-field">
            <label for="contact-email">Your Email</label>
            <input type="email" id="contact-email" name="email" autocomplete="email" placeholder="Enter your email" maxlength="254" required />
          </div>

          <!-- Edit Contact Number -->

          <div class="contact-field">
            <label for="contact-phone">Contact Number</label>
            <input type="tel" id="contact-phone" name="phone" autocomplete="tel" placeholder="Enter your contact number" maxlength="30" required />
          </div>
          <div class="contact-field">
            <label for="contact-subject">Subject</label>
            <input id="contact-subject" name="subject" placeholder="e.g. Business website" maxlength="160" required />
          </div>
          <div class="contact-field">
            <label for="contact-message">Tell us what you need</label>
            <textarea id="contact-message" name="message" rows="4" placeholder="Tell us about your project..." maxlength="4000" required></textarea>
          </div>

          <!-- Edit Message Confirmation -->

          <div class="contact-submit-row">
            <button class="button button-primary" type="submit">Send Message</button>
            <p class="contact-status" role="status"></p>
          </div>
        </form>
        <div class="contact-details">

          <!-- Edit Phone Card -->

          <article class="contact-card">
            <span class="contact-icon contact-icon-phone" aria-hidden="true">☎︎</span>
            <div>
              <h3>Call or WhatsApp</h3>
              <a href="tel:${primaryPhone.dial}" aria-label="Call ${primaryPhone.label}">${primaryPhone.label}</a>
              <a class="contact-whatsapp-link" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${secondaryPhone.label}">
                ${secondaryPhone.label}
                ${whatsappIconMarkup}
              </a>
            </div>
          </article>

          <!-- Edit Email Card -->

          <article class="contact-card">
            <span class="contact-icon contact-icon-mail" aria-hidden="true"></span>
            <div>
              <h3>Email Us</h3>
              <a href="mailto:${email}">${email}</a>
            </div>
          </article>

          <!-- Edit Have an Idea Card -->

          <article class="contact-card contact-card-idea">
            <span class="contact-icon contact-icon-idea" aria-hidden="true"></span>
            <div>
              <h3>Have an idea?</h3>
              <p>Tell us what you need. We’ll help you plan the next step.</p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>

  <!-- Edit WhatsApp Button -->

  <a class="whatsapp-button" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" aria-label="Chat with Pixeltech-IT on WhatsApp">
    ${whatsappIconMarkup}
  </a>
`

export function setupContactForm(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('#contact-form')
  const status = form?.querySelector<HTMLElement>('.contact-status')
  const submit = form?.querySelector<HTMLButtonElement>('[type="submit"]')

  if (!form || !status || !submit) return

  form.addEventListener('submit', async (event) => {
    event.preventDefault()

    submit.disabled = true
    status.dataset.state = 'sending'
    status.textContent = 'Sending your message…'

    try {
      await api('/messages', 'POST', Object.fromEntries(new FormData(form)))
      form.reset()

      // Edit Message Sent Text

      status.dataset.state = 'sent'
      status.textContent = 'Message sent'
    } catch (error) {
      status.dataset.state = 'error'
      status.textContent = errorMessage(error)
    } finally {
      submit.disabled = false
    }
  })
}
