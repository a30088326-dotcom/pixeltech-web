export interface Review {
  name: string
  project: string
  review: string
}

// Edit Feedback Slide Interval

const slideIntervalMs = 6000

// Edit Feedback Card Content

function createCard(review: Review) {
  const card = document.createElement('figure')
  const quote = document.createElement('blockquote')

  card.className = 'feedback-card'
  quote.textContent = `“${review.review}”`

  // Edit Feedback Client Details

  const author = document.createElement('figcaption')
  const name = document.createElement('strong')
  const project = document.createElement('span')
  name.textContent = review.name
  project.textContent = review.project
  author.append(name, project)
  card.append(quote, author)
  return card
}

export function mountReviewCarousel(gallery: HTMLElement, reviews: Review[]) {
  const track = gallery.querySelector<HTMLElement>('.feedback-track')!
  const controls = gallery.querySelector<HTMLElement>('.feedback-controls')!
  const dots = gallery.querySelector<HTMLElement>('.feedback-dots')!
  const toggle = gallery.querySelector<HTMLButtonElement>('.feedback-autoplay')!
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const cards = reviews.map(createCard)
  let pageOffsets = [0]
  let timeout: number | undefined
  let onScreen = false
  let hovered = false
  let paused = reducedMotion.matches

  track.replaceChildren(...cards)
  gallery.hidden = false

  function currentPage() {
    return pageOffsets.reduce((closest, offset, index) => (
      Math.abs(offset - track.scrollLeft) < Math.abs(pageOffsets[closest] - track.scrollLeft) ? index : closest
    ), 0)
  }

  function updateDots() {
    const active = currentPage()
    Array.from(dots.children).forEach((dot, index) => dot.setAttribute('aria-current', String(index === active)))
  }

  function moveToPage(page: number) {
    track.scrollTo({ left: pageOffsets[page], behavior: reducedMotion.matches ? 'auto' : 'smooth' })
  }

  function schedule() {
    window.clearTimeout(timeout)
    const browsing = document.activeElement === track || dots.contains(document.activeElement)
    if (paused || hovered || browsing || !onScreen || document.hidden || pageOffsets.length < 2) return

    timeout = window.setTimeout(() => {
      moveToPage((currentPage() + 1) % pageOffsets.length)
      schedule()
    }, slideIntervalMs)
  }

  function measurePages() {
    const columns = Number.parseInt(getComputedStyle(track).getPropertyValue('--feedback-columns'), 10) || 1
    track.dataset.paged = String(cards.length > columns)
    const end = Math.max(0, track.scrollWidth - track.clientWidth)
    const offsets = cards.filter((_, index) => index % columns === 0)
      .map((card) => Math.min(card.offsetLeft, end))
    pageOffsets = [...new Set(offsets)]
    controls.hidden = pageOffsets.length < 2
    track.tabIndex = controls.hidden ? -1 : 0

    if (dots.children.length !== pageOffsets.length) {
      dots.replaceChildren(...pageOffsets.map((_, index) => {
        const dot = document.createElement('button')
        dot.type = 'button'
        dot.setAttribute('aria-label', `Show review page ${index + 1}`)
        dot.addEventListener('click', () => moveToPage(index))
        return dot
      }))
    }

    updateDots()
    schedule()
  }

  function updateAutoplayLabel() {
    toggle.textContent = paused ? 'Play slideshow' : 'Pause slideshow'
  }

  toggle.addEventListener('click', () => {
    paused = !paused
    updateAutoplayLabel()
    schedule()
  })

  track.addEventListener('scroll', updateDots, { passive: true })
  track.addEventListener('scrollend', schedule)
  track.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return
    hovered = true
    schedule()
  })
  track.addEventListener('pointerleave', () => {
    hovered = false
    schedule()
  })
  gallery.addEventListener('focusin', schedule)
  gallery.addEventListener('focusout', () => queueMicrotask(schedule))
  document.addEventListener('visibilitychange', schedule)
  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) paused = true
    updateAutoplayLabel()
    schedule()
  })

  new ResizeObserver(measurePages).observe(track)
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    schedule()
  }).observe(track)

  updateAutoplayLabel()
  measurePages()
}
