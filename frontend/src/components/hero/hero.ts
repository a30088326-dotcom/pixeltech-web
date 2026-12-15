export const heroMarkup = `

  <!-- Edit Home -->

  <section class="hero" aria-labelledby="hero-title">
    <div class="container hero-inner">
      <div class="hero-content">

        <!-- Edit Hero Label -->

        <p class="hero-label">Custom Digital Solutions</p>

        <!-- Edit Hero Heading -->

        <h1 id="hero-title">
          Innovating the Future of <span>IT Solutions</span>
        </h1>

        <!-- Edit Hero Description -->

        <p class="hero-description">
          We build custom software, websites and practical IT solutions to support your business.
        </p>

        <!-- Edit Hero Buttons -->

        <div class="hero-actions">
          <a class="button button-primary" href="#contact">
            Let’s Talk <span aria-hidden="true">→</span>
          </a>
          <a class="button button-outline" href="#solutions">Our Solutions</a>
        </div>
      </div>

      <!-- Edit Sapphire Glass Orb -->

      <div class="hero-art hero-orb" aria-hidden="true">
        <img class="hero-orb-image"
          src="${import.meta.env.BASE_URL}glass-orb.png"
          alt=""
          width="1448"
          height="1086"
          fetchpriority="high"
        />

        <!-- Edit Orbiting Pixeltech Logo -->

        <span class="hero-orb-traveler">
          <span class="hero-orb-logo" style="--orb-logo-image: url('${import.meta.env.BASE_URL}pixeltech-logo.png')">
            <img src="${import.meta.env.BASE_URL}pixeltech-logo.png" alt="" width="1254" height="1254" />
          </span>
        </span>
      </div>
    </div>
  </section>
`
