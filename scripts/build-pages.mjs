import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'site-data.json'), 'utf8'));

const { brand, aboutParagraphs, products, gallery, clients, imageDims } = DATA;

const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const dimAttrs = (relPath, fallbackW = 800, fallbackH = 600) => {
  const d = imageDims[relPath];
  const w = d ? d.width : fallbackW;
  const h = d ? d.height : fallbackH;
  return `width="${w}" height="${h}"`;
};

const waProductUrl = (name) =>
  `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(
    `Hello Shri Precast Industries, I am interested in ${name}. Please share pricing and specifications.`
  )}`;

const waQuickUrl = (msg) =>
  `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(msg)}`;

// Inline clean SVGs for UI icons (zero external icon-font blocking)
const ICONS = {
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  chevronDown: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  arrowRight: `<svg class="btn-pill-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  arrowLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  arrowUp: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>`,
  menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  facebook: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V5c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.5v8h3.5Z"/></svg>`,
  instagram: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
  mapPin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  whatsapp: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.24.6.83 2.09.9 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.21.76-.89.96-1.19.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.13.08.73-.17 1.41Z"/></svg>`,
  phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  chat: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  quote: `<svg class="testimonial-quote-icon" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M18 14H8v12h6c0 3.3-2.7 6-6 6v4c5.5 0 10-4.5 10-10V14Zm22 0H30v12h6c0 3.3-2.7 6-6 6v4c5.5 0 10-4.5 10-10V14Z"/></svg>`,
  burstSvg: `<svg class="about-burst-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M14 48 48 14"/><path d="M10 28 32 10"/><path d="M36 54 54 32"/></svg>`,
  waveSvg: `<svg class="infra-wave-svg" viewBox="0 0 200 70" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 35 Q 25 5, 45 35 T 85 35 T 125 35 T 165 35 T 195 35"/></svg>`,
  starSvg: `<svg class="infra-star-svg" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M24 2 28.5 19.5 46 24 28.5 28.5 24 46 19.5 28.5 2 24 19.5 19.5Z"/></svg>`
};

function renderSocialCircles() {
  return `
    <div class="social-circles">
      <a class="social-circle" href="${esc(brand.facebook)}" target="_blank" rel="noopener noreferrer" aria-label="SHRI PRECAST INDUSTRIES on Facebook">${ICONS.facebook}</a>
      <a class="social-circle" href="${esc(brand.instagram)}" target="_blank" rel="noopener noreferrer" aria-label="SHRI PRECAST INDUSTRIES on Instagram">${ICONS.instagram}</a>
      <a class="social-circle" href="${esc(brand.googleMaps)}" target="_blank" rel="noopener noreferrer" aria-label="SHRI PRECAST INDUSTRIES on Google Maps">${ICONS.mapPin}</a>
      <a class="social-circle" href="${esc(brand.whatsappDefault)}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">${ICONS.whatsapp}</a>
    </div>`;
}

function renderHead({ title, description, keywords, canonicalUrl, basePath, ogImage, extraJsonLd = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="keywords" content="${esc(keywords)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="icon" type="image/x-icon" href="${basePath}assets/images/logo/fav-icon.ico" />

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(ogImage)}" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

  <!-- Stylesheets -->
  <link rel="stylesheet" href="${basePath}css/style.css" />
  <link rel="stylesheet" href="${basePath}css/animations.css" />

  <!-- LocalBusiness JSON-LD -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "SHRI PRECAST INDUSTRIES",
    "url": "https://www.shriprecast.com/",
    "telephone": "+91-72999-30079",
    "email": "shriprecast@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "S NO 282, PASIKAPURAM ROAD GURUVOYAL, Alamathi",
      "addressLocality": "Chennai",
      "addressRegion": "Tamil Nadu",
      "postalCode": "600052",
      "addressCountry": "IN"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "09:00",
        "closes": "17:00"
      }
    ],
    "sameAs": [
      "https://www.facebook.com/100088080233533/about/",
      "https://www.instagram.com/shriprecastindustries?jplx=ajVkaDk4bTJvcGdu",
      "https://www.google.com/maps?q=13.2349544,80.0575335&z=17&hl=en"
    ]
  }
  </script>
  ${extraJsonLd}
