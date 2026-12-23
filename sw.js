/* Keeps the app up to date, and working offline. */
const CACHE = "hyrox-tracker-v2";
const PAGE = "index1.html";
const fresh = (url) => fetch(url, { cache: "no-store" });

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fresh(PAGE);
    if (!page.ok) throw new Error("page not available");
    await cache.put(PAGE, page);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
    // reload any open copy of the app once, so it picks up the new version
    for (const c of await self.clients.matchAll({ type: "window" })) {
      const u = new URL(c.url);
      u.searchParams.set("updated", Date.now());
      c.navigate(u.href).catch(() => {});
    }
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.mode !== "navigate") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fresh(PAGE).then(async (r) => { if (!r.ok) throw new Error("bad response"); await cache.put(PAGE, r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    const slow = new Promise((_, no) => setTimeout(() => no(new Error("slow")), 5000));
    try { return await Promise.race([net, slow]); }
    catch (err) { return (await cache.match(PAGE)) || net; }
  })());
});
