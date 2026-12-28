// 只在访客主动保存后注册。线上资源永远先走网络，不把访问历史放入缓存。
const index = 'hp-guide-offline-index-v1';

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function pageLanguage(path) {
  const route = path.match(/^\/(?:(zh-tw|vi|en)\/)?(?:p\/[a-z0-9-]+\/)?$/);
  return route && (route[1] || 'zh-cn');
}

async function snapshot(language) {
  const key = '/offline/' + language + '.json';
  const value = await caches.match(key, { cacheName: index });
  if (!value) return null;
  const info = await value.json();
  return info.name.startsWith('hp-guide-pack-' + language + '-') ? info : null;
}

// 共用的静态文件优先从当前页面的语言包取。脚本与样式按完整哈希路径匹配。
async function fallback(request, path, language) {
  const clientLanguage = request.referrer && pageLanguage(new URL(request.referrer).pathname);
  const order = new Set([language || clientLanguage, 'zh-cn', 'zh-tw', 'vi', 'en']);
  let missing;
  for (const lang of order) {
    if (!lang) continue;
    const info = await snapshot(lang);
    if (!info) continue;
    if (!language || lang === language) {
      const match = (key) => caches.match(key, { cacheName: info.name });
      const saved = await match(path);
      if (saved) return saved;
      // 线上打开的页面断网后可能仍在请求大尺寸的 srcset 候选。
      if (path.startsWith('/images/')) {
        for (const width of [384, 192]) {
          const small = await match(path.replace(/(?:-\d+w)?\.webp$/, '-' + width + 'w.webp'));
          if (small) return small;
        }
      }
    }
    missing ??= info.missing;
  }
  if (missing && request.mode === 'navigate') {
    return new Response(missing, {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" },
    });
  }
  return Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  const language = pageLanguage(path);
  const asset = /^\/(?:assets\/[\w.-]+\.(?:js|css|woff2)|images\/[\w-]+\.webp|favicon\.svg|ink\/brush\.svg)$/.test(path);
  if (!language && (!asset || url.search)) return;
  // 只查干净路径。查询参数留给页面筛选，不参与查找或写入。
  const saved = () => fallback(request, path, language);
  event.respondWith(self.navigator.onLine ? fetch(request).catch(saved) : saved());
});
