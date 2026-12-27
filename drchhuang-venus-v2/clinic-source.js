// Store only coarse attribution in this tab, never a full referring URL.
(() => {
  const ref = document.referrer ? new URL(document.referrer) : null;
  const now = Date.now();
  let platform = 'unknown', source = 'unknown', article = 'none';
  const mode = new URLSearchParams(location.search).get('clinic_test');
  let test = mode === '1';
  try {
    const last = JSON.parse(sessionStorage.getItem('clinic-source'));
    if (mode !== '0' && last?.test) test = true;
    if (ref?.origin === location.origin && last && now - last.time < 1800000) {
      source = last.source;
      platform = last.platform || 'unknown';
      article = last.article;
    }
  } catch {}
  if (ref && ref.origin !== location.origin) {
    const host = ref.hostname;
    if (/^(www\.)?google\.(com|com\.tw|com\.hk|co\.jp)$/.test(host)) source = 'google';
    else source = 'other';
  }
  // A known external referrer takes precedence over campaign tags.
  const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  const host = ref ? (ref.origin === location.origin ? '' : ref.hostname) : tag;
  const providers = {
    chatgpt: ['chatgpt.com','chat.openai.com'],
    claude: ['claude.ai'], perplexity: ['perplexity.ai'],
    gemini: ['gemini.google.com'], copilot: ['copilot.microsoft.com'],
    grok: ['grok.com']
  };
  for (const [name, domains] of Object.entries(providers)) {
    if ((!ref && host === name) || domains.some(domain => host === domain || (ref && host.endsWith('.' + domain)))) {
      source = 'ai';
      platform = name;
      break;
    }
  }
  const match = location.pathname.match(/^\/articles\/(thread-lift|jowls|biostimulators|filler-safety|energy-devices|harmonyca|nasolabial-folds|tear-trough|ozempic-face)\/$/);
  if (match) article = match[1];
  const data = { source, platform, article, time: now, test };
  window.clinicSource = data;
  try { sessionStorage.setItem('clinic-source', JSON.stringify(data)); } catch {}
})();
