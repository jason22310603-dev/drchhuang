// Store only coarse attribution in this tab, never a full referring URL.
(() => {
  const ref = document.referrer ? new URL(document.referrer) : null;
  const now = Date.now();
  let source = 'unknown', article = 'none';
  let test = new URLSearchParams(location.search).get('clinic_test') === '1';
  try {
    const last = JSON.parse(sessionStorage.getItem('clinic-source'));
    if (ref?.origin === location.origin && last && now - last.time < 1800000) {
      source = last.source;
      test = test || last.test;
      article = last.article;
    }
  } catch {}
  if (ref && ref.origin !== location.origin) {
    const host = ref.hostname;
    if (/^(www\.)?google\.(com|com\.tw|com\.hk|co\.jp)$/.test(host)) source = 'google';
    else if (/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host)) source = 'ai';
    else source = 'other';
  }
  const match = location.pathname.match(/^\/articles\/(thread-lift|jowls|biostimulators|filler-safety|energy-devices|harmonyca)\/$/);
  if (match) article = match[1];
  const data = { source, article, time: now, test };
  window.clinicSource = data;
  try { sessionStorage.setItem('clinic-source', JSON.stringify(data)); } catch {}
})();
