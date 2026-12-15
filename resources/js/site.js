// ─────────────────────────────────────────────────────────────
// SITE SETTINGS: fill these in; every page reads them from here.
// Anything left empty stays hidden on the site, so nothing breaks.
// ─────────────────────────────────────────────────────────────
window.SITE = {
  email: 'dev@azhyre.co.za',

  // WhatsApp number in international format, digits only (no +, no spaces).
  // Example for 082 123 4567:  '27821234567'
  whatsapp: '27732471050',

  // A booking page for free calls, e.g. Calendly or a Google Calendar
  // appointment schedule. Leave empty to hide the "Book a call" buttons.
  bookingUrl: 'https://calendly.com/lyrixcsmiles/30min',

  // Paystack Payment Page links (Paystack dashboard → Payment Pages), one set per currency.
  // Leave one empty and that package shows "Ask about this package" only.
  paystack: {
    zar: {
      onepage: '', // One-page site: a page where the customer types the quoted amount (R650–R1,500)
      starter: '', // Starter website: 50% deposit, R2,250
      shopify: '', // Shopify store: 50% deposit, R4,250
      care: '',    // Care plan: R650/month subscription (Paystack Plan)
    },
    usd: {
      onepage: '', // One-page site: customer types the quoted amount ($200–$450)
      starter: '', // Starter website: 50% deposit, $450
      shopify: '', // Shopify store: 50% deposit, $900
      care: '',    // Care plan: $150/month subscription
    },
  },
};

const DEFAULT_WA_MESSAGE = "Hi Richard, I saw your portfolio and I'd like to chat about a project.";

// WhatsApp link with a typed message; falls back to email when no number is set.
function waHref(message) {
  const msg = message || DEFAULT_WA_MESSAGE;
  if (SITE.whatsapp) return 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(msg);
  return 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Project enquiry') + '&body=' + encodeURIComponent(msg);
}

// Shared page behaviour: theme toggle, mobile menu, copy email, footer year.
// Use inside a page component:  x-data="{ ...site(), ...yourPageData }"  and call initSite() from init().
function site() {
  return {
    dark: false,
    mm: false,
    copied: false,
    motionOk: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    SITE: window.SITE,
    waHref,

    initSite() {
      this.dark = localStorage.getItem('theme') === 'dark' ||
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
      this.$watch('dark', v => localStorage.setItem('theme', v ? 'dark' : 'light'));
      const yr = document.getElementById('yr');
      if (yr) yr.textContent = new Date().getFullYear();
    },

    async copyEmail() {
      try {
        await navigator.clipboard.writeText(SITE.email);
        this.copied = true;
        setTimeout(() => (this.copied = false), 1800);
      } catch {
        window.location.href = 'mailto:' + SITE.email;
      }
    },
  };
}

// Plain page with no extra data
function page() {
  return { ...site(), init() { this.initSite(); } };
}

// Plain HTML hooks, so they work on every page without Alpine:
//   data-wa="message"  → WhatsApp link with that message (hidden while no number is set,
//                        unless it also has data-wa-fallback, then it emails instead)
//   data-book          → link to the booking calendar on pricing.html (hidden while bookingUrl is empty)
//   data-book-direct   → link straight to the Calendly page
//   data-calendly      → container for the inline Calendly calendar (loaded when scrolled near)
//   plus the floating WhatsApp button, added to every page once a number is set.
const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.8h-.01a9.8 9.8 0 01-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.8 9.8 0 01-1.5-5.21c0-5.42 4.41-9.83 9.84-9.83 2.63 0 5.1 1.03 6.95 2.88a9.77 9.77 0 012.88 6.96c0 5.42-4.41 9.83-9.84 9.83zm8.37-18.2A11.75 11.75 0 0012.04 0C5.5 0 .19 5.32.19 11.86c0 2.09.55 4.13 1.59 5.93L.09 24l6.35-1.67a11.84 11.84 0 005.6 1.43h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.47-8.39z"/></svg>';

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-wa]').forEach(el => {
    if (!SITE.whatsapp && !el.hasAttribute('data-wa-fallback')) { el.hidden = true; return; }
    el.href = waHref(el.getAttribute('data-wa'));
    if (SITE.whatsapp) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
    el.hidden = false;
  });

  // "Book a free call" buttons go to the calendar on the pricing page (or straight to Calendly
  // for data-book-direct links). Without a booking URL, they and the calendar section stay hidden.
  const calendar = document.querySelector('[data-calendly]');
  document.querySelectorAll('[data-book], [data-book-direct]').forEach(el => {
    if (!SITE.bookingUrl) { el.hidden = true; return; }
    if (el.hasAttribute('data-book-direct')) {
      el.href = SITE.bookingUrl; el.target = '_blank'; el.rel = 'noopener noreferrer';
    } else {
      el.href = calendar ? '#book' : 'pricing.html#book';
    }
    el.hidden = false;
  });
  document.querySelectorAll('[data-book-section]').forEach(el => { el.hidden = !SITE.bookingUrl; });
  if (calendar && SITE.bookingUrl) loadCalendly(calendar);

  if (SITE.whatsapp) {
    const fab = document.createElement('a');
    fab.className = 'wa-fab';
    fab.href = waHref();
    fab.target = '_blank';
    fab.rel = 'noopener noreferrer';
    fab.setAttribute('aria-label', 'Chat with Richard on WhatsApp');
    fab.innerHTML = WA_ICON + '<span class="wa-fab-label">Chat on WhatsApp</span>';
    document.body.appendChild(fab);
  }
});

// Inline Calendly calendar. Its script loads only when the calendar is about to scroll into
// view, so the rest of the page stays fast. Colours follow the light/dark theme at load time
// (Calendly applies custom colours on its paid plans; on the free plan they're ignored).
function loadCalendly(el) {
  const go = () => {
    if (el.dataset.loaded) return;
    el.dataset.loaded = '1';
    const dark = document.documentElement.classList.contains('dark');
    const params = new URLSearchParams({
      hide_gdpr_banner: '1',
      background_color: dark ? '0a1620' : 'ffffff',
      text_color: dark ? 'e6ecec' : '0f0f0f',
      primary_color: dark ? 'a9d3cb' : '1f4b53',
    });
    el.classList.add('calendly-inline-widget');
    el.dataset.url = SITE.bookingUrl + (SITE.bookingUrl.includes('?') ? '&' : '?') + params;
    const s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    document.body.appendChild(s);
  };
  if (!('IntersectionObserver' in window) || location.hash === '#book') return go();
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { io.disconnect(); go(); }
  }, { rootMargin: '800px 0px' });
  io.observe(el);
}
