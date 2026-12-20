// Exact shortcuts only. Keep medical details and changing schedules on the canonical page.
export const topics = [
  [['埋線','埋線拉提'], '埋線拉提可以維持多久？', '/articles/thread-lift/'],
  [['嘴邊肉'], '嘴邊肉的評估與治療', '/articles/jowls/'],
  [['電波音波','電波','音波','電音波'], '電波跟音波差在哪？', '/articles/energy-devices/'],
  [['黃靖軒','黃靖軒醫師'], '黃靖軒醫師介紹與學經歷', '/about/'],
  [['門診時間','門診資訊','預約','黃靖軒醫師門診時間'], '黃靖軒醫師門診月曆與官方 LINE 預約，請以頁面最新公告為準', '/#contact']
];
export function topicResult(url) {
  const q = url.searchParams.get('q');
  const hit = topics.find(([keys]) => keys.includes(q));
  return new Response(hit ? `# Search results\n\n[${hit[1]}](https://drchhuang.com${hit[2]})\n` : 'No results found.', {
    status: hit ? 200 : 404,
    headers: {'Content-Type':'text/markdown; charset=utf-8','X-Robots-Tag':'noindex',
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
      'Referrer-Policy':'strict-origin-when-cross-origin'}
  });
}
