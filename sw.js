/* مجتهد: وضع الأوفلاين. بيحفظ الصفحة والملفات عشان التطبيق يفتح من غير نت. */
var CACHE = "mujtahid-v4";
var API_HOSTS = ["api.dictionaryapi.dev", "api.datamuse.com", "en.wiktionary.org", "api.mymemory.translated.net", "commons.wikimedia.org"];

function sameOrigin(u) { return new URL(u, self.location.href).origin === self.location.origin; }

self.addEventListener("install", function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    var base = new URL("./", self.location.href).href;
    var res = await fetch(base, { cache: "reload" });
    var html = await res.clone().text();
    await c.put(base, res.clone());
    await c.put(base + "index.html", res.clone());
    var urls = [];
    var re = /(?:src|href)="([^"#]+\.(?:js|css)(?:\?[^"]*)?)"/g, m;
    while ((m = re.exec(html))) { var u = new URL(m[1], base).href; if (sameOrigin(u) && urls.indexOf(u) < 0) urls.push(u); }
    urls.push(base + "dict.js", base + "glossary.js", base + "qbank.js");
    await Promise.all(urls.map(function (u) {
      return fetch(u, { cache: "reload" }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
    }));
    try {
      var mr = await fetch(base + "audio/index.json", { cache: "reload" });
      if (mr.ok) {
        await c.put(base + "audio/index.json", mr.clone());
        var man = await mr.json();
        await Promise.all(Object.keys(man).map(function (k) {
          var u = new URL(man[k], base).href;
          return fetch(u, { cache: "reload" }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
        }));
      }
    } catch (err) {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function timeout(ms) { return new Promise(function (_, rej) { setTimeout(function () { rej(new Error("t")); }, ms); }); }

async function networkFirst(req, ms, key) {
  var c = await caches.open(CACHE);
  try {
    var r = await Promise.race([fetch(req), timeout(ms)]);
    if (r && r.ok) c.put(key || req, r.clone());
    return r;
  } catch (err) {
    var hit = await c.match(key || req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}

async function staleWhileRevalidate(req) {
  var c = await caches.open(CACHE);
  var hit = await c.match(req);
  var net = fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(function () { return null; });
  if (hit) return hit;
  var r = await net;
  if (r) return r;
  hit = await c.match(req, { ignoreSearch: true });
  if (hit) return hit;
  return new Response("", { status: 504, statusText: "offline" });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.pathname.indexOf("/hisabat/") >= 0) return; /* حساباتي ليه service worker لوحده */
  if (url.origin === self.location.origin) {
    if (req.mode === "navigate") {
      var base = new URL("./", self.location.href).href;
      var isStore = /store\.html$/.test(url.pathname);
      e.respondWith(networkFirst(req, 4000, isStore ? req : base).catch(function () { return caches.match(base); }));
      return;
    }
    if (/\/(version\.json|catalog\.json|catalog\.sig)$/.test(url.pathname)) {
      e.respondWith(networkFirst(req, 5000).catch(function () { return caches.match(req); }));
      return;
    }
    e.respondWith(staleWhileRevalidate(req));
    return;
  }
  if (API_HOSTS.indexOf(url.hostname) >= 0) {
    e.respondWith(networkFirst(req, 6000).catch(function () { return new Response("{}", { status: 503, headers: { "Content-Type": "application/json" } }); }));
  }
});
