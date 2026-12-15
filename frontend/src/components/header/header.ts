// Edit Header

export const headerMarkup = `
  <header class="site-header" id="home">
    <div class="container header-inner">

      <!-- Edit Logo -->

      <a class="brand" href="#home">
        <img
          class="brand-logo"
          src="/pixeltech-logo.png"
          alt=""
          width="36"
          height="36"
        />

        <!-- Edit Company Name -->

        Pixeltech-IT
      </a>

      <!-- Edit Menu -->

      <nav class="site-nav" aria-label="Main navigation">
        <ul>

          <!-- Edit Home Link -->

          <li><a href="#home">Home</a></li>

          <!-- Edit Solutions Link -->

          <li><a href="#solutions">Solutions</a></li>

          <!-- Edit Feedback Link -->

          <li><a href="#feedback">Feedback</a></li>

          <!-- Edit Contact Us Link -->

          <li><a href="#contact">Contact Us</a></li>

          <!-- Edit About Link -->

          <li><a href="#about">About</a></li>
        </ul>
      </nav>
    </div>
  </header>
`

// Edit Active Menu Link

export function setupHeaderNavigation(root: HTMLElement) {
  const links = root.querySelectorAll<HTMLAnchorElement>('.site-nav a')

  function updateCurrentLink() {
    const hash = window.location.hash
    const currentSection = hash === '#features' ? '#solutions' : hash || '#home'

    for (const link of links) {
      if (link.hash === currentSection) {
        link.setAttribute('aria-current', 'location')
      } else {
        link.removeAttribute('aria-current')
      }
    }
  }

  updateCurrentLink()
  window.addEventListener('hashchange', updateCurrentLink)
}