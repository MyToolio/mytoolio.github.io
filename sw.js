const CACHE_NAME = "toolio-shell-v45";
const SHELL = ["./", "./index.html", "./offline.html", "./assets/toolio-icon.svg", "./manifest.webmanifest"];
const REFRESH_ASSETS = ["./assets/styles.css?v=20261230-original-light", "./assets/ui-enhancements.js?v=20261229-unified-theme", "./assets/browser-tools.js?v=20261230-stability2"];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    for (const asset of REFRESH_ASSETS) {
      const request = new Request(asset, {cache:"reload"});
      const response = await fetch(request);
      if (!response.ok) throw new Error("Could not refresh " + asset);
      await cache.put(request, response);
    }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("toolio-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const network = fetch(request);
    const cacheUpdate = network.then(response => {
      if (response && response.ok) {
        return caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      }
    }).catch(() => {});
    event.waitUntil(cacheUpdate);
    event.respondWith(network.catch(async () =>
      (await caches.match(request)) || (await caches.match("./offline.html"))
    ));
    return;
  }

  if (url.pathname.includes("/assets/") || url.pathname.endsWith(".webmanifest")) {
    const network = fetch((url.pathname.endsWith("/assets/ui-enhancements.js") || url.pathname.endsWith("/assets/styles.css")) ? new Request(request, {cache:"reload"}) : request);
    const cacheUpdate = network.then(response => {
      if (response && response.ok) {
        return caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      }
    }).catch(() => {});
    event.waitUntil(cacheUpdate);
    event.respondWith(caches.match(request).then(cached => cached || network));
  }
});
