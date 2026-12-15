import { contactDetails, whatsappIconMarkup, whatsappUrl } from '../contact/contact'
import './footer.css'

const { email, primaryPhone, secondaryPhone } = contactDetails

export const footerMarkup = `

  <!-- Edit Footer -->

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-contents">

        <!-- Edit Footer Company Description -->

        <div class="footer-intro">
          <a class="brand" href="#home">
            <!-- Edit Footer Logo -->

            <img
              class="brand-logo"
              src="/pixeltech-logo.png"
              alt=""
              width="36"
              height="36"
            />
            Pixeltech-IT
          </a>
          <p>Powering businesses through world-class IT consulting, cloud infrastructure architecture, and custom digital software development.</p>
        </div>

        <!-- Edit Footer Quick Links -->

        <nav aria-labelledby="footer-links-title">
          <h2 id="footer-links-title">Quick Links</h2>
          <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#solutions">Solutions</a></li>
            <li><a href="#contact">Contact Us</a></li>
          </ul>
        </nav>

        <!-- Edit Footer Social Links -->

        <div>
          <h2>Follow Us</h2>
          <ul>
            <li><a href="https://www.linkedin.com/">LinkedIn</a></li>
            <li><a href="https://twitter.com/">Twitter / X</a></li>
            <li><a href="https://github.com/">GitHub</a></li>
          </ul>
        </div>

        <!-- Edit Footer Contact Links -->

        <div>
          <h2>Contact Info</h2>
          <address>
            <ul class="footer-contact">
              <li><span aria-hidden="true">◎</span>100 Innovation Way, Suite 400</li>
              <li><span aria-hidden="true">☎︎</span><a href="tel:${primaryPhone.dial}" aria-label="Call ${primaryPhone.label}">${primaryPhone.label}</a></li>
              <li>
                <a class="footer-whatsapp-link" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${secondaryPhone.label}">
                  ${whatsappIconMarkup}
                  ${secondaryPhone.label}
                </a>
              </li>
              <li><span aria-hidden="true">✉︎</span><a href="mailto:${email}">${email}</a></li>
            </ul>
          </address>
        </div>
      </div>

      <!-- Edit Footer Copyright and Policies -->

      <div class="footer-bottom">
        <p>© ${new Date().getFullYear()} Pixeltech-IT. All rights reserved.</p>
        <div class="footer-policy-links">
          <a href="mailto:${email}?subject=Privacy%20Policy" aria-label="Request the Privacy Policy by email">Privacy Policy</a>
          <a href="mailto:${email}?subject=Terms%20of%20Service" aria-label="Request the Terms of Service by email">Terms of Service</a>
        </div>
      </div>
    </div>
  </footer>
`