</head>`;
}

function renderHeader(activeKey, basePath) {
  const cols = [1, 2, 3, 4, 5].map((c) => products.filter((p) => p.column === c));
  const colTitles = ['Wall & Utility', 'Kerb & Paving', 'Benches & Safety', 'Drainage & Poles', 'Structural & Steps'];

  const megaColumnsHtml = cols
    .map(
      (items, idx) => `
      <div class="mega-col">
        <div class="mega-col-title">${colTitles[idx]}</div>
        <ul>
          ${items
            .map(
              (p) =>
                `<li><a href="${basePath}products/${p.slug}.html">${esc(p.name)}</a></li>`
            )
            .join('\n          ')}
        </ul>
      </div>`
    )
    .join('');

  const mobileLinksHtml = products
    .map((p) => `<a href="${basePath}products/${p.slug}.html">${esc(p.name)}</a>`)
    .join('\n        ');

  return `
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a class="brand-logo" href="${basePath}index.html" aria-label="SHRI PRECAST INDUSTRIES Home">
        <img src="${basePath}assets/images/logo/logo.png" alt="Kerb Stone Manufacturers in Chennai - SHRI PRECAST INDUSTRIES" ${dimAttrs('assets/images/logo/logo.png', 404, 98)} />
      </a>

      <nav class="site-nav" aria-label="Primary Navigation">
        <ul class="nav-list">
          <li><a class="nav-link ${activeKey === 'home' ? 'is-active' : ''}" href="${basePath}index.html">Home</a></li>
          <li><a class="nav-link ${activeKey === 'about' ? 'is-active' : ''}" href="${basePath}about.html">About Us</a></li>
          <li class="has-mega">
            <button type="button" class="nav-link ${activeKey === 'products' ? 'is-active' : ''}" id="products-mega-trigger" aria-expanded="false" aria-controls="products-mega-menu">
              Products ${ICONS.chevronDown}
            </button>
            <div class="mega-menu" id="products-mega-menu" role="region" aria-label="All 25 Precast Products">
              <div class="container">
                <div class="mega-grid">${megaColumnsHtml}</div>
                <div class="mega-footer">
                  <span>Explore all 25 precast concrete product categories manufactured in Chennai.</span>
                  <a class="btn-pill" href="${basePath}products.html">
                    <span class="btn-pill-icon">${ICONS.arrowRight}</span>
                    <span>View All 25 Products</span>
                  </a>
                </div>
              </div>
            </div>
          </li>
          <li><a class="nav-link ${activeKey === 'gallery' ? 'is-active' : ''}" href="${basePath}gallery.html">Gallery</a></li>
          <li><a class="nav-link ${activeKey === 'contact' ? 'is-active' : ''}" href="${basePath}contact.html">Contact</a></li>
        </ul>
      </nav>

      <div class="header-utilities">
        <button type="button" class="search-trigger" id="search-open-btn" aria-label="Search precast products">
          ${ICONS.search}
        </button>
        <div class="header-divider" aria-hidden="true"></div>
        ${renderSocialCircles()}
        <button type="button" class="mobile-menu-btn" id="mobile-menu-open" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
          ${ICONS.menu}
        </button>
      </div>
    </div>
  </header>

  <div class="mobile-drawer-backdrop" id="mobile-drawer-backdrop"></div>
  <aside class="mobile-drawer" id="mobile-drawer" aria-hidden="true" aria-label="Mobile Navigation">
    <div class="mobile-drawer-head">
      <div class="brand-logo">
        <img src="${basePath}assets/images/logo/logo.png" alt="SHRI PRECAST INDUSTRIES" ${dimAttrs('assets/images/logo/logo.png', 404, 98)} style="height:42px;width:auto;" />
      </div>
      <button type="button" class="mobile-drawer-close" id="mobile-menu-close" aria-label="Close navigation menu">${ICONS.close}</button>
    </div>

    <ul class="mobile-nav-links">
      <li><a href="${basePath}index.html">Home</a></li>
      <li><a href="${basePath}about.html">About Us</a></li>
      <li>
        <button type="button" class="mobile-accordion-btn" id="mobile-products-toggle" aria-expanded="false" aria-controls="mobile-products-sub">
          <span>Products (25)</span>
          ${ICONS.chevronDown}
        </button>
        <div class="mobile-products-sub" id="mobile-products-sub">
          <a href="${basePath}products.html"><strong>All Products Overview</strong></a>
          ${mobileLinksHtml}
        </div>
      </li>
      <li><a href="${basePath}gallery.html">Gallery</a></li>
      <li><a href="${basePath}contact.html">Contact</a></li>
    </ul>

    <a class="btn-pill" href="${basePath}contact.html">
      <span class="btn-pill-icon">${ICONS.arrowRight}</span>
      <span>Get Started</span>
    </a>

    <div class="mobile-drawer-info">
      <div class="mobile-info-item">${ICONS.phone} <a href="${esc(brand.phoneHref)}">${esc(brand.phoneDisplay)}</a></div>
      <div class="mobile-info-item">${ICONS.mail} <a href="mailto:${esc(brand.email)}">${esc(brand.email)}</a></div>
      <div class="mobile-info-item">${ICONS.mapPin} <span>${esc(brand.address)}</span></div>
      <div>${renderSocialCircles()}</div>
    </div>
  </aside>`;
}

function renderFooterAndWidgets(basePath) {
  const searchJson = JSON.stringify(
    products.map((p) => ({
      name: p.name,
      slug: p.slug,
      category: p.category,
      image: p.image,
      alt: p.alt,
    }))
  );

  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <a class="brand-logo" href="${basePath}index.html">
            <img src="${basePath}assets/images/logo/logo.png" alt="Kerb Stone Manufacturers in Chennai - SHRI PRECAST INDUSTRIES" loading="lazy" ${dimAttrs('assets/images/logo/logo.png', 404, 98)} />
          </a>
          <p class="footer-tagline"><strong>${esc(brand.tagline)}</strong> — Precision-engineered precast concrete infrastructure solutions across Chennai &amp; Tamil Nadu.</p>
          ${renderSocialCircles()}
        </div>

        <div class="footer-col">
          <h3>Quick Links</h3>
          <ul class="footer-links">
            <li><a href="${basePath}index.html">Home</a></li>
            <li><a href="${basePath}about.html">About</a></li>
            <li><a href="${basePath}products.html">All Products</a></li>
            <li><a href="${basePath}gallery.html">Gallery</a></li>
            <li><a href="${basePath}contact.html">Contact</a></li>
          </ul>
          <a class="btn-pill" href="${basePath}contact.html">
            <span class="btn-pill-icon">${ICONS.arrowRight}</span>
            <span>Schedule Visit Now</span>
          </a>
        </div>

        <div class="footer-col">
          <h3>Contact &amp; Factory</h3>
          <div class="footer-contact-list">
            <div class="footer-contact-item">
              ${ICONS.mapPin}
              <span>${esc(brand.address)}</span>
            </div>
            <div class="footer-contact-item">
              ${ICONS.phone}
              <a href="${esc(brand.phoneHref)}">${esc(brand.phoneDisplay)}</a>
            </div>
            <div class="footer-contact-item">
              ${ICONS.mail}
              <a href="mailto:${esc(brand.email)}">${esc(brand.email)}</a>
            </div>
          </div>
        </div>

        <div class="footer-col">
          <h3>Locate Our Plant</h3>
          <div class="footer-map-box">
            <iframe
              title="SHRI PRECAST INDUSTRIES Location Map"
              src="${esc(brand.googleMapsEmbed)}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen></iframe>
            <a class="footer-map-cta" href="${esc(brand.googleMaps)}" target="_blank" rel="noopener noreferrer">
              <span>Open in Google Maps</span>
              ${ICONS.arrowRight}
            </a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p>Copyright &copy; 2026 SHRI PRECAST INDUSTRIES | All rights reserved.</p>
        <div class="footer-legal">
          <a href="${basePath}privacy-policy.html">Privacy Policy</a>
          <span aria-hidden="true">|</span>
          <a href="${basePath}terms-and-conditions.html">Terms &amp; Conditions</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- Live Product Search Modal (Native <dialog>) -->
  <dialog id="search-dialog" class="site-dialog" closedby="any" aria-labelledby="search-dialog-title">
    <div class="dialog-head">
      <h1 id="search-dialog-title">Search Precast Concrete Products</h1>
      <form method="dialog">
        <button class="dialog-close-btn" value="close" aria-label="Close search dialog">${ICONS.close}</button>
      </form>
    </div>
    <div class="dialog-body">
      <label class="sr-only" for="product-search-input">Search among 25 precast products</label>
      <input type="search" id="product-search-input" class="form-control" placeholder="Search kerb stone, compound wall, manhole cover, bench..." autofocus />
      <div class="search-results-list" id="search-results-list"></div>
    </div>
  </dialog>

  <!-- Floating Action Stack (WhatsApp, Call, Mini Chat Widget) -->
  <div class="floating-stack">
    <div class="mini-chat-card" id="mini-chat-card" role="region" aria-label="Quick WhatsApp Assistant">
      <div class="mini-chat-head">
        <span>SHRI PRECAST INDUSTRIES Support</span>
        <button type="button" class="mini-chat-close" id="mini-chat-close" aria-label="Close chat assistant">${ICONS.close}</button>
      </div>
      <div class="mini-chat-body">
        <p class="mini-chat-greeting">Hello! How can I help you today?</p>
        <div class="mini-chat-chips">
          <a class="mini-chat-chip" href="${esc(waQuickUrl('Hello Shri Precast Industries, please share your latest Precast Products Price List.'))}" target="_blank" rel="noopener noreferrer">
            <span>Request Price List</span> ${ICONS.arrowRight}
          </a>
          <a class="mini-chat-chip" href="${esc(waQuickUrl('Hello Shri Precast Industries, I would like to schedule a factory visit at Guruvoyal, Chennai.'))}" target="_blank" rel="noopener noreferrer">
            <span>Schedule Factory Visit</span> ${ICONS.arrowRight}
          </a>
          <a class="mini-chat-chip" href="${esc(waQuickUrl('Hello Shri Precast Industries, I have a bulk order enquiry for precast concrete products.'))}" target="_blank" rel="noopener noreferrer">
            <span>Bulk Order Inquiry</span> ${ICONS.arrowRight}
          </a>
        </div>
      </div>
    </div>

    <button type="button" class="fab-btn fab-chat-toggle" id="mini-chat-toggle" aria-label="Open quick chat options" aria-expanded="false" aria-controls="mini-chat-card">
      <span class="fab-tooltip">Quick Enquiry</span>
      ${ICONS.chat}
    </button>

    <a class="fab-btn fab-call" href="${esc(brand.phoneHref)}" aria-label="Call +91 72999 30079">
      <span class="fab-tooltip">Call +91 72999 30079</span>
      ${ICONS.phone}
    </a>

    <a class="fab-btn fab-whatsapp" href="${esc(brand.whatsappDefault)}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
      <span class="fab-tooltip">Chat on WhatsApp</span>
      ${ICONS.whatsapp}
    </a>
  </div>

  <script id="site-products-data" type="application/json">${searchJson}</script>
  <script src="${basePath}js/main.js" defer></script>
</body>
</html>`;
}

