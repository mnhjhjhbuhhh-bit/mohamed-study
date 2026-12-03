/* جسر التنبيهات مع تطبيق الأندرويد: بيحوّل جدول المذاكرة لتنبيهات نظام
   بتوصل حتى لو التطبيق مقفول. في المتصفح الملف ده مبيعملش حاجة. */
(function () {
  var N = window.MujtahidNative;
  if (!N) return;

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function build() {
    var out = [], now = Date.now();
    if (typeof SCHED === "undefined" || !SCHED || typeof DOW2KEY === "undefined") return out;
    for (var d = 0; d < 8; d++) {
      var day = new Date();
      day.setDate(day.getDate() + d);
      var key = DOW2KEY[day.getDay()];
      var entry = null;
      for (var i = 0; i < SCHED.length; i++) if (SCHED[i].key === key) entry = SCHED[i];
      if (!entry || !entry.slots) continue;
      for (var j = 0; j < entry.slots.length; j++) {
        var s = entry.slots[j];
        if (!s || !s.f) continue;
        var parts = String(s.f).split(":");
        var hh = parseInt(parts[0], 10), mm = parseInt(parts[1], 10);
        if (isNaN(hh) || isNaN(mm)) continue;
        var at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh, mm, 0, 0).getTime();
        if (at <= now + 60000) continue;
        out.push({
          id: "slot-" + key + "-" + pad(hh) + pad(mm) + "-" + day.getFullYear() + pad(day.getMonth() + 1) + pad(day.getDate()),
          title: "بدأت مادة " + (s.s || "المذاكرة"),
          body: "٥ دقايق تركيز وخلص حصة",
          atEpochMs: at
        });
      }
    }
    out.sort(function (a, b) { return a.atEpochMs - b.atEpochMs; });
    return out.slice(0, 60);
  }

  var last = "";
  function push() {
    try {
      if (window.__fxSync) { window.__fxSync(true); return; }
      var j = JSON.stringify(build());
      if (j === last) return;
      last = j;
      N.setReminders(j);
    } catch (e) {}
  }
  window.MujtahidSyncReminders = push;

  /* كل تعديل في الجدول يجدول التنبيهات من جديد */
  try {
    if (typeof saveSched === "function") {
      var _save = saveSched;
      saveSched = function () {
        _save.apply(null, arguments);
        setTimeout(push, 60);
      };
    }
  } catch (e) {}

  function hooked() {
    try { localStorage.setItem("ss5:rem", "1"); } catch (e) {}
    try {
      if (typeof showToast === "function") showToast("تمام، هنبهك حتى لو التطبيق مقفول");
    } catch (e) {}
    push();
  }

  function hookBtn() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.getAttribute("data-nhooked")) continue;
      if ((b.textContent || "").indexOf("نبّهني") < 0) continue;
      b.setAttribute("data-nhooked", "1");
      b.onclick = function () {
        var ok = false;
        try { ok = N.hasPermission(); } catch (e) {}
        if (ok) { hooked(); return; }
        try { N.requestPermission(); } catch (e) {}
        try { if (typeof showToast === "function") showToast("وافق على الإذن علشان أقدر أنبهك"); } catch (e) {}
      };
    }
  }

  setTimeout(push, 1200);
  setTimeout(push, 4000);
  setInterval(push, 30 * 60 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) push(); });
  document.addEventListener("mujtahid-permission", function () {
    var ok = false;
    try { ok = N.hasPermission(); } catch (e) {}
    if (ok) hooked(); else push();
  });
  hookBtn();
  setTimeout(hookBtn, 1500);
  setTimeout(hookBtn, 4500);
})();
