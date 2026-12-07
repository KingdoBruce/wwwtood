const pageLanguage = document.documentElement.lang.split('-')[0];
const alternate = document.querySelector('a[data-language]');
const pageUrl = new URL(location.href);
const requested = pageUrl.searchParams.get('lang');
const preferenceKey = 'tood-language';
const detectedKey = 'tood-detected-language';

function getStoredLanguage(key, storage = 'localStorage') {
  try { return window[storage].getItem(key); } catch { return null; }
}

function rememberLanguage(key, language, storage = 'localStorage') {
  try { window[storage].setItem(key, language); } catch { /* storage can be disabled */ }
}

function isSupported(language) {
  return language === 'en' || language === 'zh';
}

function goToLanguage(language) {
  if (language === pageLanguage || !alternate || alternate.dataset.language !== language) return;
  const destination = new URL(alternate.href);
  destination.search = pageUrl.search;
  destination.searchParams.delete('lang');
  if ('homeFallback' in alternate.dataset) destination.search = '';
  else destination.hash = pageUrl.hash;
  location.replace(destination.href);
}

async function detectLanguage() {
  const cached = getStoredLanguage(detectedKey, 'sessionStorage');
  if (isSupported(cached)) return cached;
  try {
    const response = await fetch('/cdn-cgi/trace', {
      cache: 'no-store',
      signal: AbortSignal.timeout(1800)
    });
    const locationCode = response.ok && (await response.text()).match(/^loc=([A-Z]{2})\r?$/m)?.[1];
    const language = ['CN', 'HK', 'MO', 'TW'].includes(locationCode) ? 'zh' : 'en';
    if (locationCode) rememberLanguage(detectedKey, language, 'sessionStorage');
    return language;
  } catch {
    return 'en';
  }
}

if (alternate && !('homeFallback' in alternate.dataset)) {
  const destination = new URL(alternate.href);
  for (const [key, value] of pageUrl.searchParams) {
    if (key !== 'lang') destination.searchParams.append(key, value);
  }
  destination.hash = pageUrl.hash;
  alternate.href = destination.href;
}

if (alternate && isSupported(requested)) {
  rememberLanguage(preferenceKey, requested);
  if (requested === pageLanguage) {
    pageUrl.searchParams.delete('lang');
    history.replaceState(null, '', pageUrl);
  } else {
    goToLanguage(requested);
  }
} else if (alternate) {
  const preferred = getStoredLanguage(preferenceKey);
  if (isSupported(preferred)) goToLanguage(preferred);
  else {
    detectLanguage().then(language => {
      const manual = getStoredLanguage(preferenceKey);
      goToLanguage(isSupported(manual) ? manual : language);
    });
  }
}