// ---------- 1. Build index.html ----------
function buildHomePage() {
  const carouselProducts = [
    { slug: 'manhole-cover-frame-manufacturers-in-chennai', name: 'Manhole Covers & Frame', img: 'assets/images/products/img3.webp', alt: 'Manhole Cover and Frame Manufacturers in Chennai' },
    { slug: 'well-ring-manufacturers-in-chennai', name: 'Well Ring', img: 'assets/images/products/img4.webp', alt: 'Well Ring Manufacturers in Chennai' },
    { slug: 'kerb-stone-manufacturers-in-chennai', name: 'Kerb Stone', img: 'assets/images/products/img5.webp', alt: 'Kerb Stone Manufacturers in Chennai' },
    { slug: 'precast-compound-wall-manufacturers-in-chennai', name: 'Precast Compound', img: 'assets/images/products/img.webp', alt: 'Precast Compound Wall Manufacturers in Chennai' },
    { slug: 'precast-concrete-slab-manufacturers-in-chennai', name: 'Precast Slabs', img: 'assets/images/products/img1.webp', alt: 'Precast Concrete Slab Manufacturers in Chennai' },
    { slug: 'garden-bench-manufacturers-in-chennai', name: 'Garden Bench', img: 'assets/images/products/img2.webp', alt: 'Garden Bench Manufacturers in Chennai' },
  ];

  const infraProducts = [
    { slug: 'rcc-fencing-pole-manufacturers-in-chennai', name: 'RCC Fencing Pole', img: 'assets/images/products/img14.webp', alt: 'RCC Fencing Pole Manufacturers in Chennai' },
    { slug: 'saucer-drain-manufacturers-in-chennai', name: 'Saucer Drain', img: 'assets/images/products/saucer-drain.webp', alt: 'Saucer Drain Manufacturers in Chennai' },
    { slug: 'garden-bench-manufacturers-in-chennai', name: 'Garden Bench', img: 'assets/images/products/garden-bench.webp', alt: 'Garden Bench Manufacturers in Chennai' },
    { slug: 'precast-chamber-manufacturers-in-chennai', name: 'Precast Chamber', img: 'assets/images/products/img24.webp', alt: 'Precast Chamber Manufacturers in Chennai' },
    { slug: 'bollard-manufacturers-in-chennai', name: 'Bollards', img: 'assets/images/products/bollards.webp', alt: 'Bollard Manufacturers in Chennai' },
  ];

  const processSteps = [
    { num: '01', title: 'Consultation & Requirement Analysis', desc: 'We begin by understanding your project needs in detail to offer the most suitable and effective solution.', img: 'assets/images/process/img8.png', alt: 'Footrest - Manhole Step Manufacturers in Chennai' },
    { num: '02', title: 'Design & Customization', desc: 'Our team creates tailored designs and product variations that match your exact specifications and site requirements.', img: 'assets/images/process/img9.webp', alt: 'Bollard Manufacturers in Chennai' },
    { num: '03', title: 'Manufacturing & Quality Assurance', desc: 'Every product is crafted with precision and thoroughly inspected to ensure superior performance and long-lasting durability.', img: 'assets/images/process/img10.webp', alt: 'Outdoor Bench Manufacturers in Chennai' },
    { num: '04', title: 'Delivery & Support', desc: 'We provide timely delivery and dedicated support to ensure your project moves forward smoothly without delays.', img: 'assets/images/process/img11.webp', alt: 'Concrete Fence Manufacturers in Chennai' },
  ];

  const testimonials = [
    { name: 'Ms Manjula', img: 'assets/images/testimonials/img20.webp', text: '“We are extremely satisfied with the quality and finishing of the products. The team understood our project requirements perfectly and delivered exactly what we needed. Their service, commitment, and timely delivery truly set them apart.”' },
    { name: 'Mr Rahul', img: 'assets/images/testimonials/testimonial-img2.png', text: '“From consultation to installation, everything was handled with professionalism. The durability and strength of their products exceeded our expectations. We will definitely continue working with them for future developments.”' },
    { name: 'Mr Varma', img: 'assets/images/testimonials/testimonial-img2.png', text: '“The craftsmanship and precision in their manufacturing are impressive. Our project benefited greatly from their reliable products and responsive support team. Highly recommended for anyone looking for long-lasting construction solutions.”' },
    { name: 'Mr Suresh', img: 'assets/images/testimonials/testimonial-img2.png', text: '“We chose them for their expertise and were not disappointed. The products are sturdy, well-designed, and delivered exactly as promised. Their dedication to quality and customer satisfaction is clearly visible in every step.”' },
  ];

  const head = renderHead({
    title: 'Kerb Stone Manufacturers in Chennai, Precast Compound Wall Manufacturers in Chennai | SHRI PRECAST INDUSTRIES',
    description: 'SHRI PRECAST INDUSTRIES — Precast concrete manufacturer in Chennai supplying kerb stones, precast compound walls, slabs, manhole covers, well rings, saucer drains, and concrete benches.',
    keywords: 'Kerb Stone Manufacturers in Chennai, Precast Compound Wall Manufacturers in Chennai, Precast Slabs Chennai, Manhole Covers and Frame, Well Ring, Saucer Drain, Garden Bench, Bollards, RCC Fencing Pole, Shri Precast Industries',
    canonicalUrl: 'https://www.shriprecast.com/',
    basePath: '',
    ogImage: 'https://www.shriprecast.com/assets/images/hero/img21.webp',
  });

  const marqueeItems = clients
    .map(
      (c) => `<div class="marquee-item"><img src="${c.src}" alt="${esc(c.alt)}" loading="lazy" ${dimAttrs(c.src, 150, 75)} /></div>`
    )
    .join('');

  return `${head}
<body data-base-path="">
  ${renderHeader('home', '')}

  <main id="main-content">
    <!-- Hero Section -->
    <section class="hero-section" id="hero-slider" aria-label="Featured Precast Solutions">
      <div class="hero-slides">
        <article class="hero-slide is-active" aria-hidden="false">
          <div class="hero-slide-bg">
            <img src="assets/images/hero/2.webp" alt="Precast concrete garden and park benches manufactured by SHRI PRECAST INDUSTRIES" fetchpriority="high" ${dimAttrs('assets/images/hero/2.webp', 1600, 900)} />
          </div>
          <div class="hero-diagonal-overlay" aria-hidden="true"></div>
          <div class="container hero-grid">
            <div class="hero-content">
              <h1 class="hero-title">Reliable Precast Concrete Solutions</h1>
              <p class="hero-subtitle">From RCC pipes to compound walls and paver blocks, we manufacture products that meet modern construction standards.</p>
              <div class="hero-actions">
                <a class="btn-pill btn-pill--lime" href="contact.html">
                  <span class="btn-pill-icon">${ICONS.arrowRight}</span>
                  <span>Schedule A Visit</span>
                </a>
                <a class="btn-pill btn-pill--whatsapp" href="${esc(waQuickUrl('Hello Shri Precast Industries, I would like to schedule a factory visit.'))}" target="_blank" rel="noopener noreferrer">
                  <span class="btn-pill-icon">${ICONS.whatsapp}</span>
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
            <div class="hero-preview-wrap">
              <button type="button" class="hero-preview-thumb" aria-label="Switch to next hero slide">
                <img src="assets/images/hero/1.webp" alt="Next slide preview: precast concrete products" ${dimAttrs('assets/images/hero/1.webp', 400, 400)} />
              </button>
            </div>
          </div>
        </article>

        <article class="hero-slide" aria-hidden="true">
          <div class="hero-slide-bg">
            <img src="assets/images/hero/1.webp" alt="Building strong foundations with precast concrete products in Chennai" fetchpriority="low" loading="lazy" ${dimAttrs('assets/images/hero/1.webp', 1600, 900)} />
          </div>
          <div class="hero-diagonal-overlay" aria-hidden="true"></div>
          <div class="container hero-grid">
            <div class="hero-content">
              <h2 class="hero-title">Building Strong Foundations for Tomorrow</h2>
              <p class="hero-subtitle">High-quality precast concrete products designed for durability, strength, and long-lasting infrastructure solutions.</p>
              <div class="hero-actions">
                <a class="btn-pill btn-pill--lime" href="contact.html">
                  <span class="btn-pill-icon">${ICONS.arrowRight}</span>
                  <span>Contact Now</span>
                </a>
              </div>
            </div>
            <div class="hero-preview-wrap">
              <button type="button" class="hero-preview-thumb" aria-label="Switch to previous hero slide">
                <img src="assets/images/hero/2.webp" alt="Previous slide preview: outdoor concrete benches" loading="lazy" ${dimAttrs('assets/images/hero/2.webp', 400, 400)} />
              </button>
            </div>
          </div>
        </article>
      </div>

      <div class="hero-controls">
        <button type="button" class="hero-ctrl-btn" id="hero-prev" aria-label="Previous hero slide">${ICONS.arrowUp}</button>
        <button type="button" class="hero-ctrl-btn" id="hero-pause" aria-label="Pause slideshow"></button>
        <button type="button" class="hero-ctrl-btn" id="hero-next" aria-label="Next hero slide">${ICONS.chevronDown}</button>
      </div>

      <div class="hero-dots" aria-label="Slide indicators">
        <button type="button" class="hero-dot is-active" aria-label="Slide 1"></button>
        <button type="button" class="hero-dot" aria-label="Slide 2"></button>
      </div>
    </section>

    <!-- Products Carousel Section -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="section-badge">PRODUCTS</span>
            <h2 class="section-title reveal-heading">High-Quality Precast Solutions</h2>
          </div>
          <div class="carousel-controls">
            <button type="button" class="circle-arrow-btn" id="carousel-prev" aria-label="Previous products">${ICONS.arrowLeft}</button>
            <button type="button" class="circle-arrow-btn" id="carousel-next" aria-label="Next products">${ICONS.arrowRight}</button>
          </div>
        </div>

        <div class="products-carousel-track" id="products-carousel-track">
          ${carouselProducts
            .map(
              (p) => `
          <article class="carousel-card reveal">
            <div class="carousel-card-img">
              <img src="${p.img}" alt="${esc(p.alt)}" loading="lazy" ${dimAttrs(p.img, 600, 750)} />
            </div>
            <div class="carousel-card-overlay">
              <div class="carousel-card-bottom">
                <h3 class="carousel-card-title"><a href="products/${p.slug}.html">${esc(p.name)}</a></h3>
                <div class="carousel-card-actions">
                  <a class="carousel-card-view" href="products/${p.slug}.html">View</a>
                </div>
              </div>
            </div>
          </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section class="section-pad">
      <div class="container about-grid">
        <div class="about-collage reveal">
          ${ICONS.burstSvg}
          <div class="about-img-main">
            <img src="assets/images/about/img6.webp" alt="Kerb Stone Manufacturers in Chennai" loading="lazy" ${dimAttrs('assets/images/about/img6.webp', 700, 770)} />
          </div>
          <div class="about-img-overlap">
            <img src="assets/images/products/concrete-fence.webp" alt="Concrete Fence Manufacturers in Chennai" loading="lazy" ${dimAttrs('assets/images/products/concrete-fence.webp', 500, 500)} />
          </div>
        </div>

        <div class="about-content reveal">
          <span class="section-badge">ABOUT SHRI PRECAST INDUSTRIES</span>
          <h2 class="section-title section-title--serif reveal-heading">Committed to Excellence in Precast Engineering</h2>
          <p style="margin-top:1.25rem;">Welcome to our SHRI PRECAST INDUSTRIES, the well-known <strong>Kerb Stone Manufacturers in Chennai</strong>. We are a reliable source of high-quality construction and precast solutions where strength, reliability, and craftsmanship unite to assist all the projects that you can conceive. We also pride ourselves on producing various types of durable and efficient products that are meant to be used in residential, commercial, and infrastructure developments. Our products and services are of the utmost performance, safety and durability, as we have years of experience in the industry, use the latest methods of production and have a team of professionals, all of whom are highly qualified and experienced.</p>
          <p>We are interested in providing solutions that are of superior value, be it precast elements, structural components, products, outdoor infrastructure, or tailor-made constructions, as per your project requirements. Be it the sourcing of high-quality materials up to the quality assurance check, a customer-first approach enables us to maintain quality checks, timely delivery, high reliability, and smooth services throughout the process. Being a brand that believes in innovation and long-term durability, we desire to become your reliable source of constructing a strong, beautiful, and generational environment.</p>
          <a class="btn-pill" href="products.html">
            <span class="btn-pill-icon">${ICONS.arrowRight}</span>
            <span>View Our Products</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Working Process Section -->
    <section class="section-pad process-section">
      <div class="container">
        <div class="section-header-center">
          <span class="section-badge">WORKING PROCESS</span>
          <h2 class="section-title reveal-heading">How We Deliver Excellence in Every Project</h2>
        </div>

        <div class="process-grid">
          ${processSteps
            .map(
              (s, i) => `
          <article class="process-card reveal" style="--i: ${i};">
            <div class="process-card-img">
              <img src="${s.img}" alt="${esc(s.alt)}" loading="lazy" ${dimAttrs(s.img, 400, 300)} />
            </div>
            <h3 class="process-card-title">${esc(s.title)}</h3>
            <p class="process-card-desc">${esc(s.desc)}</p>
            <span class="process-step-badge">${s.num}</span>
          </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Our Infrastructure Section -->
    <section class="section-pad infra-section" style="padding-bottom: clamp(5.5rem, 8vw, 7.5rem);">
      ${ICONS.waveSvg}
      ${ICONS.starSvg}
      <div class="container infra-split">
        <div class="infra-images reveal">
          <div class="infra-img-box">
            <img src="assets/images/infrastructure/img7.webp" alt="Concrete Slab Manufacturers in Chennai" loading="lazy" ${dimAttrs('assets/images/infrastructure/img7.webp', 500, 660)} />
          </div>
          <div class="infra-img-box infra-img-box--staggered">
            <img src="assets/images/products/kerb-stone.webp" alt="RCC Door Frame Manufacturers in Chennai" loading="lazy" ${dimAttrs('assets/images/products/kerb-stone.webp', 500, 660)} />
          </div>
        </div>

        <div class="infra-copy reveal">
          <span class="section-badge section-badge--dark">OUR INFRASTRUCTURE</span>
          <h2 class="section-title section-title--white reveal-heading">Advanced Facilities That Power Our Production</h2>
          <p>Our advanced manufacturing infrastructure, equipped with modern machinery and precision technology, ensures every product is crafted with unmatched accuracy, strength, and consistency.</p>
          <a class="btn-pill btn-pill--lime" href="contact.html">
            <span class="btn-pill-icon">${ICONS.arrowRight}</span>
            <span>Schedule A Visit</span>
          </a>
        </div>
      </div>
    </section>

    <div class="infra-showcase-wrap">
      <div class="container">
        <div class="infra-cards-grid">
          ${infraProducts
            .map(
              (p) => `
          <article class="infra-card reveal">
            <div class="infra-card-img">
              <img src="${p.img}" alt="${esc(p.alt)}" loading="lazy" ${dimAttrs(p.img, 450, 340)} />
            </div>
            <div class="infra-card-body">
              <h3 class="infra-card-title">${esc(p.name)}</h3>
              <div class="infra-card-footer">
                <a class="view-link" href="products/${p.slug}.html">View ${ICONS.arrowRight}</a>
                <a class="wa-mini-btn" href="${esc(waProductUrl(p.name))}" target="_blank" rel="noopener noreferrer" aria-label="Get Quote on WhatsApp for ${esc(p.name)}">${ICONS.whatsapp} Quote</a>
              </div>
            </div>
          </article>`
            )
            .join('')}
        </div>
      </div>
    </div>

    <!-- Testimonials Section -->
    <section class="section-pad">
      <div class="container">
        <div class="testimonial-grid">
          <div class="testimonial-photo reveal">
            <img src="assets/images/about/img6.webp" alt="Kerb Stone and Precast Compound Wall Manufacturers in Chennai" loading="lazy" ${dimAttrs('assets/images/about/img6.webp', 650, 740)} />
          </div>

          <div class="reveal">
            <span class="section-badge">TESTIMONIAL</span>
            <h2 class="section-title reveal-heading" style="margin-bottom: 1.75rem;">What Our Client Says</h2>

            <div class="testimonial-card" id="testimonial-slider">
              ${ICONS.quote}
              ${testimonials
                .map(
                  (t, i) => `
              <div class="testimonial-slide ${i === 0 ? 'is-active' : ''}">
                <p class="testimonial-text">${esc(t.text)}</p>
                <div class="testimonial-author">
                  <div class="testimonial-avatar">
                    <img src="${t.img}" alt="${esc(t.name)}" loading="lazy" ${dimAttrs(t.img, 120, 120)} />
                  </div>
                  <div>
                    <div class="testimonial-author-name">${esc(t.name)}</div>
                    <div class="testimonial-author-role">Verified Client — Chennai</div>
                  </div>
                </div>
              </div>`
                )
                .join('')}

              <div class="testimonial-controls">
                <div class="testimonial-dots">
                  ${testimonials.map((_, i) => `<button type="button" class="testimonial-dot ${i === 0 ? 'is-active' : ''}" aria-label="Testimonial ${i + 1}"></button>`).join('')}
                </div>
                <div class="carousel-controls">
                  <button type="button" class="circle-arrow-btn" id="testimonial-prev" aria-label="Previous testimonial">${ICONS.arrowLeft}</button>
                  <button type="button" class="circle-arrow-btn" id="testimonial-next" aria-label="Next testimonial">${ICONS.arrowRight}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Esteemed Customers Marquee -->
    <section class="clients-section">
      <div class="container">
        <div class="clients-header">
          <h2 class="section-title reveal-heading" style="font-size: clamp(1.35rem, 2.2vw, 1.85rem);">OUR ESTEEMED CUSTOMERS</h2>
          <button type="button" class="marquee-toggle-btn" id="marquee-toggle">Pause logos</button>
        </div>
      </div>

      <div class="marquee-viewport">
        <div class="marquee-track" id="clients-marquee-track">
          <div class="marquee-group">${marqueeItems}</div>
          <div class="marquee-group" aria-hidden="true">${marqueeItems}</div>
        </div>
      </div>
    </section>
  </main>

  ${renderFooterAndWidgets('')}`;
}

function renderBanner(title, subtitle, crumbs, basePath) {
  return `
  <section class="page-banner">
    <div class="container">
      <nav class="breadcrumb-nav" aria-label="Breadcrumb">
        <a href="${basePath}index.html">Home</a>
        ${crumbs.map((c) => `<span aria-hidden="true">/</span> ${c.href ? `<a href="${c.href}">${esc(c.label)}</a>` : `<span>${esc(c.label)}</span>`}`).join(' ')}
      </nav>
      <h1>${esc(title)}</h1>
      ${subtitle ? `<p class="page-banner-sub">${esc(subtitle)}</p>` : ''}
    </div>
  </section>`;
}

// ---------- 2. Build about.html ----------
function buildAboutPage() {
  const head = renderHead({
    title: 'About Us | Kerb Stone & Precast Concrete Manufacturers in Chennai — SHRI PRECAST INDUSTRIES',
    description: 'Learn about SHRI PRECAST INDUSTRIES, established in 1995 in Chennai, manufacturing high-strength kerb stones, precast compound walls, slabs, well rings, and outdoor concrete benches.',
    keywords: 'About Shri Precast Industries, Precast Concrete Manufacturers Chennai, Kerb Stone Manufacturers Chennai',
    canonicalUrl: 'https://www.shriprecast.com/about',
    basePath: '',
    ogImage: 'https://www.shriprecast.com/assets/images/about/img22.webp',
  });

  const aboutText = aboutParagraphs.length
    ? aboutParagraphs.map((p) => `<p style="margin-top:1rem;">${esc(p)}</p>`).join('')
    : '<p>SHRI PRECAST INDUSTRIES began commercial operations in 1995 as a dedicated precast concrete manufacturer in Chennai.</p>';

  return `${head}
<body data-base-path="">
  ${renderHeader('about', '')}
  <main id="main-content">
    ${renderBanner('About SHRI PRECAST INDUSTRIES', 'Leading Kerb Stone & Precast Concrete Manufacturers in Chennai since 1995.', [{ label: 'About Us' }], '')}

    <section class="section-pad">
      <div class="container about-grid">
        <div class="about-collage reveal">
          ${ICONS.burstSvg}
          <div class="about-img-main">
            <img src="assets/images/about/img22.webp" alt="SHRI PRECAST INDUSTRIES Precast Facility in Chennai" ${dimAttrs('assets/images/about/img22.webp', 800, 600)} />
          </div>
          <div class="about-img-overlap">
            <img src="assets/images/about/img23.webp" alt="Precast Concrete Production Quality Control" loading="lazy" ${dimAttrs('assets/images/about/img23.webp', 600, 600)} />
          </div>
        </div>

        <div class="about-content reveal">
          <span class="section-badge">SINCE 1995</span>
          <h2 class="section-title section-title--serif">Committed to Excellence in Precast Engineering</h2>
          ${aboutText}
          <div class="product-highlights">
            <div class="product-highlight-item">${ICONS.check} <span>25+ Precast Product Lines</span></div>
            <div class="product-highlight-item">${ICONS.check} <span>High-Frequency Vibration Casting</span></div>
            <div class="product-highlight-item">${ICONS.check} <span>Strict Load &amp; Curing Checks</span></div>
            <div class="product-highlight-item">${ICONS.check} <span>Timely Delivery Across Tamil Nadu</span></div>
          </div>
          <div class="hero-actions">
            <a class="btn-pill" href="products.html">
              <span class="btn-pill-icon">${ICONS.arrowRight}</span>
              <span>Explore All 25 Products</span>
            </a>
            <a class="btn-pill btn-pill--whatsapp" href="${esc(brand.whatsappDefault)}" target="_blank" rel="noopener noreferrer">
              <span class="btn-pill-icon">${ICONS.whatsapp}</span>
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${renderFooterAndWidgets('')}`;
}

// ---------- 3. Build products.html ----------
function buildProductsIndexPage() {
  const categories = ['All', ...new Set(products.map((p) => p.category))];
  const head = renderHead({
    title: 'All 25 Precast Concrete Products | SHRI PRECAST INDUSTRIES Chennai',
    description: 'Browse all 25 precast concrete product categories from SHRI PRECAST INDUSTRIES in Chennai: kerb stones, compound walls, manhole covers, slabs, well rings, saucer drains, and benches.',
    keywords: 'Precast Concrete Products Chennai, Kerb Stone, Precast Compound Wall, Manhole Cover, Well Ring, Garden Bench',
    canonicalUrl: 'https://www.shriprecast.com/products',
    basePath: '',
    ogImage: 'https://www.shriprecast.com/assets/images/products/kerb-stone.webp',
  });

  return `${head}
<body data-base-path="">
  ${renderHeader('products', '')}
  <main id="main-content">
    ${renderBanner('All Precast Concrete Products', '25 precision-engineered product categories built for residential, commercial, and infrastructure projects.', [{ label: 'Products' }], '')}

    <section class="section-pad">
      <div class="container">
        <div class="filter-bar" id="catalog-filter-bar" role="group" aria-label="Filter products by category">
          ${categories
            .map(
              (c, i) =>
                `<button type="button" class="filter-pill ${i === 0 ? 'is-active' : ''}" data-filter="${c === 'All' ? 'all' : esc(c)}">${esc(c)}</button>`
            )
            .join('')}
        </div>

        <div class="catalog-grid">
          ${products
            .map(
              (p) => `
          <article class="catalog-card reveal" data-category="${esc(p.category)}">
            <a class="catalog-card-img" href="products/${p.slug}.html">
              <img src="${p.image}" alt="${esc(p.alt)}" loading="lazy" ${dimAttrs(p.image, 600, 450)} />
            </a>
            <div class="catalog-card-body">
              <span class="catalog-card-cat">${esc(p.category)}</span>
              <h2 class="catalog-card-title"><a href="products/${p.slug}.html">${esc(p.name)}</a></h2>
              <p class="catalog-card-desc">${esc(p.paragraphs[0].slice(0, 118))}...</p>
              <div class="catalog-card-actions">
                <a class="view-link" href="products/${p.slug}.html">View Details ${ICONS.arrowRight}</a>
                <a class="wa-mini-btn" href="${esc(waProductUrl(p.name))}" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp} Quote</a>
              </div>
            </div>
          </article>`
            )
            .join('')}
        </div>
      </div>
    </section>
  </main>
  ${renderFooterAndWidgets('')}`;
}

// ---------- 4. Build 25 Product Detail Pages (products/<slug>.html) ----------
function buildProductDetailPage(product) {
  const related = products.filter((p) => p.slug !== product.slug && p.category === product.category).slice(0, 4);
  if (related.length < 4) {
    for (const p of products) {
      if (p.slug !== product.slug && !related.some((r) => r.slug === p.slug)) {
        related.push(p);
        if (related.length === 4) break;
      }
    }
  }

  const productSchema = `
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "${esc(product.name)}",
    "image": "https://www.shriprecast.com/${product.image}",
    "description": "${esc(product.metaDescription)}",
    "brand": { "@type": "Brand", "name": "SHRI PRECAST INDUSTRIES" },
    "category": "${esc(product.category)}"
  }
  </script>`;

  const head = renderHead({
    title: product.titleTag,
    description: product.metaDescription,
    keywords: `${product.h1}, ${product.name}, Shri Precast Industries Chennai`,
    canonicalUrl: `https://www.shriprecast.com/products/${product.slug}`,
    basePath: '../',
    ogImage: `https://www.shriprecast.com/${product.image}`,
    extraJsonLd: productSchema,
  });

  return `${head}
<body data-base-path="../">
  ${renderHeader('products', '../')}
  <main id="main-content">
    ${renderBanner(
      product.h1,
      `${product.category} — Manufactured in Guruvoyal, Chennai with strict quality assurance.`,
      [{ label: 'Products', href: '../products.html' }, { label: product.name }],
      '../'
    )}

    <section class="section-pad">
      <div class="container product-detail-grid">
        <div class="product-detail-img">
          <img src="../${product.image}" alt="${esc(product.alt)}" fetchpriority="high" ${dimAttrs(product.image, 700, 560)} />
        </div>

        <div class="product-detail-copy">
          <span class="section-badge">${esc(product.category)}</span>
          <h2>${esc(product.h2)}</h2>
          ${product.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}

          <div class="product-highlights">
            ${product.highlights
              .map(
                (h) => `<div class="product-highlight-item">${ICONS.check} <span>${esc(h)}</span></div>`
              )
              .join('')}
          </div>

          <div class="product-cta-row">
            <a class="btn-pill btn-pill--whatsapp" href="${esc(waProductUrl(product.name))}" target="_blank" rel="noopener noreferrer">
              <span class="btn-pill-icon">${ICONS.whatsapp}</span>
              <span>Get Quote on WhatsApp</span>
            </a>
            <a class="btn-pill" href="../contact.html">
              <span class="btn-pill-icon">${ICONS.arrowRight}</span>
              <span>Request Technical Spec</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="section-pad process-section">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="section-badge">RELATED PRODUCTS</span>
            <h2 class="section-title">Explore More Precast Solutions</h2>
          </div>
          <a class="btn-pill" href="../products.html">
            <span class="btn-pill-icon">${ICONS.arrowRight}</span>
            <span>All 25 Products</span>
          </a>
        </div>

        <div class="catalog-grid">
          ${related
            .map(
              (r) => `
          <article class="catalog-card">
            <a class="catalog-card-img" href="${r.slug}.html">
              <img src="../${r.image}" alt="${esc(r.alt)}" loading="lazy" ${dimAttrs(r.image, 500, 380)} />
            </a>
            <div class="catalog-card-body">
              <span class="catalog-card-cat">${esc(r.category)}</span>
              <h3 class="catalog-card-title"><a href="${r.slug}.html">${esc(r.name)}</a></h3>
              <div class="catalog-card-actions">
                <a class="view-link" href="${r.slug}.html">View ${ICONS.arrowRight}</a>
                <a class="wa-mini-btn" href="${esc(waProductUrl(r.name))}" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp} Quote</a>
              </div>
            </div>
          </article>`
            )
            .join('')}
        </div>
      </div>
    </section>
  </main>
  ${renderFooterAndWidgets('../')}`;
}

