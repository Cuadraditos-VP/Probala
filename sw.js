// Copia para usar sin internet. Primero intenta internet; si no hay, usa la copia guardada.
// Solo toca sus propias copias ("probala-…"): las otras apps de la misma dirección tienen las suyas.
const CACHE = "probala-v1";
const ARCHIVOS = ["./", "./index.html", "./demo.js", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("probala-") === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  const key = url.pathname.endsWith("/") ? new Request(url.origin + url.pathname + "index.html") : req;
  e.respondWith(fetch(req, { cache: "no-cache" }).then(r => {
    if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(key, copia)); }
    return r;
  }).catch(() => caches.match(key).then(r => r || caches.match(req))));
});
