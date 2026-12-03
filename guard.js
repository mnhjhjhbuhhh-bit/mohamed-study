/* حرس التطبيق: بيمنع أي تنقّل غير مقصود من الأزرار، وبيمنع إن الشاشة تفضل بيضاء
   لو حصل خطأ في أي سكربت. ملف مستقل عشان يشتغل مهما حصل في الباقي. */
(function () {
  "use strict";

  /* ١) أي زرار من غير type بيتعامل كـsubmit وبيعمل تنقّل للصفحة. نخليه button. */
  function fixButtons(root) {
    try {
      var list = (root || document).querySelectorAll("button:not([type])");
      for (var i = 0; i < list.length; i++) list[i].setAttribute("type", "button");
    } catch (e) {}
  }
  /* ٢) أي submit من أي فورم يتلغي */
  try {
    document.addEventListener("submit", function (e) { e.preventDefault(); return false; }, true);
  } catch (e) {}
  /* ٣) لو زرار submit اتعمل بعدين بالجافاسكريبت، نمسكه وقت الضغط */
  try {
    document.addEventListener("click", function (e) {
      var t = e.target;
      while (t && t !== document) {
        if (t.tagName === "BUTTON") { if (!t.getAttribute("type")) t.setAttribute("type", "button"); break; }
        if (t.tagName === "A") break;
        t = t.parentNode;
      }
    }, true);
  } catch (e) {}

  /* ٤) شاشة بيضاء مستحيلة: لو الصفحة فاضية نعرض رسالة وزر إعادة تحميل */
  function blank() {
    try {
      var vis = 0;
      var secs = document.querySelectorAll("section");
      for (var i = 0; i < secs.length; i++) {
        var s = secs[i];
        if (getComputedStyle(s).display === "none") continue;
        vis += (s.innerText || "").trim().length;
      }
      var bodyLen = (document.body.innerText || "").trim().length;
      return bodyLen < 30 && vis < 30;
    } catch (e) { return false; }
  }
  function rescue(msg) {
    try {
      if (document.getElementById("fxrescue")) return;
      var d = document.createElement("div");
      d.id = "fxrescue";
      d.style.cssText = "position:fixed;inset:0;z-index:99999;background:#f6faf8;display:flex;align-items:center;justify-content:center;padding:22px;font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;direction:rtl";
      var c = document.createElement("div");
      c.style.cssText = "max-width:340px;width:100%;background:#fff;border:1px solid #d7e5de;border-radius:18px;padding:20px;text-align:center;box-shadow:0 8px 24px rgba(11,59,48,.08)";
      var h = document.createElement("div");
      h.textContent = "التطبيق مفتحش صح";
      h.style.cssText = "font-weight:800;font-size:17px;color:#0b3b30;margin-bottom:8px";
      var p = document.createElement("div");
      p.textContent = msg || "حصلت مشكلة ووقف التطبيق قبل ما يعرض حاجة. دوس «إعادة تحميل» وجرّب تاني.";
      p.style.cssText = "font-size:13.5px;color:#4b615a;line-height:1.8;margin-bottom:14px";
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "إعادة تحميل";
      b.style.cssText = "width:100%;padding:12px;border:0;border-radius:12px;background:#0f6b4f;color:#fff;font-weight:800;font-size:14px";
      b.onclick = function () { location.reload(); };
      c.appendChild(h); c.appendChild(p); c.appendChild(b); d.appendChild(c);
      document.body.appendChild(d);
    } catch (e) {}
  }
  /* خطأ جافاسكريبت غير متوقع: نعرضه بالعربي بدل شاشة بيضاء */
  window.addEventListener("error", function (ev) {
    try {
      if (blank()) rescue("حصلت مشكلة في تحميل التطبيق. جرّب «إعادة تحميل»، ولو فضلت ابعت الرسالة دي لمحمد.");
    } catch (e) {}
  });

  /* ٥) لو التطبيق كان ظاهر وبعدين فضى (خطأ وقع بعد الرسم) نطلّع كارت الإعادة */
  function watchEmpty() {
    var seen = false;
    setInterval(function () {
      try {
        if (!blank()) { seen = true; return; }
        if (seen) rescue("التطبيق كان مفتوح وبعدين حصلت مشكلة وقفل المحتوى. دوس «إعادة تحميل» وهيرجع زي ما كان.");
      } catch (e) {}
    }, 2000);
  }
  /* ٦) أي لينك فاضي أو # ميعملش تنقّل */
  try {
    document.addEventListener("click", function (e) {
      var t = e.target;
      while (t && t !== document && t.tagName !== "A") t = t.parentNode;
      if (!t || t === document) return;
      var h = t.getAttribute("href");
      if (h === null || h === "" || h === "#") { e.preventDefault(); }
    }, true);
  } catch (e) {}

  function boot() {
    fixButtons(document);
    try {
      if (window.MutationObserver) {
        new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var added = muts[i].addedNodes;
            for (var j = 0; j < added.length; j++) if (added[j].nodeType === 1) fixButtons(added[j]);
          }
        }).observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {}
    setTimeout(function () { if (blank()) rescue(); }, 3500);
    watchEmpty();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("load", function () { setTimeout(function () { if (blank()) rescue(); }, 1200); });
})();
