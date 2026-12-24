const CACHE_NAME = "qr-guide-v6";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/whitebird-favicon.png",
  "./assets/bitget-wallet-logo.png",
  "./assets/bitget-signup.jpg",
  "./assets/step3-1.jpg",
  "./assets/step3-2.jpg",
  "./assets/step3-3.jpg",
  "./assets/step3-4.jpg",
  "./assets/step3-5.jpg",
  "./assets/step3-6.jpg",
  "./assets/step4-mt-1.jpg",
  "./assets/step4-mt-2.jpg",
  "./assets/step4-mt-3.jpg",
  "./assets/step4-mt-4.jpg",
  "./assets/whitebird-signup.jpg",
  "./assets/whitebird-web.jpg",
  "./assets/cashback-5.jpg",
  "./assets/cashback-2.jpg",
  "./assets/cashback-1.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML so guide updates show up quickly
  if (event.request.mode === "navigate" || event.request.headers.get("accept")?.includes("text/html")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  // Cache-first for local static assets
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
    )
  );
});
