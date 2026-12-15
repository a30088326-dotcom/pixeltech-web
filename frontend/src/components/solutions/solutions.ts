import './solutions.css'
import { solutionPreviews } from './solution-previews'

const products = [
  // Edit POS System

  {
    id: 'pos-system',
    title: 'Smart POS System',
    description: 'Keep checkout moving in shops, supermarkets and restaurants, with sales recorded as they happen.',
    features: [
      'Product categories, quick search and barcode scanning',
      'Cash, card and QR payments with digital or printed receipts',
      'Daily sales and shift summaries for managers',
    ],
    preview: solutionPreviews.pos,
  },

  // Edit Inventory Management

  {
    id: 'inventory-management',
    title: 'Inventory Management',
    description: 'Know what is on the shelf, what is selling and what to reorder across one location or several.',
    features: [
      'Stock levels, product records and supplier details',
      'Low-stock alerts and purchase order tracking',
      'Stock movement history and exportable reports',
    ],
    preview: solutionPreviews.inventory,
  },

  // Edit HR Management

  {
    id: 'hr-management',
    title: 'HR Management System',
    description: 'Manage employee records, daily attendance and leave in one place, with the information you need for payroll.',
    features: [
      'Employee profiles and department records',
      'Attendance',
      'Leave requests, approvals and payroll summaries',
    ],
    preview: solutionPreviews.hr,
  },

  // Edit Booking System

  {
    id: 'booking-system',
    title: 'Booking System',
    description: 'Take reservations for appointments, rooms or services online and manage availability from one schedule.',
    features: [
      'Online reservations and available time slots',
      'A shared calendar for upcoming bookings',
      'Confirmations, rescheduling and cancellations',
    ],
    preview: solutionPreviews.booking,
  },

  // Edit Custom Website

  {
    id: 'custom-website',
    title: 'Custom Website',
    description: 'Built with a content management system (CMS) so the team can update website content without editing code.',
    features: [],
    preview: solutionPreviews.website,
  },

  // Edit Custom Software

  {
    id: 'custom-software',
    title: 'Custom Software',
    description: 'Build software around the way your team already works, from collecting orders and applying your rules to producing the reports you need.',
    features: [
      'Bring orders from different channels into one place',
      'Automate repeat tasks using your own business rules',
      'Get regular reports from the same system',
    ],
    preview: solutionPreviews.custom,
  },
]

// Edit Featured Software Section

export const solutionsMarkup = `
  <section class="featured-software" id="solutions" aria-labelledby="solutions-title">
    <div class="featured-software-intro" id="features">
      <header class="container">
        <p class="featured-software-label">Featured software</p>
        <h2 id="solutions-title">Business software for the counter, stockroom and office</h2>
        <p>Explore software we can tailor to the way your business works.</p>
      </header>
    </div>

    <div class="featured-products">
      ${products.map(({ id, title, description, features, preview }) => `
        <article class="featured-product" id="${id}" aria-labelledby="${id}-title">
          <div class="container featured-product-inner">
            <div class="featured-product-copy">
              <h3 id="${id}-title">${title}</h3>
              <p>${description}</p>
              ${features.length ? `<ul class="featured-product-features">
                ${features.map((feature) => `<li>${feature}</li>`).join('')}
              </ul>` : ''}
            </div>
            ${preview}
          </div>
        </article>
      `).join('')}
    </div>
  </section>
`
