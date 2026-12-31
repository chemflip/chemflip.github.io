const C = "chemflip-389ee8b448";
const FILES = ["/app/", "/manifest.webmanifest", "/icon-192.png?v=2", "/icon-512.png?v=2", "/apple-touch-icon.png?v=2", "/favicon.svg?v=2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" }))))); self.skipWaiting(); });   // no-cache: ask the server (ETag), never a stale browser copy
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;           // never cache API calls (Supabase, Canvas)
  if (u.pathname !== "/app" && !u.pathname.startsWith("/app/") && !/\.(png|webmanifest)$/.test(u.pathname)) return;   // website pages, downloads and /app-version.txt go straight to the network (2026-12-30: "/app-version.txt" also began with "/app", so the saved copy answered the new-version check)
  // 2026-12-16 (Dr. Mo: "open instantly from device"): the saved copy opens at once and the network refreshes it in the background;
  // a release (new sw.js, new cache name) is downloaded in the background too, so the new version opens on the next visit.
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (await c.match("/app/")) || Response.error();
  }));
});