// ---------- 5. Build gallery.html ----------
function buildGalleryPage() {
  const categories = ['All', ...new Set(gallery.map((g) => g.category))];
  const head = renderHead({
    title: 'Project & Product Gallery | SHRI PRECAST INDUSTRIES Chennai',
    description: 'View photos of precast kerb stones, compound walls, manhole covers, drainage slabs, chambers, and garden benches from SHRI PRECAST INDUSTRIES in Chennai.',
    keywords: 'Shri Precast Industries Gallery, Kerb Stone Photos Chennai, Precast Compound Wall Gallery',
    canonicalUrl: 'https://www.shriprecast.com/gallery',
    basePath: '',
    ogImage: 'https://www.shriprecast.com/assets/images/gallery/gallery.jpg',
  });

  return `${head}
<body data-base-path="">
  ${renderHeader('gallery', '')}
  <main id="main-content">
    ${renderBanner('Project & Product Gallery', 'Inspect our factory-cast precast concrete units, stockyard inventory, and completed site installations.', [{ label: 'Gallery' }], '')}

    <section class="section-pad">
      <div class="container">
        <div class="filter-bar" id="gallery-filter-bar" role="group" aria-label="Filter gallery images">
          ${categories
            .map(
              (c, i) =>
                `<button type="button" class="filter-pill ${i === 0 ? 'is-active' : ''}" data-filter="${c === 'All' ? 'all' : esc(c)}">${esc(c)}</button>`
            )
            .join('')}
        </div>

        <div class="gallery-grid">
          ${gallery
            .map(
              (g) => `
          <button type="button" class="gallery-item reveal" data-category="${esc(g.category)}" data-caption="${esc(g.caption)}" aria-label="Inspect ${esc(g.caption)}">
            <img src="${g.src}" alt="${esc(g.alt)}" loading="lazy" ${dimAttrs(g.src, 600, 450)} />
            <span class="gallery-caption">${esc(g.caption)}</span>
          </button>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <dialog id="lightbox-dialog" class="site-dialog lightbox-dialog" closedby="any" aria-labelledby="lightbox-title">
      <div class="dialog-head">
        <h1 id="lightbox-title">Gallery Preview</h1>
        <form method="dialog">
          <button class="dialog-close-btn" value="close" aria-label="Close gallery preview">${ICONS.close}</button>
        </form>
      </div>
      <div class="lightbox-stage">
        <button type="button" class="lightbox-nav lightbox-nav--prev" id="lightbox-prev" aria-label="Previous image">${ICONS.arrowLeft}</button>
        <img id="lightbox-img" src="assets/images/gallery/gallery.jpg" alt="Gallery preview" />
        <button type="button" class="lightbox-nav lightbox-nav--next" id="lightbox-next" aria-label="Next image">${ICONS.arrowRight}</button>
      </div>
    </dialog>
  </main>
  ${renderFooterAndWidgets('')}`;
}

// ---------- 6. Build contact.html ----------
function buildContactPage() {
  const head = renderHead({
    title: 'Contact Us | SHRI PRECAST INDUSTRIES — Precast Concrete Manufacturers in Chennai',
    description: 'Contact SHRI PRECAST INDUSTRIES in Guruvoyal, Alamathi, Chennai. Call +91 72999 30079, email shriprecast@gmail.com, or send an instant WhatsApp enquiry.',
    keywords: 'Contact Shri Precast Industries, Guruvoyal Precast Factory Chennai, Kerb Stone Supplier Phone Number',
    canonicalUrl: 'https://www.shriprecast.com/contact',
    basePath: '',
    ogImage: 'https://www.shriprecast.com/assets/images/hero/2.webp',
  });

  return `${head}
<body data-base-path="">
  ${renderHeader('contact', '')}
  <main id="main-content">
    ${renderBanner('Contact Us', 'Reach out for product pricing, bulk orders, custom moulds, or to schedule a plant visit in Guruvoyal, Chennai.', [{ label: 'Contact Us' }], '')}

    <section class="section-pad">
      <div class="container contact-grid">
        <div class="contact-form-card">
          <span class="section-badge">GET IN TOUCH</span>
          <h2 class="section-title section-title--serif">Send us a Message</h2>
          <form id="contact-inquiry-form" novalidate>
            <div class="form-grid">
              <div class="form-group">
                <label for="c-name">Name*</label>
                <input id="c-name" name="name" type="text" class="form-control" autocomplete="name" required placeholder="Your full name" />
                <span class="form-error" id="err-name" aria-live="polite"></span>
              </div>
              <div class="form-group">
                <label for="c-email">Email*</label>
                <input id="c-email" name="email" type="email" class="form-control" autocomplete="email" required placeholder="you@example.com" />
                <span class="form-error" id="err-email" aria-live="polite"></span>
              </div>
              <div class="form-group">
                <label for="c-phone">Phone*</label>
                <input id="c-phone" name="phone" type="tel" class="form-control" autocomplete="tel" required placeholder="+91 98XXX XXXXX" />
                <span class="form-error" id="err-phone" aria-live="polite"></span>
              </div>
              <div class="form-group">
                <label for="c-subject">Subject*</label>
                <input id="c-subject" name="subject" type="text" class="form-control" required placeholder="e.g. Kerb Stone &amp; Compound Wall Quote" />
                <span class="form-error" id="err-subject" aria-live="polite"></span>
              </div>
              <div class="form-group form-group--full">
                <label for="c-message">Your Message</label>
                <textarea id="c-message" name="message" rows="4" class="form-control" placeholder="Share required dimensions, quantity, and delivery site location..."></textarea>
              </div>
              <div class="form-group form-group--full" style="flex-direction:row;flex-wrap:wrap;gap:0.85rem;">
                <button type="submit" class="btn-pill btn-pill--forest">
                  <span class="btn-pill-icon">${ICONS.arrowRight}</span>
                  <span>Send Message</span>
                </button>
                <button type="button" id="contact-whatsapp-submit" class="btn-pill btn-pill--whatsapp">
                  <span class="btn-pill-icon">${ICONS.whatsapp}</span>
                  <span>Send via WhatsApp</span>
                </button>
              </div>
            </div>
            <div id="contact-form-status" class="form-status" role="status" aria-live="polite"></div>
          </form>
        </div>

        <div class="contact-info-stack">
          <div class="contact-info-card">
            <div class="contact-info-icon">${ICONS.phone}</div>
            <div>
              <h3>Call Us</h3>
              <p><a href="${esc(brand.phoneHref)}"><strong>${esc(brand.phoneDisplay)}</strong></a></p>
              <p>Mon – Sat: 9:00 AM – 5:00 PM</p>
            </div>
          </div>

          <div class="contact-info-card">
            <div class="contact-info-icon">${ICONS.mail}</div>
            <div>
              <h3>Email Us</h3>
              <p><a href="mailto:${esc(brand.email)}"><strong>${esc(brand.email)}</strong></a></p>
            </div>
          </div>

          <div class="contact-info-card">
            <div class="contact-info-icon">${ICONS.mapPin}</div>
            <div>
              <h3>Factory &amp; Office Address</h3>
              <p>${esc(brand.address)}</p>
              <p style="margin-top:0.5rem;"><a class="view-link" href="${esc(brand.googleMaps)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ${ICONS.arrowRight}</a></p>
            </div>
          </div>

          <div class="map-frame">
            <iframe
              title="SHRI PRECAST INDUSTRIES Google Map"
              src="${esc(brand.googleMapsEmbed)}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen></iframe>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${renderFooterAndWidgets('')}`;
}

