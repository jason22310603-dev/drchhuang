import { topicResult } from './topics.mjs';
const actions = new Set(['view','line','station','yonghe','banqiao','xinzhuang','email']);
const articles = new Set(['none','thread-lift','jowls','biostimulators','filler-safety','energy-devices','harmonyca','nasolabial-folds','tear-trough','ozempic-face']);
const sources = new Set(['google','ai','other','unknown']);
const platforms = new Set(['unknown','chatgpt','claude','perplexity','gemini','copilot','grok']);
const automated = /bot|spider|crawler|headless|curl|wget|python|lighthouse|preview|monitor|scanner|playwright|httpclient/i;
function reply(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/about') {
      url.pathname = '/about/';
      return Response.redirect(url.href, 301);
    }
    if (url.pathname === '/agent-topic') {
      if (!['GET','HEAD'].includes(request.method)) return reply(405);
      return topicResult(url);
    }
    if (url.pathname !== '/clinic-event') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(405);
    const h = request.headers;
    if (url.origin !== 'https://drchhuang.com' || url.search ||
        h.get('Origin') !== url.origin ||
        (h.has('Sec-Fetch-Site') && h.get('Sec-Fetch-Site') !== 'same-origin')) return reply(403);
    // Only allow enumerated fields. Never copy headers, URLs or bodies into logs.
    const action = h.get('X-Clinic-Action');
    const article = h.get('X-Clinic-Article');
    const source = h.get('X-Clinic-Source');
    const platform = h.get('X-Clinic-Platform') ?? 'unknown';
    if (!platforms.has(platform) || (platform !== 'unknown' && source !== 'ai')) return reply(400);
    if (!actions.has(action) || !articles.has(article) || !sources.has(source)) return reply(400);
    const ua = h.get('user-agent');
    const test = h.get('X-Clinic-Mode') === 'test';
    const bot = !ua || automated.test(ua) || request.cf?.botManagement?.verifiedBot;
    if (!test && bot) return reply(204);
    console.log({ message: test ? 'clinic_test' : 'clinic_event', action,
      platform: test ? 'unknown' : platform, article: test ? 'none' : article, source: test ? 'unknown' : source });
    if (!test) {
      const first = action === 'line' && h.get('X-Clinic-First') === '1' ? 1 : 0;
      try {
        await env.CLINIC_DB.prepare(`INSERT INTO clinic_daily
          (day,article,source,platform,action,events,clicked_views)
          VALUES(date('now','+8 hours'),?,?,?,?,1,?)
          ON CONFLICT(day,article,source,platform,action) DO UPDATE SET
          events=events+1, clicked_views=clicked_views+excluded.clicked_views`)
          .bind(article, source, platform, action, first).run();
      } catch {
        console.error({message:'clinic_db_error'});
      }
    }
    return reply(204);
  }
};
