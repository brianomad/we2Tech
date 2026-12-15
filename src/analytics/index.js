/**
 * GA4 via gtag. No dependency needed.
 *
 * Set NEXT_PUBLIC_GA_ID (G-XXXXXXX) in the Vercel project. If it is missing,
 * every function here is a no-op, so local builds and previews stay clean.
 */

// Public measurement ID (it appears in the page HTML anyway). Override with
// NEXT_PUBLIC_GA_ID in Vercel if you ever move to a different property.
const DEFAULT_GA_ID = 'G-TFCZ9M5FFS';
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || DEFAULT_GA_ID;

export const isEnabled = () => Boolean(GA_ID && typeof window !== 'undefined');

export const enableGA = () => {
  if (typeof window !== 'undefined' && GA_ID) {
    window[`ga-disable-${GA_ID}`] = false;
  }
};

export const disableGA = () => {
  if (typeof window !== 'undefined' && GA_ID) {
    window[`ga-disable-${GA_ID}`] = true;
  }
};

export const initGA = () => {
  if (!isEnabled() || window.__ga4Ready) return;
  enableGA();

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false });
  window.__ga4Ready = true;
};

export const logPageView = () => {
  if (!isEnabled() || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_path: `${window.location.pathname}${window.location.search}`,
    page_location: window.location.href,
    page_title: document.title,
    send_to: GA_ID,
  });
};

export const logEvent = (name = '', params = {}) => {
  if (!isEnabled() || !window.gtag || !name) return;
  window.gtag('event', name, params);
};

export const logException = (description = '', fatal = false) => {
  if (!isEnabled() || !window.gtag || !description) return;
  window.gtag('event', 'exception', { description, fatal });
};