// ---------- 7. Build privacy-policy.html & terms-and-conditions.html ----------
function buildLegalPage({ slug, title, heading, sections }) {
  const head = renderHead({
    title: `${title} | SHRI PRECAST INDUSTRIES`,
    description: `${title} for SHRI PRECAST INDUSTRIES (shriprecast.com), precast concrete manufacturer in Chennai.`,
    keywords: `${title}, Shri Precast Industries`,
    canonicalUrl: `https://www.shriprecast.com/${slug}`,
    basePath: '',
    ogImage: 'https://www.shriprecast.com/assets/images/logo/logo.png',
  });

  return `${head}
<body data-base-path="">
  ${renderHeader('home', '')}
  <main id="main-content">
    ${renderBanner(heading, 'SHRI PRECAST INDUSTRIES — Chennai, Tamil Nadu.', [{ label: title }], '')}
    <section class="section-pad">
      <div class="container legal-prose">
        ${sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('')}
      </div>
    </section>
  </main>
  ${renderFooterAndWidgets('')}`;
}

// Write all 32 files
const productsOutDir = path.join(ROOT, 'products');
fs.mkdirSync(productsOutDir, { recursive: true });

const filesWritten = [];
const writePage = (relPath, html) => {
  const full = path.join(ROOT, relPath);
  fs.writeFileSync(full, html, 'utf8');
  filesWritten.push(relPath);
};

