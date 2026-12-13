const C = "chemflip-10f5bdc642";
const FILES = ["/app/", "/manifest.webmanifest", "/icon-192.png?v=2", "/icon-512.png?v=2", "/apple-touch-icon.png?v=2", "/favicon.svg?v=2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;           // never cache API calls (Supabase, Canvas)
  if (!u.pathname.startsWith("/app") && !/\.(png|webmanifest)$/.test(u.pathname)) return;   // website pages and downloads go straight to the network
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("/app/"))));
});
