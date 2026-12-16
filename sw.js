/* Optional: lets the app work offline. Network-first. */
const CACHE = "hyrox-tracker-v1";
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "index.html"])).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const net = await Promise.race([fetch(req), new Promise((_, r) => setTimeout(() => r(new Error("t")), 3000))]);
      if (net && net.ok) cache.put(req, net.clone());
      return net;
    } catch (err) { const hit = (await cache.match(req, { ignoreSearch: true })) || (await cache.match("index.html")); if (hit) return hit; throw err; }
  })());
});