writePage('index.html', buildHomePage());
writePage('about.html', buildAboutPage());
writePage('products.html', buildProductsIndexPage());
writePage('gallery.html', buildGalleryPage());
writePage('contact.html', buildContactPage());

writePage(
  'privacy-policy.html',
  buildLegalPage({
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    heading: 'Privacy Policy',
    sections: [
      {
        h: '1. Information We Collect',
        p: 'When you contact SHRI PRECAST INDUSTRIES via our website inquiry form, email (shriprecast@gmail.com), phone (+91 72999 30079), or WhatsApp, we collect only the contact details and project specifications you voluntarily share so we can prepare quotations and coordinate delivery.',
      },
      {
        h: '2. How We Use Your Information',
        p: 'Your contact information is used solely to respond to product enquiries, provide technical specifications, schedule factory visits at our Guruvoyal, Chennai facility, and fulfill orders. We do not sell or rent customer information to third parties.',
      },
      {
        h: '3. Third-Party Links',
        p: 'Our website integrates links to WhatsApp, Google Maps, Facebook, and Instagram. Interactions on those external platforms are governed by their respective privacy policies.',
      },
      {
        h: '4. Contact for Privacy Questions',
        p: `For any privacy-related requests, please reach us at ${brand.email} or ${brand.phoneDisplay}.`,
      },
    ],
  })
);

