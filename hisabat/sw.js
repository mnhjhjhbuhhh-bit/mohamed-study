/* حساباتي: التطبيق يفتح من غير نت */
var CACHE = "hisabaty-v1";
var SHELL = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest", "icon.svg",
  "fonts/cairo-arabic.woff2", "fonts/cairo-latin.woff2", "fonts/cairo-latin-ext.woff2"];

self.addEventListener("install", function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    await Promise.all(SHELL.map(function (u) {
      return fetch(new Request(u, { cache: "reload" })).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf("hisabaty-") === 0; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith((async function () {
      var c = await caches.open(CACHE);
      try {
        var r = await fetch(req);
        if (r && r.ok) c.put("index.html", r.clone());
        return r;
      } catch (err) {
        var hit = await c.match("index.html") || await c.match("./");
        return hit || new Response("التطبيق محتاج نت أول مرة بس.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    })());
    return;
  }
  e.respondWith((async function () {
    var c = await caches.open(CACHE);
    var hit = await c.match(req, { ignoreSearch: true });
    if (hit) {
      fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); }).catch(function () {});
      return hit;
    }
    try {
      var r2 = await fetch(req);
      if (r2 && r2.ok) c.put(req, r2.clone());
      return r2;
    } catch (err) {
      return new Response("", { status: 504 });
    }
  })());
});
