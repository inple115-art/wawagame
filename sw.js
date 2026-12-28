/* 와와게임즈 허브 PWA Service Worker
 * - 설치 조건(beforeinstallprompt) 충족용 가벼운 SW
 * - network-first: 항상 네트워크에서 최신 파일을 먼저 받고, 오프라인일 때만 캐시로 대체
 *   → 게임 핫픽스 업데이트가 캐시에 가려지지 않음
 * - skipWaiting + clients.claim 으로 새 SW 즉시 적용
 */
const CACHE = 'wawagames-hub-pwa-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('wawagames-hub-pwa-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  // 범위 밖(허브 scope 바깥) 요청은 건드리지 않음
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  // 범위 요청(미디어 탐색 등)은 브라우저에 맡김
  if (req.headers.has('range')) return;

  event.respondWith((async () => {
    try {
      // HTTP 캐시는 재검증(no-cache)만 허용해서 항상 서버의 최신본을 확인
      const res = await fetch(req, { cache: 'no-cache' });
      if (res && res.ok && res.type === 'basic' && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const home = await caches.match('./index.html', { ignoreSearch: true });
        if (home) return home;
      }
      return Response.error();
    }
  })());
});
