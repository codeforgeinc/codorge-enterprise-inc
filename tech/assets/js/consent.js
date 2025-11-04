const CONSENT_KEY = 'cf_consent_v1';
const analyticsConfig = {
  provider: 'none', // 'plausible' | 'ga4' | 'none'
  domain: '',       // for plausible, e.g. codeforge.co.ke
  gaMeasurementId: '' // for GA4, e.g. G-XXXXXXX
};

function getConsent() {
  try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null'); } catch { return null; }
}

function setConsent(value) {
  localStorage.setItem(CONSENT_KEY, JSON.stringify(value));
}

function loadAnalytics() {
  if (analyticsConfig.provider === 'plausible' && analyticsConfig.domain) {
    const s = document.createElement('script');
    s.defer = true;
    s.setAttribute('data-domain', analyticsConfig.domain);
    s.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(s);
  } else if (analyticsConfig.provider === 'ga4' && analyticsConfig.gaMeasurementId) {
    const gtagScript = document.createElement('script');
    gtagScript.async = true;
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsConfig.gaMeasurementId}`;
    document.head.appendChild(gtagScript);
    window.dataLayer = window.dataLayer || [];
    function gtag(){ dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', analyticsConfig.gaMeasurementId, { anonymize_ip: true });
  }
}

function initConsentBanner() {
  const existing = getConsent();
  if (existing === true) { loadAnalytics(); return; }
  const banner = document.getElementById('consentBanner');
  if (!banner) return;
  banner.classList.remove('hidden');
  document.getElementById('consentAccept')?.addEventListener('click', () => {
    setConsent(true);
    banner.classList.add('hidden');
    loadAnalytics();
    announce('Analytics enabled.');
  });
  document.getElementById('consentDecline')?.addEventListener('click', () => {
    setConsent(false);
    banner.classList.add('hidden');
    announce('Analytics declined.');
  });
}

function announce(message) {
  const live = document.getElementById('ariaLive');
  if (live) { live.textContent = ''; setTimeout(() => { live.textContent = message; }, 50); }
}

document.addEventListener('DOMContentLoaded', initConsentBanner);

