/* محرر أسئلة الاختبار السريع — للمالك فقط.
   بيقرا البنك من سوبابيز (docs/qbank-v1) وبيحفظ فيه، فالتعديل بيفضل بعد إعادة التثبيت.
   أول مرة بس بياخد الأسئلة المكتوبة في الكود ويعملها حفظ (seed) عشان التعديل يثبت. */
(function () {
  "use strict";

  var DOC = "qbank-v1", CACHE = "ss5:qbank";
  var DB = null, VIEW = { m: "groups", gi: 0, qi: -1 }, ORIG = null, BUSY = false;

  function uid() { return "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(n) { try { return ar(n); } catch (e) { return String(n); } }
  function copyQs(list) {
    return (list || []).map(function (q) {
      return { id: uid(), q: String(q.q || ""), o: (q.o || []).slice(), a: q.a | 0, why: String(q.why || "") };
    });
  }
  /* نسخة من الأسئلة اللي في الكود، قبل أي تعديل */
  function snapshot() {
    if (ORIG) return ORIG;
    var g = [];
    if (typeof QUIZ !== "undefined" && QUIZ) Object.keys(QUIZ).forEach(function (k) {
      g.push({ id: uid(), n: k, qs: copyQs(QUIZ[k]) });
    });
    ORIG = { v: 1, groups: g };
    return ORIG;
  }
  /* نكتب البنك على QUIZ نفسه عشان باقي التطبيق (renderQuizHome / startQuiz) يشتغل زي ما هو */
  function apply() {
    if (!DB || typeof QUIZ === "undefined" || !QUIZ) return;
    Object.keys(QUIZ).forEach(function (k) { delete QUIZ[k]; });
    DB.groups.forEach(function (g) {
      QUIZ[g.n] = (g.qs || []).map(function (q) {
        return { q: q.q, o: (q.o || []).slice(), a: q.a | 0, why: q.why || "" };
      });
    });
    try { if (typeof renderQuizHome === "function") renderQuizHome(); } catch (e) {}
  }
  function cache() { try { S.jset(CACHE, DB); } catch (e) {} }
  /* رسالة واضحة حسب نوع المشكلة */
  function msg(e) {
    var s2 = e && (e.status || 0);
    if (s2 === 401 || s2 === 403) return "محتاج تكون مسجل دخول في التطبيق عشان التعديل يتحفظ على السيرفر. التعديل محفوظ على جهازك دلوقتي.";
    if (e && e.kind === "net") return "مفيش نت. التعديل محفوظ على جهازك وهنحاول نحفظه على السيرفر بعدين.";
    return "السيرفر مردش. التعديل محفوظ على جهازك — دوس «احفظ» تاني لما النت يرجع.";
  }

  function load() {
    var c = null;
    try { c = S.js(CACHE, null); } catch (e) {}
    if (c && c.v === 1 && c.groups && c.groups.length) { DB = c; apply(); }
    return sbGetDoc(DOC).then(function (r) {
      var d = r && r.data;
      if (d && d.v === 1 && d.groups && d.groups.length) {
        DB = d; cache(); apply(); st("الأسئلة متزامنة مع السيرفر", true); return DB;
      }
      /* مفيش حاجة على السيرفر: نحفظ نسخة الكود مرة واحدة */
      DB = DB || snapshot();
      return sbPutDoc(DOC, DB).then(function () { cache(); apply(); st("الأسئلة اتحفظت أول مرة", true); return DB; })
        .catch(function (e) { cache(); apply(); st(msg(e)); return DB; });
    }).catch(function () {
      if (!DB) { DB = snapshot(); apply(); }
      st("مفيش نت دلوقتي — بتشوف آخر نسخة محفوظة على جهازك");
      return DB;
    });
  }
  function save() {
    cache(); apply();
    return sbPutDoc(DOC, DB).then(function () { st("اتحفظ", true); render(); return true; })
      .catch(function (e) { st(msg(e)); render(); return false; });
  }

  /* ---------- الشكل ---------- */
  var host = null, card = null, panel = null, statusEl = null;
  function st(m, ok) { if (!statusEl) return; statusEl.textContent = m || ""; statusEl.className = "mstat" + (ok ? " ok" : ""); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function mount() {
    host = document.getElementById("qhome");
    if (!host || document.getElementById("qbeditcard")) return;
    card = mk("div", "card ownerbox");
    card.id = "qbeditcard";
    var h = mk("div", "h2", "تعديل أسئلة الاختبار السريع");
    var ob = mk("span", "obadge", "للمالك فقط");
    h.appendChild(document.createTextNode(" "));
    h.appendChild(ob);
    card.appendChild(h);
    card.appendChild(mk("div", "fx-note", "تقدر تعدّل أي سؤال أو تمسحه أو تضيف جديد، وتقسمهم على مواد ودروس زي ما تحب."));
    statusEl = mk("div", "mstat");
    statusEl.id = "qbstatus";
    card.appendChild(statusEl);
    var b = mk("button", "btn gold wide sm", "افتح محرر الأسئلة");
    b.type = "button";
    b.onclick = function () { VIEW = { m: "groups", gi: 0, qi: -1 }; card.style.display = "none"; panel.style.display = "block"; render(); panel.scrollIntoView({ block: "start", behavior: "smooth" }); };
    card.appendChild(b);
    var ref = document.getElementById("exbox");
    host.insertBefore(card, ref ? ref.nextSibling : host.firstChild);

    panel = mk("div", "");
    panel.id = "qbpanel";
    panel.style.display = "none";
    host.appendChild(panel);

    card.style.display = (typeof isOwner === "function" && isOwner()) ? "block" : "none";
  }

  function backBtn(txt, fn) {
    var b = mk("button", "btn ghost wide sm", txt);
    b.type = "button"; b.onclick = fn; return b;
  }
  function closeEditor() {
    panel.style.display = "none"; card.style.display = "block";
    try { renderQuizHome(); } catch (e) {}
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function render() {
    if (!panel || !DB) return;
    panel.innerHTML = "";
    var top = mk("div", "card");
    top.appendChild(mk("div", "qmeta", VIEW.m === "groups" ? "محرر الأسئلة" : "محرر الأسئلة"));
    top.appendChild(mk("div", "qtext", VIEW.m === "groups" ? "اختار المادة أو الدرس اللي عايز تعدّل أسئلته." : VIEW.m === "group" ? (DB.groups[VIEW.gi] ? DB.groups[VIEW.gi].n : "") : (VIEW.qi >= 0 ? "تعديل سؤال" : "سؤال جديد")));
    panel.appendChild(top);

    if (VIEW.m === "groups") renderGroups();
    else if (VIEW.m === "group") renderGroup();
    else renderForm();
    try { panel.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
  }

  function renderGroups() {
    var cardG = mk("div", "card");
    DB.groups.forEach(function (g, gi) {
      var b = mk("button", "btn ghost wide sm", g.n + " — " + num((g.qs || []).length) + " سؤال");
      b.type = "button"; b.style.marginTop = "8px"; b.style.textAlign = "right";
      b.onclick = function () { VIEW = { m: "group", gi: gi, qi: -1 }; render(); };
      cardG.appendChild(b);
    });
    var add = mk("button", "btn wide sm", "أضف مادة / درس جديد");
    add.type = "button";
    add.onclick = function () {
      var n = prompt("اسم المادة أو الدرس؟");
      if (n == null) return;
      n = String(n).trim().slice(0, 40);
      if (n.length < 2) return alert("الاسم قصير");
      if (DB.groups.some(function (g) { return g.n === n; })) return alert("الاسم ده موجود");
      DB.groups.push({ id: uid(), n: n, qs: [] });
      save();
    };
    cardG.appendChild(add);
    cardG.appendChild(mk("div", "mstat", "الإجمالي: " + num(DB.groups.reduce(function (s, g) { return s + (g.qs || []).length; }, 0)) + " سؤال في " + num(DB.groups.length) + " مجموعة"));
    cardG.appendChild(mk("div", "mstat", "الحذف بيتم على طول. مفيش تراجع."));
    panel.appendChild(cardG);
    panel.appendChild(backBtn("رجوع للامتحانات", closeEditor));
  }

  function renderGroup() {
    var g = DB.groups[VIEW.gi];
    if (!g) { VIEW = { m: "groups", gi: 0, qi: -1 }; return render(); }
    var host2 = mk("div", "");
    (g.qs || []).forEach(function (q, qi) {
      var c = mk("div", "card qblock");
      c.appendChild(mk("div", "qmeta", "سؤال " + num(qi + 1) + " من " + num(g.qs.length)));
      c.appendChild(mk("div", "qtext", q.q));
      (q.o || []).forEach(function (o, oi) {
        var b = mk("button", "opt" + (oi === q.a ? " ok" : ""), o);
        b.type = "button"; b.disabled = true; c.appendChild(b);
      });
      if (q.why) c.appendChild(mk("div", "fx-note", "ليه؟ " + q.why));
      var row = mk("div", "orow");
      var ed = mk("button", "btn sm", "تعديل");
      ed.type = "button";
      ed.onclick = function () { VIEW = { m: "form", gi: VIEW.gi, qi: qi }; render(); };
      var del = mk("button", "btn ghost sm", "حذف");
      del.type = "button";
      del.onclick = function () {
        if (!confirm("تحذف السؤال ده؟")) return;
        g.qs.splice(qi, 1); save(); VIEW = { m: "group", gi: VIEW.gi, qi: -1 }; render();
      };
      row.appendChild(ed); row.appendChild(del);
      c.appendChild(row);
      host2.appendChild(c);
    });
    if (!(g.qs || []).length) host2.appendChild(mk("div", "card empty", "مفيش أسئلة في المجموعة دي لسه."));
    panel.appendChild(host2);

    var add = mk("button", "btn gold wide sm", "أضف سؤال جديد");
    add.type = "button";
    add.onclick = function () { VIEW = { m: "form", gi: VIEW.gi, qi: -1 }; render(); };
    panel.appendChild(add);
    panel.appendChild(backBtn("رجوع للمواد", function () { VIEW = { m: "groups", gi: 0, qi: -1 }; render(); }));
  }

  function renderForm() {
    var g = DB.groups[VIEW.gi];
    if (!g) { VIEW = { m: "groups", gi: 0, qi: -1 }; return render(); }
    var edit = VIEW.qi >= 0, q = edit ? g.qs[VIEW.qi] : { q: "", o: ["", "", "", ""], a: 0, why: "" };
    if (!edit) q = { q: "", o: ["", "", "", ""], a: 0, why: "" };
    var c = mk("div", "card");
    var err = mk("div", "mserr"); err.id = "qberr"; err.style.display = "none";
    c.appendChild(err);

    c.appendChild(mk("label", "lb", "نص السؤال"));
    var ta = document.createElement("textarea"); ta.rows = 2; ta.maxLength = 300; ta.value = q.q; c.appendChild(ta);

    c.appendChild(mk("label", "lb", "الاختيارات — علّم على الصح"));
    var gname = "qbr" + Date.now(), inputs = [], rads = [];
    for (var i = 0; i < 4; i++) {
      var row = mk("div", "orow");
      var rd = document.createElement("input");
      rd.type = "radio"; rd.name = gname; rd.className = "rad"; rd.value = String(i);
      rd.checked = (i === (q.a | 0));
      rd.setAttribute("aria-label", "الإجابة الصح");
      var inp = document.createElement("input");
      inp.maxLength = 150; inp.placeholder = "الاختيار " + num(i + 1); inp.value = (q.o || [])[i] || "";
      row.appendChild(rd); row.appendChild(inp);
      c.appendChild(row); inputs.push(inp); rads.push(rd);
    }

    c.appendChild(mk("label", "lb", "ليه؟ (اختياري)"));
    var wy = document.createElement("textarea"); wy.rows = 2; wy.maxLength = 300; wy.value = q.why || ""; c.appendChild(wy);

    var saveB = mk("button", "btn wide sm", edit ? "احفظ التعديل" : "أضف السؤال");
    saveB.type = "button";
    saveB.onclick = function () {
      var qt = ta.value.trim();
      if (qt.length < 2) { err.textContent = "اكتب نص السؤال"; err.style.display = "block"; return; }
      var sel = -1; rads.forEach(function (r, k) { if (r.checked) sel = k; });
      if (sel < 0) { err.textContent = "علّم على الإجابة الصح"; err.style.display = "block"; return; }
      var o = [], ci = -1;
      for (var k = 0; k < 4; k++) {
        var t = inputs[k].value.trim();
        if (t) { if (k === sel) ci = o.length; o.push(t); }
        else if (k === sel) { err.textContent = "الإجابة الصح لازم تكون مكتوبة"; err.style.display = "block"; return; }
      }
      if (o.length < 2) { err.textContent = "كل سؤال محتاج اختيارين على الأقل"; err.style.display = "block"; return; }
      var rec = { id: edit ? g.qs[VIEW.qi].id : uid(), q: qt, o: o, a: ci, why: wy.value.trim() };
      if (edit) g.qs[VIEW.qi] = rec; else g.qs.push(rec);
      err.style.display = "none";
      saveB.disabled = true;
      save().then(function () { VIEW = { m: "group", gi: VIEW.gi, qi: -1 }; render(); });
    };
    c.appendChild(saveB);
    panel.appendChild(c);
    panel.appendChild(backBtn("إلغاء", function () { VIEW = { m: "group", gi: VIEW.gi, qi: -1 }; render(); }));
  }

  /* ---------- التشغيل ---------- */
  function init() {
    mount();
    load().then(function () { render(); }).catch(function () { render(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.qbankReload = function () { return load().then(function () { render(); }); };
})();
