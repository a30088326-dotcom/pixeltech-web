import './solution-previews.css'

// Edit Preview Frame

function previewFrame(title: string, menu: string[], content: string) {
  return `
    <div class="software-preview" aria-hidden="true">
      <div class="preview-frame">
        <div class="preview-screen">
          <div class="preview-sidebar">
            <strong class="preview-app-name">${title}</strong>
            <ul>
              ${menu.map((item) => `<li>${item}</li>`).join('')}
            </ul>
          </div>
          <div class="preview-main">
            <div class="preview-topline">
              <strong>${menu[0]}</strong>
              <span>Sample data</span>
            </div>
            ${content}
          </div>
        </div>
      </div>
    </div>
  `
}

function metricTiles(metrics: readonly (readonly [string, string])[]) {
  return `
    <div class="preview-metrics">
      ${metrics.map(([label, value]) => `
        <div class="preview-metric">
          <span>${label}</span><strong>${value}</strong>
        </div>
      `).join('')}
    </div>
  `
}

function screenshotPreview(file: string, alt: string, width: number, height: number) {
  return `
    <figure class="software-preview">
      <div class="preview-frame">
        <img src="${import.meta.env.BASE_URL}images/solutions/${file}" alt="${alt}"
          width="${width}" height="${height}" loading="lazy" decoding="async" />
      </div>
    </figure>
  `
}

// Edit Inventory Preview

const inventoryRows = [
  ['Long grain rice', 'GR-102', '84', 'In stock', 'good'],
  ['Fresh milk 1 L', 'DY-014', '6', 'Low', 'warn'],
  ['Ceylon tea 400 g', 'BV-221', '42', 'In stock', 'good'],
  ['Coconut oil 1 L', 'GR-087', '0', 'Out', 'bad'],
] as const

const inventoryContent = `
  ${metricTiles([['Products', '1,284'], ['Stock value', 'LKR 3.2M'], ['Low stock', '7']])}
  <div class="preview-card">
    <div class="preview-card-heading"><strong>Product inventory</strong><small>All locations</small></div>
    <table class="preview-table">
      <thead><tr><th>Product</th><th>SKU</th><th>Stock</th><th>Status</th></tr></thead>
      <tbody>
        ${inventoryRows.map(([name, sku, stock, status, tone]) => `
          <tr><th scope="row">${name}</th><td>${sku}</td><td>${stock}</td><td><span class="preview-status ${tone}">${status}</span></td></tr>
        `).join('')}
      </tbody>
    </table>
  </div>
  <div class="preview-stock-alert"><strong>Reorder alert</strong><span>Fresh milk has reached its reorder point.</span></div>
`

// Edit Booking Preview

const bookingRows = [
  ['09:00', 'Consultation', 'Confirmed', 'good'],
  ['11:30', 'Studio session', 'Confirmed', 'good'],
  ['14:00', 'Equipment reservation', 'Pending', 'warn'],
  ['16:00', 'Follow-up appointment', 'Available', 'info'],
] as const

const bookingContent = `
  ${metricTiles([['Bookings today', '12'], ['Confirmed', '10'], ['Pending', '2']])}
  <div class="preview-card">
    <div class="preview-card-heading"><strong>Upcoming bookings</strong><small>Mon – Sun</small></div>
    <div class="preview-week">
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => `
        <div${index === 2 ? ' class="preview-current-day"' : ''}><small>${day}</small><strong>${12 + index}</strong></div>
      `).join('')}
    </div>
    <table class="preview-table">
      <thead><tr><th>Time</th><th>Booking</th><th>Status</th></tr></thead>
      <tbody>
        ${bookingRows.map(([time, title, status, tone]) => `
          <tr><td>${time}</td><th scope="row">${title}</th><td><span class="preview-status ${tone}">${status}</span></td></tr>
        `).join('')}
      </tbody>
    </table>
  </div>
`

// Edit Custom Software Workflow Preview

const customWorkflow = `
  <div class="software-preview">
    <div class="preview-frame">
      <div class="preview-workflow">
        <p>Your workflow, mapped</p>
        <ol>
          <li><strong>Orders</strong><span>WhatsApp, phone or web</span></li>
          <li><strong>Your system</strong><span>Rules you set</span></li>
          <li><strong>Reports</strong><span>Automatic summaries</span></li>
        </ol>
      </div>
    </div>
  </div>
`

export const solutionPreviews = {
  // Edit POS Screenshot

  pos: screenshotPreview('pos-system.png', 'Divithuru Plant Nursery POS with plant categories, stock counts and the order basket', 1908, 813),
  inventory: previewFrame('Inventory', ['Stock overview', 'Products', 'Suppliers', 'Purchases', 'Reports'], inventoryContent),

  // Edit HR Screenshot

  hr: screenshotPreview('hr-management.png', 'People Management dashboard showing staffing totals and the active employee list', 1810, 869),
  booking: previewFrame('Bookings', ['Schedule', 'Reservations', 'Availability', 'Customers'], bookingContent),

  // Edit Custom Website Screenshot

  website: screenshotPreview('custom-website.png', 'Siridara Wedding Center homepage with wedding services, packages and enquiry links', 1882, 905),
  custom: customWorkflow,
}
