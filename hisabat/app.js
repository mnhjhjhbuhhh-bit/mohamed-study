/* حساباتي — دفتر حسابات شخصي (بياناتك على جهازك) */
(function () {
  "use strict";

  var KEY = "hisabaty.v1";
  var CATS = [
    { id: "سلفة", icon: "💵" },
    { id: "قرض", icon: "🤝" },
    { id: "فاتورة", icon: "🧾" },
    { id: "إيجار", icon: "🏠" },
    { id: "أكل", icon: "🍽️" },
    { id: "مواصلات", icon: "🚌" },
    { id: "دراسة", icon: "📚" },
    { id: "صحة", icon: "💊" },
    { id: "هدية", icon: "🎁" },
    { id: "راتب", icon: "💼" },
    { id: "تبرع", icon: "🤲" },
    { id: "تصفية", icon: "✅" },
    { id: "أخرى", icon: "•" }
  ];
  var AV_COLORS = ["#0f6b4f", "#2f6f9f", "#8a6f2c", "#a4523f", "#5b4b8a", "#2b7a78", "#9c5b7a", "#4a6b2f"];

  var state = load();
  var ui = {
    view: "home",
    moves: { dir: "", month: "", cat: "", q: "" },
    peopleQ: "",
    repMonth: monthKey(new Date()),
    editId: null,
    dir: "in",
    personId: null,
    lastDeleted: null
  };

  /* ---------------- native (Android app) storage ----------------
     Inside the APK the page is served from the app's own assets. The native side keeps the
     data in a file in the app's private storage, so nothing depends on browser storage
     surviving; the web build keeps using localStorage. */
  function nativeGet(k) {
    try {
      if (window.HisabatNative && window.HisabatNative.storageGet) return window.HisabatNative.storageGet(k);
    } catch (e) {}
    return null;
  }
  function nativeSet(k, v) {
    try {
      if (window.HisabatNative && window.HisabatNative.storageSet) { window.HisabatNative.storageSet(k, v); return true; }
    } catch (e) {}
    return false;
  }

  /* ---------------- storage ---------------- */
  function load() {
    var base = { v: 1, settings: { name: "", currency: "ج.م", digits: "latin", theme: "auto" }, people: [], tx: [] };
    try {
      var raw = nativeGet(KEY) || localStorage.getItem(KEY);
      if (!raw) return base;
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") return base;
      base.settings = Object.assign(base.settings, d.settings || {});
      base.people = Array.isArray(d.people) ? d.people : [];
      base.tx = Array.isArray(d.tx) ? d.tx.filter(function (t) { return t && t.amount > 0; }) : [];
      return base;
    } catch (e) { return base; }
  }
  function save() {
    var json = JSON.stringify(state);
    if (nativeSet(KEY, json)) return;
    try { localStorage.setItem(KEY, json); }
    catch (e) { toast("مساحة التخزين اتملّت — امسح نسخة قديمة"); }
  }

  /* ---------------- helpers ---------------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function latinDigits(s) {
    return String(s).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (c) {
      var n = c.charCodeAt(0);
      return String(n >= 0x06F0 ? n - 0x06F0 : n - 0x0660);
    });
  }
  function arabicDigits(s) {
    return String(s).replace(/[0-9]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩"[+c]; });
  }
  function fmtNum(n) {
    var v = Math.abs(Number(n) || 0);
    var s = v.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 0 });
    return state.settings.digits === "arabic" ? arabicDigits(s) : s;
  }
  function bdi(sign, n) {
    return '<bdi dir="ltr">' + (sign || "") + fmtNum(n) + "</bdi>";
  }
  function money(n) {
    return bdi(n < 0 ? "−" : "", n) + ' <span class="cur">' + esc(state.settings.currency) + "</span>";
  }
  function parseAmount(v) {
    var s = latinDigits(String(v || "")).replace(/[^\d.]/g, "");
    var parts = s.split(".");
    if (parts.length > 2) s = parts[0] + "." + parts.slice(1).join("");
    var n = parseFloat(s);
    return isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function monthKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1); }
  function todayKey() { return dateKey(new Date()); }
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MONTHS_SHORT = ["ينا", "فبر", "مار", "أبر", "ماي", "يون", "يول", "أغس", "سبت", "أكت", "نوف", "ديس"];
  function monthLabel(mk) {
    var p = mk.split("-");
    return MONTHS[+p[1] - 1] + " " + (+p[0]);
  }
  function dayLabel(dk) {
    var t = todayKey();
    if (dk === t) return "النهاردة";
    var y = new Date(); y.setDate(y.getDate() - 1);
    if (dk === dateKey(y)) return "امبارح";
    var p = dk.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var lbl = +p[2] + " " + MONTHS[+p[1] - 1];
    if (+p[0] !== new Date().getFullYear()) lbl += " " + p[0];
    return lbl;
  }
  function shortDate(dk) {
    var p = dk.split("-");
    return p[2] + "/" + p[1] + (new Date().getFullYear() !== +p[0] ? "/" + p[0].slice(2) : "");
  }
  function personById(id) {
    for (var i = 0; i < state.people.length; i++) if (state.people[i].id === id) return state.people[i];
    return null;
  }
  function avColor(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 9973;
    return AV_COLORS[h % AV_COLORS.length];
  }
  function initial(name) { return (name || "?").trim().charAt(0); }
  function personName(t) {
    var p = personById(t.personId);
    return p ? p.name : "بدون اسم";
  }
  function sortedTx() {
    return state.tx.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }
  function totals() {
    var t = { in: 0, out: 0 };
    state.tx.forEach(function (x) { t[x.dir] += x.amount; });
    t.net = t.in - t.out;
    return t;
  }
  function personNet(pid) {
    var n = 0;
    state.tx.forEach(function (t) { if (t.personId === pid) n += t.dir === "in" ? t.amount : -t.amount; });
    return Math.round(n * 100) / 100;
  }
  function monthTotals(mk) {
    var t = { in: 0, out: 0, n: 0 };
    state.tx.forEach(function (x) {
      if (x.date.slice(0, 7) === mk) { t[x.dir] += x.amount; t.n++; }
    });
    return t;
  }
  function isLate(t) {
    return t.due && t.due < todayKey() && t.dir === "in";
  }

  /* ---------------- toast / confirm ---------------- */
  var toastTimer = null;
  function toast(msg, action) {
    var box = $("toast");
    box.innerHTML = '<span>' + esc(msg) + "</span>";
    if (action) {
      var b = el("button", null, esc(action.label));
      b.onclick = function () { box.hidden = true; action.on(); };
      box.appendChild(b);
    }
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.hidden = true; }, action ? 6000 : 2600);
  }
  function confirmDialog(title, text, okLabel, danger) {
    return new Promise(function (resolve) {
      var ov = el("div", "overlay");
      ov.innerHTML =
        '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grab"></div>' +
        '<div class="sheet-head"><b>' + esc(title) + "</b></div>" +
        '<div class="sheet-body"><p class="muted" style="font-size:13.5px">' + esc(text) + "</p></div>" +
        '<div class="sheet-actions"><button class="btn ' + (danger ? "danger" : "primary") + '" data-ok>' + esc(okLabel) + "</button>" +
        '<button class="btn ghost" data-no>إلغاء</button></div></div>';
      document.body.appendChild(ov);
      function close(v) { ov.remove(); resolve(v); }
      ov.querySelector("[data-ok]").onclick = function () { close(true); };
      ov.querySelector("[data-no]").onclick = function () { close(false); };
      ov.addEventListener("click", function (e) { if (e.target === ov) close(false); });
    });
  }

  /* ---------------- navigation ---------------- */
  function go(view) {
    ui.view = view;
    ["home", "moves", "people", "reports", "settings", "backup"].forEach(function (v) {
      var s = $("view-" + v);
      if (s) s.hidden = v !== view;
    });
    document.querySelectorAll(".tab").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-go") === view);
    });
    if (view === "home") renderHome();
    if (view === "moves") renderMoves();
    if (view === "people") renderPeople();
    if (view === "reports") renderReports();
    if (view === "settings") renderSettings();
    if (view === "backup") renderBackup();
    window.scrollTo(0, 0);
  }

  /* ---------------- render: home ---------------- */
  function renderHome() {
    var t = totals();
    var netEl = $("netAmount");
    netEl.innerHTML = bdi(t.net < 0 ? "−" : "", t.net) + ' <span class="cur">' + esc(state.settings.currency) + "</span>";
    netEl.classList.toggle("neg", t.net < 0);
    $("totalIn").innerHTML = bdi("", t.in);
    $("totalOut").innerHTML = bdi("", t.out);

    var d = new Date();
    $("heroDate").textContent = d.getDate() + " " + MONTHS[d.getMonth()];
    $("brandSub").textContent = state.settings.name ? ("أهلاً " + state.settings.name) : "دفتر حساباتك";

    var mk = monthKey(new Date());
    var m = monthTotals(mk);
    var tot = m.in + m.out;
    var pin = tot ? Math.round((m.in / tot) * 100) : 0;
    $("monthCard").innerHTML =
      '<div class="mc-head"><b>الشهر ده</b><span>' + esc(monthLabel(mk)) + " · " + fmtNum(m.n) + " حركة</span></div>" +
      '<div class="mc-rows">' +
      '<div class="mc-row in"><span class="dot"></span><span class="lbl">ليّا</span><span class="val">' + bdi("", m.in) + "</span></div>" +
      '<div class="mc-row out"><span class="dot"></span><span class="lbl">عليّا</span><span class="val">' + bdi("", m.out) + "</span></div>" +
      "</div>" +
      (tot ? '<div class="mc-bar"><i class="in" style="width:' + pin + '%"></i><i class="out" style="width:' + (100 - pin) + '%"></i></div>' : "");

    var list = $("recentList");
    list.innerHTML = "";
    var recent = sortedTx().slice(0, 5);
    if (!recent.length) {
      list.appendChild(emptyBox(
        "لسه مفيش حركات",
        "ابدأ بسجّل أول حاجة: حد أخد منك فلوس، أو إنت أخدت منه. كل حاجة بتتحسب لوحدها.",
        "سجّل أول حركة"
      ));
      return;
    }
    recent.forEach(function (t) { list.appendChild(txRow(t)); });
  }

  function emptyBox(title, text, btn) {
    var e = el("div", "empty",
      '<div class="em-ic"><svg viewBox="0 0 24 24"><use href="#i-wallet"/></svg></div>' +
      "<b>" + esc(title) + "</b><p>" + esc(text) + "</p>");
    if (btn) {
      var b = el("button", "btn primary", esc(btn));
      b.onclick = function () { openEntry("new", "in"); };
      e.appendChild(b);
    }
    return e;
  }

  function txRow(t) {
    var row = el("button", "row-item");
    row.type = "button";
    var name = personName(t);
    var cat = t.cat || "أخرى";
    var isSettle = cat === "تصفية";
    var sub = (isSettle ? (t.note || "تصفية الرصيد") : cat + (t.note ? " · " + t.note : ""));
    row.innerHTML =
      '<span class="av" style="background:' + avColor(name) + '">' + esc(initial(name)) + "</span>" +
      '<span class="ri-body"><span class="ri-title">' + esc(name) +
      (isLate(t) ? ' <span class="pill late">متأخر</span>' : "") +
      (isSettle ? ' <span class="pill">تصفية</span>' : "") +
      '</span><span class="ri-sub">' + esc(sub) + "</span></span>" +
      '<span class="ri-amt ' + (isSettle ? "settle" : t.dir) + '">' + bdi(t.dir === "in" ? "+" : "−", t.amount) +
      "<small>" + esc(dayLabel(t.date)) + "</small></span>";
    row.setAttribute("data-id", t.id);
    row.onclick = function () { toggleInline(t, row); };
    return row;
  }

  /* ---------------- تعديل الحركة جوه القايمة نفسها (من غير صفحة منفصلة) ---------------- */
  var inline = { id: null, el: null, row: null };

  function txById(id) {
    return state.tx.filter(function (x) { return x.id === id; })[0];
  }

  function closeInline() {
    if (inline.el && inline.el.parentNode) inline.el.parentNode.removeChild(inline.el);
    if (inline.row) inline.row.classList.remove("sel");
    inline = { id: null, el: null, row: null };
  }

  function toggleInline(t, row) {
    if (inline.id === t.id) { closeInline(); return; }
    closeInline();
    var isPay = t.cat === "سداد";
    var mode = isPay ? "pay" : t.dir;
    var ed = el("div", "inline-edit");
    ed.innerHTML =
      '<div class="seg small ie-dir">' +
        '<button type="button" data-d="in"' + (mode === "in" ? ' class="on"' : "") + '>ليّا</button>' +
        '<button type="button" data-d="out"' + (mode === "out" ? ' class="on"' : "") + '>عليّا</button>' +
        '<button type="button" data-d="pay"' + (mode === "pay" ? ' class="on"' : "") + '>دفع</button>' +
      "</div>" +
      '<div class="ie-row">' +
        '<label class="field"><span>المبلغ</span><input class="ie-amount" type="text" inputmode="decimal" value="' + esc(String(t.amount)) + '"></label>' +
        '<label class="field"><span>التاريخ</span><input class="ie-date" type="date" value="' + esc(t.date) + '"></label>' +
      "</div>" +
      '<label class="field"><span>ملاحظة</span><input class="ie-note" type="text" value="' + esc(t.note || "") + '" placeholder="اختياري"></label>' +
      '<div class="ie-actions">' +
        '<button type="button" class="btn primary ie-save">حفظ</button>' +
        '<button type="button" class="btn ghost ie-del">حذف</button>' +
        '<button type="button" class="btn ghost ie-cancel">إلغاء</button>' +
      "</div>";
    row.classList.add("sel");
    row.parentNode.insertBefore(ed, row.nextSibling);
    inline = { id: t.id, el: ed, row: row };

    ed.querySelectorAll(".ie-dir button").forEach(function (b) {
      b.onclick = function () {
        ed.querySelectorAll(".ie-dir button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      };
    });
    ed.querySelector(".ie-save").onclick = function () { saveInline(t, ed); };
    ed.querySelector(".ie-del").onclick = function () { deleteTxById(t.id); };
    ed.querySelector(".ie-cancel").onclick = function () { closeInline(); };
    var amt = ed.querySelector(".ie-amount");
    if (amt) setTimeout(function () { try { amt.focus(); } catch (e) {} }, 80);
  }

  function saveInline(t, ed) {
    var b = ed.querySelector(".ie-dir button.on");
    var mode = b ? b.getAttribute("data-d") : t.dir;
    var amount = parseAmount(ed.querySelector(".ie-amount").value);
    var date = ed.querySelector(".ie-date").value || t.date;
    var note = (ed.querySelector(".ie-note").value || "").trim();
    if (!(amount > 0)) { toast("اكتب مبلغ أكبر من صفر"); return; }
    t.amount = amount;
    t.date = date;
    if (mode === "pay") {
      t.dir = "out"; t.cat = "سداد"; t.partial = true;
      t.note = note || "دفعة جزء";
    } else {
      if (t.cat === "سداد") { t.cat = "أخرى"; delete t.partial; }
      t.dir = mode;
      t.note = note;
    }
    t.updatedAt = Date.now();
    save(); closeInline(); refresh();
    toast("اتعدّلت");
  }

  function deleteTxById(id) {
    var t = txById(id);
    if (!t) return;
    var idx = state.tx.indexOf(t);
    state.tx.splice(idx, 1);
    save(); closeInline(); refresh();
    toast("اتمسحت الحركة", {
      label: "تراجع",
      on: function () { state.tx.splice(idx, 0, t); save(); refresh(); toast("رجعت تاني"); }
    });
  }

  /* من صفحة الشخص: نروح لشاشة الحركات ونفتح نفس السطر */
  function focusTx(id) {
    $("personOverlay").hidden = true;
    ui.personId = null;
    go("moves");
    setTimeout(function () {
      var row = document.querySelector('#movesList .row-item[data-id="' + id + '"]');
      var t = txById(id);
      if (row && t) {
        try { row.scrollIntoView({ block: "center" }); } catch (e) {}
        toggleInline(t, row);
      }
    }, 160);
  }

  /* ---------------- render: moves ---------------- */
  function renderMoves() {
    // months + cats options
    var months = {};
    state.tx.forEach(function (t) { months[t.date.slice(0, 7)] = 1; });
    var mSel = $("movesMonth");
    var mKeys = Object.keys(months).sort().reverse();
    mSel.innerHTML = '<option value="">كل الشهور</option>' + mKeys.map(function (k) {
      return '<option value="' + k + '">' + esc(monthLabel(k)) + "</option>";
    }).join("");
    mSel.value = ui.moves.month || "";

    var cSel = $("movesCat");
    var used = {};
    state.tx.forEach(function (t) { used[t.cat || "أخرى"] = 1; });
    cSel.innerHTML = '<option value="">كل الفئات</option>' + CATS.filter(function (c) { return used[c.id]; })
      .map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.id) + "</option>"; }).join("");
    cSel.value = ui.moves.cat || "";

    var q = (ui.moves.q || "").trim();
    var rows = sortedTx().filter(function (t) {
      if (ui.moves.dir && t.dir !== ui.moves.dir) return false;
      if (ui.moves.month && t.date.slice(0, 7) !== ui.moves.month) return false;
      if (ui.moves.cat && (t.cat || "أخرى") !== ui.moves.cat) return false;
      if (q) {
        var hay = (personName(t) + " " + (t.note || "") + " " + (t.cat || "")).toLowerCase();
        if (hay.indexOf(q.toLowerCase()) < 0) return false;
      }
      return true;
    });

    var s = { in: 0, out: 0 };
    rows.forEach(function (t) { s[t.dir] += t.amount; });
    $("movesSum").innerHTML = rows.length
      ? "<span><b>" + fmtNum(rows.length) + "</b> حركة</span><span>ليّا <b>" + fmtNum(s.in) + "</b></span><span>عليّا <b>" + fmtNum(s.out) + "</b></span>"
      : "";

    var list = $("movesList");
    list.innerHTML = "";
    if (!rows.length) {
      list.appendChild(emptyBox(
        state.tx.length ? "مفيش نتايج للفلتر ده" : "لسه مفيش حركات",
        state.tx.length ? "جرّب تشيل الفلتر أو تدوّر باسم تاني." : "أول ما تسجّل حركة هتلاقيها هنا، مرتبة باليوم.",
        state.tx.length ? null : "سجّل أول حركة"
      ));
      return;
    }
    var lastDay = "";
    rows.forEach(function (t) {
      if (t.date !== lastDay) {
        lastDay = t.date;
        var dayRows = rows.filter(function (x) { return x.date === t.date; });
        var dsum = 0;
        dayRows.forEach(function (x) { dsum += x.dir === "in" ? x.amount : -x.amount; });
        var head = el("div", "day-head");
        head.innerHTML = "<span>" + esc(dayLabel(t.date)) + "</span>" +
          '<span class="dsum">' + bdi(dsum < 0 ? "−" : "+", Math.abs(dsum)) + "</span>";
        list.appendChild(head);
      }
      list.appendChild(txRow(t));
    });
  }

  /* ---------------- render: people ---------------- */
  function renderPeople() {
    var q = (ui.peopleQ || "").trim().toLowerCase();
    var rows = state.people.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) >= 0; })
      .map(function (p) {
        var n = 0, c = 0;
        state.tx.forEach(function (t) { if (t.personId === p.id) { n += t.dir === "in" ? t.amount : -t.amount; c++; } });
        return { p: p, net: Math.round(n * 100) / 100, count: c };
      })
      .sort(function (a, b) { return Math.abs(b.net) - Math.abs(a.net); });

    var list = $("peopleRows");
    list.innerHTML = "";
    if (!rows.length) {
      list.appendChild(emptyBox(
        state.people.length ? "مفيش حد بالاسم ده" : "لسه مضفتش حد",
        state.people.length ? "جرّب تدوّر باسم تاني." : "أول ما تسجّل حركة باسم حد، هيتضاف هنا تلقائي برصيده.",
        state.people.length ? null : "سجّل حركة"
      ));
      return;
    }
    rows.forEach(function (r) {
      var b = el("button", "row-item");
      b.type = "button";
      var netTxt = r.net === 0 ? "متصافي" : bdi(r.net > 0 ? "+" : "−", Math.abs(r.net));
      var cls = r.net > 0 ? "in" : r.net < 0 ? "out" : "";
      b.innerHTML =
        '<span class="av" style="background:' + avColor(r.p.name) + '">' + esc(initial(r.p.name)) + "</span>" +
        '<span class="ri-body"><span class="ri-title">' + esc(r.p.name) + "</span>" +
        '<span class="ri-sub">' + fmtNum(r.count) + " حركة" + (r.net === 0 ? " · متصافي" : r.net > 0 ? " · ليّا" : " · عليّا") + "</span></span>" +
        '<span class="ri-amt ' + cls + '">' + netTxt + "<small>" + esc(state.settings.currency) + "</small></span>";
      b.onclick = function () { openPerson(r.p.id); };
      list.appendChild(b);
    });
  }

  /* ---------------- render: reports ---------------- */
  function renderReports() {
    $("repMonth").textContent = monthLabel(ui.repMonth);
    var m = monthTotals(ui.repMonth);
    var net = m.in - m.out;
    $("repTotals").innerHTML =
      '<h3>ملخص ' + esc(monthLabel(ui.repMonth)) + "</h3>" +
      '<div class="rep-grid">' +
      '<div class="rep-cell in"><span>ليّا</span><b>' + bdi("", m.in) + "</b></div>" +
      '<div class="rep-cell out"><span>عليّا</span><b>' + bdi("", m.out) + "</b></div>" +
      '<div class="rep-cell"><span>الصافي</span><b>' + bdi(net < 0 ? "−" : "", Math.abs(net)) + "</b></div>" +
      '<div class="rep-cell"><span>عدد الحركات</span><b>' + bdi("", m.n) + "</b></div>" +
      "</div>";

    // last 6 months
    var keys = [];
    var base = new Date(ui.repMonth + "-01T00:00:00");
    for (var i = 5; i >= 0; i--) {
      var d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      keys.push(monthKey(d));
    }
    var data = keys.map(function (k) { var t = monthTotals(k); return { k: k, in: t.in, out: t.out }; });
    var max = 1;
    data.forEach(function (d) { max = Math.max(max, d.in, d.out); });
    var bars = $("repBars");
    bars.innerHTML = "";
    data.forEach(function (d) {
      var col = el("div", "bar-col");
      var stack = el("div", "bar-pair");
      var hin = Math.round((d.in / max) * 100), hout = Math.round((d.out / max) * 100);
      stack.title = monthLabel(d.k) + " — ليّا " + fmtNum(d.in) + " · عليّا " + fmtNum(d.out);
      stack.innerHTML = '<i class="bin" style="height:' + hin + '%"></i><i class="bout" style="height:' + hout + '%"></i>';
      var lbl = el("div", "bar-lbl", esc(MONTHS_SHORT[+d.k.split("-")[1] - 1]));
      col.appendChild(stack); col.appendChild(lbl);
      bars.appendChild(col);
    });

    // categories in month
    var byCat = {};
    state.tx.forEach(function (t) {
      if (t.date.slice(0, 7) !== ui.repMonth) return;
      var c = t.cat || "أخرى";
      byCat[c] = byCat[c] || { in: 0, out: 0 };
      byCat[c][t.dir] += t.amount;
    });
    var catRows = Object.keys(byCat).map(function (c) {
      return { c: c, v: byCat[c].in + byCat[c].out, out: byCat[c].out, in: byCat[c].in };
    }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
    var catMax = catRows.length ? catRows[0].v : 1;
    var catBox = $("repCats");
    catBox.innerHTML = catRows.length ? "" : '<p class="muted">مفيش حركات في الشهر ده.</p>';
    catRows.forEach(function (r) {
      var d = el("div", "cat-row",
        '<div class="cr-top"><span>' + esc(r.c) + (r.out > r.in ? " (عليّا)" : "") + "</span><span>" + bdi("", r.v) + "</span></div>" +
        '<div class="cat-track ' + (r.out > r.in ? "o" : "") + '"><i style="width:' + Math.max(3, Math.round((r.v / catMax) * 100)) + '%"></i></div>');
      catBox.appendChild(d);
    });

    // top people overall
    var pp = state.people.map(function (p) { return { p: p, net: personNet(p.id) }; })
      .filter(function (x) { return x.net !== 0; })
      .sort(function (a, b) { return Math.abs(b.net) - Math.abs(a.net); }).slice(0, 5);
    var pBox = $("repPeople");
    pBox.innerHTML = pp.length ? "" : '<p class="muted">مفيش أرصدة مفتوحة.</p>';
    var pMax = pp.length ? Math.abs(pp[0].net) : 1;
    pp.forEach(function (x) {
      var d = el("div", "cat-row",
        '<div class="cr-top"><span>' + esc(x.p.name) + " · " + (x.net > 0 ? "ليّا" : "عليّا") + "</span><span>" +
        bdi(x.net < 0 ? "−" : "", Math.abs(x.net)) + "</span></div>" +
        '<div class="cat-track ' + (x.net < 0 ? "o" : "") + '"><i style="width:' + Math.max(3, Math.round((Math.abs(x.net) / pMax) * 100)) + '%"></i></div>');
      pBox.appendChild(d);
    });
  }

  /* ---------------- render: settings ---------------- */
  function renderSettings() {
    $("setName").value = state.settings.name || "";
    $("setCurrency").value = state.settings.currency || "ج.م";
    document.querySelectorAll("#setDigits button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-digits") === (state.settings.digits || "latin"));
    });
    document.querySelectorAll("#setTheme button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-theme") === (state.settings.theme || "auto"));
    });
    $("entryCur").textContent = "(" + (state.settings.currency || "ج.م") + ")";
  }

  /* ---------------- entry sheet ---------------- */
  function buildCatChips(selected) {
    var box = $("entryCats");
    box.innerHTML = "";
    CATS.forEach(function (c) {
      var b = el("button", "chip" + (c.id === selected ? " on" : ""), esc(c.id));
      b.type = "button";
      b.onclick = function () {
        box.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      };
      box.appendChild(b);
    });
  }
  function setDir(dir) {
    ui.dir = dir;
    document.querySelectorAll("#entryDir button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-dir") === dir);
    });
    var ttl = $("entryTitle");
    if (ttl && !ui.editId) ttl.textContent = dir === "pay" ? "دفعة جديدة" : "حركة جديدة";
    var cf = $("entryCatField");
    if (cf) cf.hidden = dir === "pay";
  }
  function fillPeopleOptions() {
    var dl = $("peopleOptions");
    dl.innerHTML = state.people.map(function (p) { return '<option value="' + esc(p.name) + '"></option>'; }).join("");
  }

  function openEntry(mode, dir, id) {
    ui.editId = mode === "edit" ? id : null;
    ui.dir = dir || "in";
    var t = ui.editId ? state.tx.filter(function (x) { return x.id === ui.editId; })[0] : null;
    $("entryTitle").textContent = t ? "تعديل الحركة" : (ui.dir === "pay" ? "دفعة جديدة" : "حركة جديدة");
    setDir(t ? (t.cat === "سداد" ? "pay" : t.dir) : ui.dir);
    fillPeopleOptions();
    renderRecentPeople(t ? personName(t) : "");
    $("entryPerson").value = t ? personName(t) : "";
    $("entryAmount").value = t ? String(t.amount) : "";
    $("entryDate").value = t ? t.date : todayKey();
    $("entryDue").value = t && t.due ? t.due : "";
    $("entryNote").value = t && t.note ? t.note : "";
    $("entryCur").textContent = "(" + (state.settings.currency || "ج.م") + ")";
    buildCatChips(t ? (t.cat || "أخرى") : "سلفة");
    $("entryDelete").hidden = !t;
    $("entryOverlay").hidden = false;
    setTimeout(function () { $("entryPerson").focus(); }, 120);
  }
  function closeEntry() { $("entryOverlay").hidden = true; ui.editId = null; }

  function renderRecentPeople(current) {
    var box = $("recentPeople");
    if (!box) return;
    var recent = [];
    sortedTx().forEach(function (t) {
      var n = personName(t);
      if (n && n !== current && recent.indexOf(n) < 0) recent.push(n);
    });
    recent = recent.slice(0, 6);
    box.innerHTML = "";
    if (!recent.length) return;
    recent.forEach(function (n) {
      var b = el("button", "chip", esc(n));
      b.type = "button";
      b.onclick = function () { $("entryPerson").value = n; $("entryAmount").focus(); };
      box.appendChild(b);
    });
  }

  /* ذكر بيتقال كل مرة يتضاف شخص جديد، بالتناوب، ومحفوظ مع الإعدادات */
  var DHIKR = ["صلى على النبي", "الحمد لله", "سبحان الله", "استغفر الله"];
  function dhikrForNewPerson() {
    var i = (parseInt(state.settings.dhikrIndex, 10) || 0) % DHIKR.length;
    state.settings.dhikrIndex = (i + 1) % DHIKR.length;
    save();
    setTimeout(function () { toast(DHIKR[i]); }, 900);
  }

  function saveEntry() {
    var name = ($("entryPerson").value || "").trim().replace(/\s+/g, " ");
    var amount = parseAmount($("entryAmount").value);
    var date = $("entryDate").value || todayKey();
    var due = $("entryDue").value || "";
    var note = ($("entryNote").value || "").trim();
    var catEl = $("entryCats").querySelector(".chip.on");
    var cat = catEl ? catEl.textContent : "أخرى";

    if (!name) { toast("اكتب اسم الشخص"); $("entryPerson").focus(); return; }
    if (!(amount > 0)) { toast("اكتب مبلغ أكبر من صفر"); $("entryAmount").focus(); return; }

    var p = state.people.filter(function (x) { return x.name.trim().toLowerCase() === name.toLowerCase(); })[0];
    var addedPerson = false;
    if (!p) {
      p = { id: uid(), name: name, createdAt: Date.now() };
      state.people.push(p);
      addedPerson = true;
    }
    /* «دفع»: سداد من الشخص — بيتسجّل في الاتجاه اللي بيقرّب الرصيد من الصفر */
    var isPay = ui.dir === "pay";
    var netNow = personNet(p.id);
    var dir = isPay ? (netNow >= 0 ? "out" : "in") : ui.dir;
    var catF = isPay ? "سداد" : cat;
    var dueNow = Math.abs(netNow);
    var partial = isPay && dueNow > 0 && amount < dueNow;
    var noteF = note || (isPay ? (partial ? "دفعة جزء" : "سداد كامل") : "");
    if (ui.editId) {
      var t = state.tx.filter(function (x) { return x.id === ui.editId; })[0];
      if (t) {
        t.personId = p.id; t.dir = dir; t.amount = amount; t.date = date;
        t.due = due; t.note = noteF; t.cat = catF; t.updatedAt = Date.now();
        if (isPay) t.partial = partial;
        if (voice.entry) { t.voice = voice.entry.data; t.voiceDur = voice.entry.dur; }
      }
    } else {
      var nt = {
        id: uid(), personId: p.id, dir: dir, amount: amount, date: date,
        due: due, note: noteF, cat: catF, createdAt: Date.now(),
        voice: voice.entry ? voice.entry.data : null, voiceDur: voice.entry ? voice.entry.dur : 0
      };
      if (isPay) nt.partial = partial;
      state.tx.push(nt);
    }
    save();
    var wasEdit = !!ui.editId;
    closeEntry();
    if (isPay && !wasEdit) {
      var rest = Math.max(0, Math.round((dueNow - amount) * 100) / 100);
      toast(rest > 0
        ? "اتسجلت الدفعة — الباقي " + fmtNum(rest) + " " + state.settings.currency
        : "اتسجلت دفعة كاملة — الحساب مصفّى");
    } else {
      toast(wasEdit ? "اتعدّلت" : "اتسجلت");
    }
    voice.entry = null; renderVoiceChip("entry");
    if (addedPerson) dhikrForNewPerson();
    refresh();
    if (ui.personId) openPerson(ui.personId, true);
  }

  function deleteEntry() {
    if (!ui.editId) return;
    var id = ui.editId;
    var t = state.tx.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var idx = state.tx.indexOf(t);
    state.tx.splice(idx, 1);
    save(); closeEntry(); refresh();
    toast("اتمسحت الحركة", {
      label: "تراجع",
      on: function () { state.tx.splice(idx, 0, t); save(); refresh(); toast("رجعت تاني"); }
    });
  }

  /* ---------------- person sheet ---------------- */
  function openPerson(pid, keepOpen) {
    ui.personId = pid;
    var p = personById(pid);
    if (!p) return;
    var net = personNet(pid);
    var tIn = 0, tOut = 0, list = [];
    state.tx.forEach(function (t) {
      if (t.personId !== pid) return;
      list.push(t);
      if (t.dir === "in") tIn += t.amount; else tOut += t.amount;
    });
    $("personName").textContent = p.name;
    $("personHero").innerHTML =
      '<div class="ph-top"><span class="av">' + esc(initial(p.name)) + "</span>" +
      '<div><div class="ph-name">' + esc(p.name) + "</div>" +
      '<div class="ph-sub">' + fmtNum(list.length) + " حركة</div></div></div>" +
      '<div class="ph-net">' + (net === 0 ? "متصافي" : bdi(net > 0 ? "+" : "−", Math.abs(net))) +
      (net === 0 ? "" : ' <span style="font-size:14px;opacity:.85">' + esc(state.settings.currency) + "</span>") + "</div>" +
      '<div class="ph-cap">' + (net === 0 ? "الحساب متصافي" : net > 0 ? "الباقي عليه" : "الباقي ليّا") + "</div>";

    var box = $("personTx");
    box.innerHTML = "";
    var rows = list.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!rows.length) box.innerHTML = '<p class="muted">مفيش حركات.</p>';
    rows.forEach(function (t) {
      var r = el("button", "row-item");
      r.type = "button";
      r.innerHTML =
        '<span class="av" style="background:' + (t.cat === "تصفية" ? "var(--muted)" : (t.dir === "in" ? "var(--in)" : "var(--out)")) + '">' +
        '<svg viewBox="0 0 24 24" style="width:16px;height:16px"><use href="#i-' + t.dir + '"/></svg></span>' +
        '<span class="ri-body"><span class="ri-title">' + esc(t.cat === "تصفية" ? "تصفية الحساب" : (t.cat === "سداد" ? (t.partial ? "دفعة (جزء)" : "دفعة (سداد كامل)") : (t.cat || "أخرى"))) +
        (isLate(t) ? ' <span class="pill late">متأخر</span>' : "") + "</span>" +
        '<span class="ri-sub">' + esc(dayLabel(t.date)) + (t.note ? " · " + esc(t.note) : "") + "</span></span>" +
        '<span class="ri-amt ' + (t.cat === "تصفية" ? "settle" : t.dir) + '">' + bdi(t.dir === "in" ? "+" : "−", t.amount) + "</span>";
      r.setAttribute("data-id", t.id);
      r.onclick = function () { focusTx(t.id); };
      if (t.voice) {
        var play = el("span", "voice-play", "▶ " + fmtDur(t.voiceDur || 0));
        play.setAttribute("role", "button");
        play.style.cssText = "font-size:12px;color:#0b3b30;border:1px solid #d9d2c2;border-radius:8px;padding:2px 8px;margin-inline-start:6px";
        play.onclick = function (ev) { ev.stopPropagation(); try { new Audio(t.voice).play(); } catch (e) {} };
        r.querySelector(".ri-body").appendChild(play);
      }
      box.appendChild(r);
    });

    $("personPay").hidden = net === 0;
    $("personPay").textContent = net > 0 ? "دفع (هو دفع لك)" : "دفع (إنت دفعت له)";
    $("personSettle").hidden = net === 0;
    $("personOverlay").hidden = false;
  }

  /* ---------------- ملاحظة صوتية ---------------- */
  var micIcon = '<svg viewBox="0 0 24 24"><use href="#i-mic"/></svg>';
  var voice = { entry: null, pay: null };
  var recState = { mr: null, chunks: [], started: 0, key: null, timer: null, stream: null };

  function voiceSupported() {
    return !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }
  function fmtDur(s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }

  function renderVoiceChip(key) {
    var box = $(key === "pay" ? "payVoice" : "entryVoice");
    var v = voice[key];
    if (!box) return;
    if (!v) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML = '<button type="button" data-play>▶ اسمع (' + fmtDur(v.dur) + ')</button><button type="button" data-del>امسح</button>';
    box.querySelector("[data-play]").onclick = function () { try { new Audio(v.data).play(); } catch (e) {} };
    box.querySelector("[data-del]").onclick = function () { voice[key] = null; renderVoiceChip(key); };
  }

  function toggleRec(key) {
    var btn = $(key === "pay" ? "payMic" : "entryMic");
    if (recState.mr) { stopRec(); return; }
    if (!voiceSupported()) { toast("التسجيل مش متاح على المتصفح ده"); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mr = new MediaRecorder(stream);
      recState = { mr: mr, chunks: [], started: Date.now(), key: key, stream: stream, timer: null };
      mr.ondataavailable = function (e) { if (e.data && e.data.size) recState.chunks.push(e.data); };
      mr.onstop = function () {
        var dur = Math.max(1, Math.round((Date.now() - recState.started) / 1000));
        var k = recState.key;
        var blob = new Blob(recState.chunks, { type: "audio/webm" });
        var reader = new FileReader();
        reader.onload = function () { voice[k] = { data: String(reader.result), dur: dur }; renderVoiceChip(k); };
        reader.readAsDataURL(blob);
        try { recState.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        clearInterval(recState.timer);
        btn.classList.remove("rec");
        btn.innerHTML = micIcon;
        recState = { mr: null, chunks: [], started: 0, key: null, timer: null, stream: null };
      };
      mr.start();
      btn.classList.add("rec");
      recState.timer = setInterval(function () {
        var s = Math.round((Date.now() - recState.started) / 1000);
        btn.innerHTML = '<span style="font-size:11px;font-weight:700">' + s + 'ث</span>';
      }, 500);
    }).catch(function () { toast("محتاج إذن المايك للتسجيل"); });
  }
  function stopRec() { try { if (recState.mr && recState.mr.state !== "inactive") recState.mr.stop(); } catch (e) {} }

  /* ---------------- الدفعات (سداد جزء أو كل) ---------------- */
  function outstanding(pid) { return Math.abs(personNet(pid)); }

  function openPay() {
    var pid = ui.personId;
    var p = personById(pid);
    if (!p) return;
    var due = outstanding(pid);
    if (due <= 0) { toast("مفيش رصيد مستحق على " + p.name); return; }
    var net = personNet(pid);
    $("payTitle").textContent = (net > 0 ? "دفعة من " : "دفعة لـ ") + p.name;
    $("payInfo").textContent = (net > 0 ? "عليه لك" : "ليه عندك") + " " + fmtNum(due) + " " + state.settings.currency;
    $("payAmount").value = String(due);
    $("payDate").value = todayKey();
    $("payNote").value = "";
    updatePayPreview();
    $("payOverlay").hidden = false;
  }

  function updatePayPreview() {
    var pid = ui.personId;
    var due = outstanding(pid);
    var amount = parseAmount($("payAmount").value);
    var box = $("payPreview");
    if (!(amount > 0)) { box.textContent = "اكتب المبلغ اللي اتدفع."; return; }
    if (amount > due) {
      box.textContent = "المبلغ أكبر من المتبقي (" + fmtNum(due) + " " + state.settings.currency + ") — هيتحسب سداد كامل والباقي صفر.";
      return;
    }
    var rest = due - amount;
    box.textContent = rest === 0
      ? "دي دفعة كاملة — الباقي هيبقى صفر."
      : "الباقي بعد الدفعة: " + fmtNum(rest) + " " + state.settings.currency;
  }

  function savePay() {
    var pid = ui.personId;
    var p = personById(pid);
    if (!p) return;
    var due = outstanding(pid);
    var amount = parseAmount($("payAmount").value);
    var date = $("payDate").value || todayKey();
    var note = ($("payNote").value || "").trim();
    if (!(amount > 0)) { toast("اكتب مبلغ أكبر من صفر"); return; }
    var net = personNet(pid);
    var full = amount >= due;
    var paid = Math.min(amount, due);
    state.tx.push({
      id: uid(), personId: pid, dir: net > 0 ? "out" : "in", amount: paid, date: date,
      cat: "سداد", note: note || (full ? "سداد كامل" : "دفعة جزء"),
      partial: !full, createdAt: Date.now(),
      voice: voice.pay ? voice.pay.data : null, voiceDur: voice.pay ? voice.pay.dur : 0
    });
    save();
    $("payOverlay").hidden = true;
    voice.pay = null; renderVoiceChip("pay");
    refresh();
    openPerson(pid, true);
    var rest = due - paid;
    toast(full ? "اتسجلت دفعة كاملة — الحساب بقى مصفّى" : "اتسجلت الدفعة — الباقي " + fmtNum(rest) + " " + state.settings.currency);
  }

  function settlePerson() {
    var pid = ui.personId;
    var net = personNet(pid);
    if (net === 0) return;
    state.tx.push({
      id: uid(), personId: pid, dir: net > 0 ? "out" : "in", amount: Math.abs(net),
      date: todayKey(), cat: "تصفية", note: "تصفية الرصيد", createdAt: Date.now()
    });
    save(); refresh(); openPerson(pid, true);
    toast("تم الحساب — الرصيد بقى صفر");
  }

  async function deletePerson() {
    var pid = ui.personId;
    var p = personById(pid);
    if (!p) return;
    var ok = await confirmDialog("حذف " + p.name, "هيتحذف الشخص وكل حركاته (" + state.tx.filter(function (t) { return t.personId === pid; }).length + " حركة). مش هينفع نرجّعهم.", "احذف", true);
    if (!ok) return;
    state.tx = state.tx.filter(function (t) { return t.personId !== pid; });
    state.people = state.people.filter(function (x) { return x.id !== pid; });
    save();
    $("personOverlay").hidden = true;
    ui.personId = null;
    refresh();
    toast("اتحذف");
  }

  /* ---------------- backup ---------------- */
  function download(filename, text, mime) {
    // in the Android app the page is served from the APK's own assets: write the file
    // through the native bridge so it lands in the phone's Downloads folder
    if (window.HisabatNative && window.HisabatNative.saveFile) {
      try { window.HisabatNative.saveFile(filename, text, mime || "application/json"); return; } catch (e) {}
    }
    var blob = new Blob([text], { type: mime || "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function stamp() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function exportJson() {
    if (!state.tx.length && !state.people.length) { toast("مفيش بيانات تتصدّر"); return; }
    download("hisabaty-" + stamp() + ".json", JSON.stringify({ app: "hisabaty", v: 1, exportedAt: new Date().toISOString(), data: state }, null, 2));
    state.settings.lastBackup = new Date().toISOString();
    save();
    if (ui.view === "backup") renderBackup();
    toast("النسخة اتنزلت على جهازك");
  }
  function exportCsv() {
    if (!state.tx.length) { toast("مفيش حركات تتصدّر"); return; }
    var rows = [["التاريخ", "الشخص", "النوع", "المبلغ", "الفئة", "ملاحظة", "موعد السداد"]];
    sortedTx().forEach(function (t) {
      rows.push([t.date, personName(t), t.dir === "in" ? "ليّا" : "عليّا", t.amount, t.cat || "", t.note || "", t.due || ""]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\r\n");
    download("hisabaty-" + stamp() + ".csv", "\uFEFF" + csv, "text/csv;charset=utf-8");
    toast("الجدول اتنزل — بيفتح على Excel");
  }
  function shareSummary() {
    var t = totals();
    var txt = "حساباتي — ملخص " + dayLabel(todayKey()) + "\n" +
      "ليّا: " + fmtNum(t.in) + " " + state.settings.currency + "\n" +
      "عليّا: " + fmtNum(t.out) + " " + state.settings.currency + "\n" +
      "الصافي: " + (t.net < 0 ? "−" : "") + fmtNum(t.net) + " " + state.settings.currency;
    if (navigator.share) {
      navigator.share({ title: "حساباتي", text: txt }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(function () { toast("الملخص اتنسخ"); }, function () { toast("مش قادر أنسخ"); });
    } else { toast("المشاركة مش متاحة على المتصفح ده"); }
  }
  function importJson(file) {
    var reader = new FileReader();
    reader.onload = async function () {
      try {
        var d = JSON.parse(String(reader.result));
        var data = d && d.data ? d.data : d;
        if (!data || !Array.isArray(data.tx) || !Array.isArray(data.people)) throw new Error("bad");
        var ok = await confirmDialog(
          "استيراد نسخة",
          "فيها " + data.tx.length + " حركة و" + data.people.length + " شخص. هتستبدل البيانات اللي على الجهاز دلوقتي.",
          "استورد", false
        );
        if (!ok) return;
        state.people = data.people;
        state.tx = data.tx.filter(function (t) { return t && t.amount > 0; });
        if (data.settings) state.settings = Object.assign(state.settings, data.settings);
        save(); applyTheme(); refresh();
        toast("اتستوردت بنجاح");
      } catch (e) {
        toast("الملف مش نسخة صحيحة من حساباتي");
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- render: backup ---------------- */
  function renderBackup() {
    var when = state.settings.lastBackup ? dayLabel(state.settings.lastBackup.slice(0, 10)) : "لسه ما نزّلتش نسخة";
    var line = "آخر نسخة: " + when + " · الحركات: " + state.tx.length + " · الأشخاص: " + state.people.length;
    var big = $("backupState"); if (big) big.textContent = line;
    var mini = $("backupStateMini"); if (mini) mini.textContent = line;
  }

  /* ---------------- theme ---------------- */
  function applyTheme() {
    var mode = state.settings.theme || "auto";
    var dark = mode === "dark" || (mode === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c1411" : "#0b3b30");
    var btn = $("themeBtn");
    if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24"><use href="#' + (dark ? "i-sun" : "i-moon") + '"/></svg>';
  }

  /* ---------------- refresh ---------------- */
  function refresh() {
    if (ui.view === "home") renderHome();
    if (ui.view === "moves") renderMoves();
    if (ui.view === "people") renderPeople();
    if (ui.view === "reports") renderReports();
    if (ui.view === "settings") renderSettings();
  }

  /* ---------------- wiring ---------------- */
  function wire() {
    document.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { go(b.getAttribute("data-go")); });
    });
    document.querySelectorAll("[data-quick]").forEach(function (b) {
      b.addEventListener("click", function () { openEntry("new", b.getAttribute("data-quick")); });
    });
    $("topAdd").addEventListener("click", function () { openEntry("new", "in"); });
    $("themeBtn").addEventListener("click", function () {
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      state.settings.theme = isDark ? "light" : "dark";
      save(); applyTheme(); renderSettings();
    });

    // entry sheet
    $("entryClose").addEventListener("click", closeEntry);
    $("entryOverlay").addEventListener("click", function (e) { if (e.target === $("entryOverlay")) closeEntry(); });
    document.querySelectorAll("#entryDir button").forEach(function (b) {
      b.addEventListener("click", function () { setDir(b.getAttribute("data-dir")); });
    });
    $("entrySave").addEventListener("click", saveEntry);
    $("personPay").addEventListener("click", openPay);
    $("payClose").addEventListener("click", function () { $("payOverlay").hidden = true; });
    $("payCancel").addEventListener("click", function () { $("payOverlay").hidden = true; });
    $("paySave").addEventListener("click", savePay);
    $("payAmount").addEventListener("input", updatePayPreview);
    $("entryMic").addEventListener("click", function () { toggleRec("entry"); });
    $("payMic").addEventListener("click", function () { toggleRec("pay"); });
    $("entryDelete").addEventListener("click", deleteEntry);
    $("entryAmount").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); saveEntry(); } });
    $("entryPerson").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("entryAmount").focus(); } });

    // person sheet
    $("personClose").addEventListener("click", function () { $("personOverlay").hidden = true; ui.personId = null; refresh(); });
    $("personOverlay").addEventListener("click", function (e) { if (e.target === $("personOverlay")) { $("personOverlay").hidden = true; ui.personId = null; refresh(); } });
    $("personAdd").addEventListener("click", function () {
      var p = personById(ui.personId);
      $("personOverlay").hidden = true;
      openEntry("new", "in");
      if (p) $("entryPerson").value = p.name;
    });
    $("personSettle").addEventListener("click", settlePerson);
    $("personDelete").addEventListener("click", deletePerson);

    // moves filters
    $("movesSearch").addEventListener("input", function (e) { ui.moves.q = e.target.value; renderMoves(); });
    document.querySelectorAll("#movesDir .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.moves.dir = b.getAttribute("data-dir");
        document.querySelectorAll("#movesDir .chip").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        renderMoves();
      });
    });
    $("movesMonth").addEventListener("change", function (e) { ui.moves.month = e.target.value; renderMoves(); });
    $("movesCat").addEventListener("change", function (e) { ui.moves.cat = e.target.value; renderMoves(); });

    // people
    $("peopleSearch").addEventListener("input", function (e) { ui.peopleQ = e.target.value; renderPeople(); });
    $("addPersonBtn").addEventListener("click", function () { openEntry("new", "in"); });

    // reports
    $("repPrev").addEventListener("click", function () { shiftMonth(-1); });
    $("repNext").addEventListener("click", function () { shiftMonth(1); });

    // settings
    $("setName").addEventListener("input", function (e) { state.settings.name = e.target.value.trim(); save(); $("brandSub").textContent = state.settings.name ? "أهلاً " + state.settings.name : "دفتر حساباتك"; });
    $("setCurrency").addEventListener("change", function (e) { state.settings.currency = e.target.value; save(); $("entryCur").textContent = "(" + e.target.value + ")"; refresh(); });
    document.querySelectorAll("#setDigits button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.settings.digits = b.getAttribute("data-digits"); save(); renderSettings(); refresh();
      });
    });
    document.querySelectorAll("#setTheme button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.settings.theme = b.getAttribute("data-theme"); save(); applyTheme(); renderSettings();
      });
    });
    $("exportBtn").addEventListener("click", exportJson);
    $("csvBtn").addEventListener("click", exportCsv);
    $("shareBtn").addEventListener("click", shareSummary);
    $("importBtn").addEventListener("click", function () { $("importFile").click(); });
    $("importFile").addEventListener("change", function (e) {
      if (e.target.files && e.target.files[0]) importJson(e.target.files[0]);
      e.target.value = "";
    });
    $("clearBtn").addEventListener("click", async function () {
      var ok = await confirmDialog("مسح كل البيانات", "هتتمسح كل الحركات والأشخاص من على الجهاز. مفيش رجوع. متأكد؟", "امسح كل حاجة", true);
      if (!ok) return;
      state.tx = []; state.people = [];
      save(); refresh();
      toast("اتمسحت كل البيانات");
    });

    if (window.matchMedia) {
      try {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
          if ((state.settings.theme || "auto") === "auto") applyTheme();
        });
      } catch (e) {}
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!$("entryOverlay").hidden) closeEntry();
        if (!$("personOverlay").hidden) { $("personOverlay").hidden = true; ui.personId = null; refresh(); }
      }
    });
  }
  function shiftMonth(delta) {
    var p = ui.repMonth.split("-");
    var d = new Date(+p[0], +p[1] - 1 + delta, 1);
    ui.repMonth = monthKey(d);
    renderReports();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    applyTheme();
    wire();
    go("home");
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
