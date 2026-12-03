/* عارض PDF جوه التطبيق: بيحمّل الملف من السيرفر ويعرضه صفحة صفحة.
   بيستخدم pdf.js من CDN أول مرة بس. */
(function () {
  "use strict";
  var CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  var lib = null, loading = null;

  function arNum(s) { return String(s).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d] }); }

  function loadLib() {
    if (lib) return Promise.resolve(lib);
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = CDN + "pdf.min.js";
      s.onload = function () {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + "pdf.worker.min.js";
          lib = window.pdfjsLib;
          res(lib);
        } catch (e) { loading = null; rej(e) }
      };
      s.onerror = function () { loading = null; rej(new Error("cdn")) };
      document.head.appendChild(s);
    });
    return loading;
  }

  function b64ToBytes(b64) {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
  }

  function overlay(title) {
    var old = document.getElementById("pdfview");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "pdfview";
    ov.style.cssText = "position:fixed;inset:0;z-index:9999;background:#0b3b30;display:flex;flex-direction:column;direction:rtl";
    var bar = document.createElement("div");
    bar.style.cssText = "flex:none;display:flex;align-items:center;gap:10px;padding:12px 14px;background:#0b3b30;color:#fff;border-bottom:1px solid rgba(255,255,255,.15)";
    var t = document.createElement("div");
    t.style.cssText = "flex:1;font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    t.textContent = title || "ملف PDF";
    var x = document.createElement("button");
    x.type = "button"; x.textContent = "إغلاق";
    x.style.cssText = "flex:none;background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:10px;padding:7px 14px;font-family:inherit;font-size:13px;font-weight:700";
    x.onclick = function () { ov.remove(); document.body.style.overflow = "" };
    bar.appendChild(t); bar.appendChild(x);
    var body = document.createElement("div");
    body.style.cssText = "flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px;background:#e9efe9";
    var msg = document.createElement("div");
    msg.style.cssText = "text-align:center;color:#0b3b30;font-size:13px;padding:24px 12px";
    body.appendChild(msg);
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    return {
      el: ov,
      pages: body,
      status: function (m) { msg.style.display = "block"; msg.textContent = m },
      clear: function () { msg.style.display = "none"; },
      fail: function (m) {
        msg.style.display = "block";
        msg.textContent = m;
      }
    };
  }

  function urlOf(f) {
    if (f && f.u) return String(f.u);
    return "";
  }
  function getBytes(f) {
    var u = urlOf(f);
    if (u) {
      return fetch(u, { cache: "force-cache" }).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.arrayBuffer();
      }).then(function (ab) { return new Uint8Array(ab); });
    }
    return sbGetDoc("sumfile-" + f.id).then(function (r) {
      if (!r || !r.data || !r.data.d) throw new Error("missing");
      return b64ToBytes(r.data.d);
    });
  }
  /* وضع الصور: صفحات محوّلة لصور — بيشتغل في أي متصفح وويب فيو من غير pdf.js */
  function openPages(f, ov) {
    ov.clear();
    var wrap = ov.pages;
    (f.pages || []).forEach(function (u, i) {
      var img = document.createElement("img");
      img.alt = "صفحة " + arNum(i + 1);
      img.loading = i < 2 ? "eager" : "lazy";
      img.decoding = "async";
      img.style.cssText = "width:100%;display:block;margin:0 auto 12px;border-radius:10px;background:#fff;box-shadow:0 2px 8px rgba(11,59,48,.15)";
      img.onerror = function () { img.style.display = "none" };
      img.src = u;
      wrap.appendChild(img);
    });
    if (f.u) {
      var dl = document.createElement("a");
      dl.href = f.u; dl.setAttribute("download", f.n || "ملف.pdf"); dl.target = "_blank";
      dl.textContent = "تنزيل ملف الـPDF";
      dl.style.cssText = "display:block;text-align:center;margin:4px auto 16px;padding:12px;border-radius:12px;background:#0f6b4f;color:#fff;font-weight:800;font-size:13.5px;text-decoration:none";
      wrap.appendChild(dl);
    }
  }
  function openPdf(f) {
    if (!f || (!f.id && !f.u && !(f.pages && f.pages.length))) return;
    var ov = overlay(f.n || "ملف PDF");
    if (f.pages && f.pages.length) { openPages(f, ov); return; }
    ov.status("بفتح الملف...");
    Promise.all([
      getBytes(f),
      loadLib()
    ]).then(function (a) {
      return a[1].getDocument({ data: a[0] }).promise;
    }).then(function (pdf) {
      ov.clear();
      var i = 1;
      function next() {
        if (i > pdf.numPages) return;
        pdf.getPage(i).then(function (p) {
          var w = ov.pages.clientWidth - 24;
          var base = p.getViewport({ scale: 1 });
          var v = p.getViewport({ scale: (w / base.width) * (window.devicePixelRatio > 1 ? Math.min(window.devicePixelRatio, 2) : 1) });
          var c = document.createElement("canvas");
          c.width = Math.round(v.width); c.height = Math.round(v.height);
          c.style.cssText = "width:100%;display:block;margin:0 auto 12px;border-radius:10px;background:#fff;box-shadow:0 2px 8px rgba(11,59,48,.15)";
          ov.pages.appendChild(c);
          p.render({ canvasContext: c.getContext("2d"), viewport: v }).promise.then(function () {
            i++; next();
          }).catch(function () { ov.fail("مقدرتش أعرض الصفحة " + arNum(i)) });
        }).catch(function () { ov.fail("مقدرتش أعرض الصفحة " + arNum(i)) });
      }
      next();
    }).catch(function (e) {
      var u = urlOf(f);
      if (u) {
        ov.fail("مقدرتش أعرض الملف جوه التطبيق. بننزّله لك بدل كده...");
        try {
          var a = document.createElement("a");
          a.href = u; a.download = f.n || "ملف.pdf"; a.target = "_blank";
          document.body.appendChild(a); a.click(); a.remove();
        } catch (x) { try { window.open(u, "_blank"); } catch (y) {} }
      } else {
        ov.fail("مقدرتش أفتح الملف. اتأكد من النت وجرّب تاني.");
      }
    });
  }

  window.openPdf = openPdf;
})();
