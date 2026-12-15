import './style.css'
import { headerMarkup, setupHeaderNavigation } from './components/header/header'
import { heroMarkup } from './components/hero/hero'
import { solutionsMarkup } from './components/solutions/solutions'
import { feedbackMarkup, setupFeedback } from './components/feedback/feedback'
import { contactMarkup, setupContactForm } from './components/contact/contact'
import { aboutMarkup } from './components/about/about'
import { footerMarkup } from './components/footer/footer'

// Edit Website Colours

import './theme.css'
import './glass-theme.css'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Could not find the #app element in index.html.')
}

// Edit Section Order

app.innerHTML = `
  ${headerMarkup}

  <main>
    ${heroMarkup}

    ${solutionsMarkup}

    ${feedbackMarkup}

    ${contactMarkup}

    ${aboutMarkup}
  </main>

  ${footerMarkup}
`

setupHeaderNavigation(app)
setupContactForm(app)
setupFeedback(app)
