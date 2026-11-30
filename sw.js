/* 离线缓存：首次打开后，断网也能完整使用 */
const CACHE = "newborn-log-v1.0.3";
const ASSETS = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/data.js",
  "./js/app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/favicon-64.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // 逐个缓存：任何一个失败都不会让整份缓存失效
      await Promise.all(
        ASSETS.map(async (url) => {
          try {
            await cache.add(new Request(url, { cache: "reload" }));
          } catch (err) {
            /* 单个资源失败忽略，下次访问会再补 */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航：先走缓存，离线时回退到缓存的首页
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cached = await caches.match("./index.html");
        if (cached) return cached;
        try {
          return await fetch(req);
        } catch (e) {
          return (await caches.match("./index.html")) || Response.error();
        }
      })()
    );
    return;
  }

  // 静态资源：缓存优先，未命中再请求并回填
  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      } catch (e) {
        return (await caches.match(req)) || Response.error();
      }
    })()
  );
});


