/* 离线缓存：核心课程、战术板与视频首次加载后可离线使用；联网搜索永远走网络。 */
const VER = 'nba1coach-v2';
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/data-plays.js', 'js/data-lessons.js', 'js/data-library.js', 'js/board.js', 'js/app.js',
  'video/v1-press.vtt', 'video/v2-transition.vtt', 'video/v1-press.webm', 'video/v2-transition.webm'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return; // 外部（OpenAlex 等）不缓存
  if (e.request.headers.get('range')) { // 视频 Range 请求：从缓存切片
    e.respondWith(caches.match(u.pathname.endsWith('.webm') ? e.request.url.split('?')[0] : e.request, { ignoreSearch: true }).then(async r => {
      if (!r) return fetch(e.request);
      const buf = await r.arrayBuffer(); const m = /bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range'));
      const s = +m[1], end = m[2] ? +m[2] : buf.byteLength - 1;
      return new Response(buf.slice(s, end + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'video/webm', 'Content-Range': `bytes ${s}-${end}/${buf.byteLength}`, 'Content-Length': end - s + 1 } });
    }));
    return;
  }
  // 网络优先（保证更新），失败回落缓存
  e.respondWith(fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(VER).then(ca => ca.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
