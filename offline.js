/* وضع الأوفلاين: تسجيل الـservice worker + شريط يقول إيه شغال من غير نت */
(function () {
  "use strict";
  try {
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
  } catch (e) {}
  var bar;
  function show(on) {
    try {
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "offbar";
        bar.setAttribute("role", "status");
        bar.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9998;background:#7a4b00;color:#fff;font:600 12.5px/1.7 system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;direction:rtl;text-align:center;padding:8px 12px;display:none";
        bar.textContent = "مفيش نت دلوقتي. المؤقت والجدول والملخصات والقاموس شغالين عادي. تسجيل الدخول والامتحانات واسأل عمار محتاجين نت.";
        document.body.appendChild(bar);
      }
      bar.style.display = on ? "block" : "none";
    } catch (e) {}
  }
  function upd() { show(navigator.onLine === false); }
  window.addEventListener("offline", upd);
  window.addEventListener("online", upd);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", upd); else upd();
})();