writePage(
  'terms-and-conditions.html',
  buildLegalPage({
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    heading: 'Terms & Conditions',
    sections: [
      {
        h: '1. Scope of Products & Quotations',
        p: 'All precast concrete products supplied by SHRI PRECAST INDUSTRIES—including kerb stones, precast compound walls, slabs, manhole covers, well rings, saucer drains, and benches—are manufactured to agreed order dimensions and load specifications.',
      },
      {
        h: '2. Orders, Custom Moulds & Delivery',
        p: 'Production lead times, transport charges, and unloading responsibilities are confirmed in writing on the sales quotation prior to dispatch from our Guruvoyal, Chennai manufacturing unit.',
      },
      {
        h: '3. Site Readiness & Inspection',
        p: 'Clients are requested to verify quantities and visual condition upon delivery at site and ensure safe unloading access for transport vehicles.',
      },
      {
        h: '4. Jurisdiction',
        p: 'All commercial transactions with SHRI PRECAST INDUSTRIES are governed by the laws of India with jurisdiction in Chennai, Tamil Nadu.',
      },
    ],
  })
);

for (const product of products) {
  writePage(`products/${product.slug}.html`, buildProductDetailPage(product));
}

// Generate sitemap.xml and robots.txt for https://www.shriprecast.com/
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries = [
  { loc: 'https://www.shriprecast.com/', priority: '1.0' },
  { loc: 'https://www.shriprecast.com/about', priority: '0.8' },
  { loc: 'https://www.shriprecast.com/products', priority: '0.9' },
  { loc: 'https://www.shriprecast.com/gallery', priority: '0.8' },
  { loc: 'https://www.shriprecast.com/contact', priority: '0.9' },
  { loc: 'https://www.shriprecast.com/privacy-policy', priority: '0.3' },
  { loc: 'https://www.shriprecast.com/terms-and-conditions', priority: '0.3' },
  ...products.map((p) => ({
    loc: `https://www.shriprecast.com/products/${p.slug}`,
    priority: '0.8',
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /

Sitemap: https://www.shriprecast.com/sitemap.xml
`;

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

console.log(`Built ${filesWritten.length} HTML pages, sitemap.xml (${sitemapEntries.length} URLs), and robots.txt successfully.`);
