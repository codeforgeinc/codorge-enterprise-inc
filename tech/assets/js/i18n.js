const I18N_KEY = 'cf_lang';
let translations = { en: {}, sw: {} };

async function loadTranslations() {
  const [en, sw] = await Promise.all([
    fetch('assets/i18n/en.json').then(r=>r.json()).catch(()=>({})),
    fetch('assets/i18n/sw.json').then(r=>r.json()).catch(()=>({}))
  ]);
  translations.en = en; translations.sw = sw;
}

function t(lang, key) {
  const parts = key.split('.');
  let obj = translations[lang] || {};
  for (const p of parts) { obj = obj?.[p]; if (obj == null) break; }
  return obj ?? null;
}

function applyTranslations(lang) {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const value = t(lang, key);
    if (value != null) el.textContent = value;
  });
}

async function initI18n() {
  await loadTranslations();
  const stored = localStorage.getItem(I18N_KEY) || 'en';
  applyTranslations(stored);
  document.getElementById('langToggle')?.addEventListener('click', () => {
    const current = localStorage.getItem(I18N_KEY) || 'en';
    const next = current === 'en' ? 'sw' : 'en';
    localStorage.setItem(I18N_KEY, next);
    applyTranslations(next);
    const live = document.getElementById('ariaLive');
    if (live) { live.textContent = 'Language changed'; }
  });
}

document.addEventListener('DOMContentLoaded', initI18n);

