const CACHE_NAME = "toolio-shell-v36";
const SHELL = ["./", "./index.html", "./offline.html", "./assets/styles.css?v=20261228-fontfix1", "./assets/ui-enhancements.js?v=20261228-rootlinks", "./assets/toolio-icon.svg", "./manifest.webmanifest"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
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
    const network = fetch(request);
    const cacheUpdate = network.then(response => {
      if (response && response.ok) {
        return caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      }
    }).catch(() => {});
    event.waitUntil(cacheUpdate);
    event.respondWith(caches.match(request).then(cached => cached || network));
  }
});
