/* ImpoSimple: guarda los archivos de la app para usarla sin internet.
   Primero intenta la red (para recibir mejoras); si no hay conexión, usa lo guardado.
   Solo guarda archivos de la propia app; nunca tu PDF ni tus datos. */
const VERSION = "dev";
const CACHE = "imposimple-" + VERSION;
/* La lista se completa al compilar (vite.config.js) con todos los archivos de la app */
const ARCHIVOS = ["./"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("imposimple-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(new URL("./", self.registration.scope).pathname)) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./index.html")))
  );
});
