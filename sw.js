// Mở app ngay từ bộ nhớ máy, rồi lặng lẽ tải bản mới cho lần mở sau.
const V = 'chup-phieu-v38';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './cong-trinh.jpg', './logo-gdv.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const CACHED_HOSTS = /^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|storage\.googleapis\.com)$/;
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin === location.origin){
    const key = u.pathname.endsWith('/') ? './' : u.origin + u.pathname;
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(key, {ignoreSearch: true});
      const net = fetch(r).then(res => { if(res.ok) c.put(key, res.clone()); return res; }).catch(() => null);
      if(hit){ e.waitUntil(net); return hit; }
      return (await net) || c.match('./');
    }));
  } else if(CACHED_HOSTS.test(u.hostname)){
    e.respondWith(caches.open(V).then(async c => (await c.match(r)) || fetch(r).then(res => { if(res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; })));
  }
});
