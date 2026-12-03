/* قاموس المصطلحات + النطق + البحث عن أي كلمة.
   الصوت: قاموس dictionaryapi → ملفات ويكيميديا → Google TTS → صوت الجهاز. */
(function () {
  "use strict";

  var TERMS = [
    { a: "الزهرة", e: "Flower", p: "فلاور", m: "عضو التكاثر في النبات الزهري." },
    { a: "السداة", e: "Stamen", p: "ستيمن", m: "العضو الذكري في الزهرة." },
    { a: "المتك", e: "Anther", p: "أنثر", m: "الجزء اللي بتتكوّن جواه حبوب اللقاح." },
    { a: "الخيط", e: "Filament", p: "فيلامنت", m: "الساق الصغيرة اللي شايلة المتك." },
    { a: "حبوب اللقاح", e: "Pollen grains", p: "بولن جراينز", m: "حبيبات صغيرة جواها الأمشاج الذكرية." },
    { a: "الميسم", e: "Stigma", p: "ستيجما", m: "سطح لزج في قمة المتاع بيستقبل حبوب اللقاح." },
    { a: "القلم", e: "Style", p: "ستايل", m: "الجزء اللي بين الميسم والمبيض." },
    { a: "المبيض", e: "Ovary", p: "أوفاري", m: "الجزء اللي جواه البويضات، وبعد الإخصاب بيبقى ثمرة." },
    { a: "البويضة", e: "Ovule", p: "أوفيول", m: "جواها الكيس الجنيني، وبعد الإخصاب بتبقى بذرة." },
    { a: "الكيس الجنيني", e: "Embryo sac", p: "إمبريو ساك", m: "المشيج الأنثوي اللي بيتكوّن جوه البويضة." },
    { a: "التلقيح", e: "Pollination", p: "بولينيشِن", m: "انتقال حبة اللقاح من المتك للميسم." },
    { a: "الإخصاب", e: "Fertilization", p: "فيرتيلايزيشِن", m: "اتحاد المشيج الذكري مع المشيج الأنثوي." },
    { a: "الإخصاب المزدوج", e: "Double fertilization", p: "دبل فيرتيلايزيشِن", m: "اندماج مشيجين: واحد مع خلية البيضة والتاني مع النواتين القطبيتين." },
    { a: "الأنبوبة اللقاحية", e: "Pollen tube", p: "بولن تيوب", m: "أنبوبة بتنمو من حبة اللقاح لحد ما توصل للبويضة." },
    { a: "النيوسيلة", e: "Nucellus", p: "نيوسيلس", m: "النسيج اللي حوالين الكيس الجنيني جوه البويضة." },
    { a: "النواتان القطبيتان", e: "Polar nuclei", p: "بولر نيوكلياي", m: "نواتين في وسط الكيس الجنيني، بيعملوا الإندوسبيرم." },
    { a: "خلية البيضة", e: "Egg cell", p: "إيج سيل", m: "المشيج الأنثوي اللي بيتلقح بالمشيج الذكري." },
    { a: "المشيج", e: "Gamete", p: "جاميت", m: "الخلية الجنسية، ذكرية أو أنثوية." },
    { a: "الخلية الأم للأبواغ", e: "Spore mother cell", p: "سبور ماذر سيل", m: "الخلية اللي بتدخل الانقسام الميوزي عشان تطلع الأمشاج." },
    { a: "الانقسام الميوزي", e: "Meiosis", p: "مايوزِس", m: "انقسام بينصّف عدد الكروموسومات." },
    { a: "الانقسام الميتوزي", e: "Mitosis", p: "مايتوزِس", m: "انقسام بيحافظ على عدد الكروموسومات زي ما هو." },
    { a: "الإندوسبيرم", e: "Endosperm", p: "إندوسبرم", m: "الغذاء المخزّن اللي بيغذّي الجنين جوه البذرة." },
    { a: "الفلقة", e: "Cotyledon", p: "كوتيليدون", m: "الورقة الجنينية الأولى جوه البذرة." },
    { a: "الجنين", e: "Embryo", p: "إمبريو", m: "النبات الصغير اللي بيكوّن جوه البذرة." },
    { a: "الثمرة", e: "Fruit", p: "فروت", m: "المبيض بعد الإخصاب، وجواها البذور." },
    { a: "البذرة", e: "Seed", p: "سيد", m: "البويضة بعد الإخصاب، وجواها الجنين." }
  ];

  var CSS = '' +
    '#glsearch,#glq{width:100%;font-family:inherit;font-size:14px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);box-sizing:border-box}' +
    '#glsearch:focus,#glq:focus{outline:none;border-color:var(--brand)}' +
    '.glbtnrow{display:flex;gap:8px;margin-top:10px}' +
    '.glbtnrow .btn{flex:1;margin:0}' +
    '#glres{margin-top:10px}' +
    '.glcard{background:#f7fbf8;border:1px solid #dbe9e0;border-radius:14px;padding:12px 13px}' +
    '.gltop{display:flex;align-items:center;gap:9px}' +
    '.glword{flex:1;font-size:16px;font-weight:800;color:var(--brand);direction:ltr;text-align:right}' +
    '.glar{font-size:15px;font-weight:800;color:#1b2b24;margin-top:8px;line-height:1.6}' +
    '.gldef{font-size:13px;color:var(--muted);margin-top:7px;line-height:1.6;direction:ltr;text-align:right}' +
    '.glpos{display:inline-block;font-size:11px;font-weight:700;color:#6b7f76;background:#eef3ef;border:1px solid #dbe6df;border-radius:7px;padding:1px 7px;margin-inline-end:6px;direction:ltr}' +
    '#glhist{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
    '#glhist button{font-family:inherit;font-size:12px;font-weight:700;color:var(--g1,#0f6b4f);background:#eef3ef;border:1px solid #d7e5dc;border-radius:99px;padding:3px 10px;cursor:pointer;direction:ltr}' +
    '.gl{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:10px;box-shadow:0 1px 6px rgba(11,59,48,.05)}' +
    '.glh{display:flex;align-items:center;gap:8px}' +
    '.gla{font-size:15px;font-weight:800;color:var(--brand);flex:1;line-height:1.4}' +
    '.gle{display:flex;align-items:center;gap:8px;margin-top:4px;flex-wrap:wrap}' +
    '.gle b{font-size:14.5px;color:#1b2b24;direction:ltr}' +
    '.glp{font-size:12.5px;color:#6b7f76;background:#eef3ef;border:1px solid #dbe6df;border-radius:8px;padding:1px 8px}' +
    '.glm{font-size:13px;color:var(--muted);margin-top:7px;line-height:1.6}' +
    '.spk{flex:none;width:38px;height:38px;border-radius:12px;border:1px solid #cfe3d6;background:#f2f8f4;color:var(--brand);display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;transition:transform .12s}' +
    '.spk svg{width:19px;height:19px}' +
    '.spk:active{transform:scale(.94)}' +
    '.spk.on{background:var(--brand);border-color:var(--brand);color:#fff}' +
    '.spk.load{color:transparent}' +
    '.spk.load::after{content:"";position:absolute;width:15px;height:15px;border:2px solid #cfe3d6;border-top-color:var(--brand);border-radius:50%;animation:glspin .7s linear infinite}' +
    '@keyframes glspin{to{transform:rotate(360deg)}}' +
    '#glnote{display:none;margin-top:10px;font-size:12.5px}';

  var CACHE = {}, STOPALL = false;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
  function $(s) { return document.querySelector(s) }
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8.5a5 5 0 010 7"/></svg>';

  function note(msg, ms) {
    var n = $("#glnote"); if (!n) return;
    n.textContent = msg; n.style.display = "block";
    clearTimeout(n._t); n._t = setTimeout(function () { n.style.display = "none" }, ms || 4000);
  }

  /* ---------- مصادر النطق ---------- */
  function dictAudio(w) {
    return fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(w))
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.json() })
      .then(function (j) {
        var arr = Array.isArray(j) ? j : [];
        for (var i = 0; i < arr.length; i++) {
          var ph = (arr[i] && arr[i].phonetics) || [];
          for (var k = 0; k < ph.length; k++) if (ph[k] && ph[k].audio) return ph[k].audio;
        }
        throw new Error("noaudio");
      });
  }
  function commonsAudio(w) {
    var tries = ["File:En-us-" + w + ".ogg", "File:En-uk-" + w + ".ogg", "File:En-" + w + ".ogg"];
    return tries.reduce(function (p, name) {
      return p.catch(function () {
        return fetch("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url&titles=" + encodeURIComponent(name))
          .then(function (r) { return r.json() })
          .then(function (j) {
            var pages = (j.query && j.query.pages) || {};
            for (var k in pages) {
              var ii = pages[k].imageinfo;
              if (ii && ii[0] && ii[0].url) return ii[0].url;
            }
            throw new Error("nofile");
          });
      });
    }, Promise.reject(new Error("start")));
  }
  function gtts(w) {
    return Promise.resolve("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=" + encodeURIComponent(w));
  }

  function playUrl(url, btn) {
    return new Promise(function (res, rej) {
      var a = new Audio();
      try { a.referrerPolicy = "no-referrer" } catch (e) {}
      a.preload = "auto"; a.src = url;
      var done = false;
      function fin(ok) { if (done) return; done = true; btn && btn.classList.remove("on", "load"); ok ? res() : rej(new Error("play")) }
      a.addEventListener("playing", function () { if (btn) { btn.classList.remove("load"); btn.classList.add("on") } });
      a.addEventListener("ended", function () { fin(true) });
      a.addEventListener("error", function () { fin(false) });
      var p = a.play();
      if (p && p.catch) p.catch(function () { fin(false) });
      setTimeout(function () { if (a.readyState === 0) fin(false) }, 9000);
    });
  }

  function speakLocal(w, btn) {
    return new Promise(function (res, rej) {
      try {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) throw new Error("novoice");
        var u = new SpeechSynthesisUtterance(w);
        u.lang = "en-US"; u.rate = 0.9;
        var vs = window.speechSynthesis.getVoices() || [];
        for (var i = 0; i < vs.length; i++) if (/^en/i.test(vs[i].lang)) { u.voice = vs[i]; break }
        u.onstart = function () { btn && (btn.classList.remove("load"), btn.classList.add("on")) };
        u.onend = function () { btn && btn.classList.remove("on", "load"); res() };
        u.onerror = function () { btn && btn.classList.remove("on", "load"); rej(new Error("speech")) };
        window.speechSynthesis.speak(u);
      } catch (e) { rej(e) }
    });
  }

  function say(word, btn) {
    var w = String(word || "").trim();
    if (!w) return Promise.resolve();
    var lw = w.toLowerCase().replace(/[^a-z' -]/g, "").trim() || w.toLowerCase();
    if (btn) { btn.classList.remove("on"); btn.classList.add("load") }
    var chain = function () {
      if (CACHE[lw]) return playUrl(CACHE[lw], btn).then(function () { return true });
      return dictAudio(lw).then(function (u) { CACHE[lw] = u; return playUrl(u, btn) })
        .then(function () { return true })
        .catch(function () {
          return commonsAudio(lw).then(function (u) { CACHE[lw] = u; return playUrl(u, btn) })
            .then(function () { return true })
            .catch(function () {
              return gtts(lw).then(function (u) { return playUrl(u, btn) }).then(function () { return true });
            });
        });
    };
    return chain().catch(function () {
      return speakLocal(w, btn).then(function () { return true }).catch(function () {
        if (btn) btn.classList.remove("on", "load");
        note("مفيش صوت متاح للكلمة دي دلوقتي. اتأكد من النت وجرّب تاني.");
        return false;
      });
    });
  }

  /* ---------- بحث عن أي كلمة ---------- */
  function mymemory(w) {
    return fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(w) + "&langpair=en|ar")
      .then(function (r) { return r.json() })
      .then(function (j) {
        var t = j && j.responseData && j.responseData.translatedText;
        if (!t) throw new Error("no");
        if (/^MYMEMORY WARNING|INVALID/i.test(t)) throw new Error("no");
        return String(t).trim();
      });
  }
  function dictInfo(w) {
    return fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(w))
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.json() })
      .then(function (j) {
        var e = (Array.isArray(j) ? j : [])[0];
        if (!e) throw new Error("no");
        var m = (e.meanings || [])[0] || {};
        var d = (m.definitions || [])[0] || {};
        return { pos: m.partOfSpeech || "", def: d.definition || "", ex: d.example || "" };
      });
  }

  function histGet() { try { var h = JSON.parse(localStorage.getItem("ss5:glhist") || "[]"); return Array.isArray(h) ? h : [] } catch (e) { return [] } }
  function histAdd(w) {
    var h = histGet().filter(function (x) { return x.toLowerCase() !== w.toLowerCase() });
    h.unshift(w); h = h.slice(0, 8);
    try { localStorage.setItem("ss5:glhist", JSON.stringify(h)) } catch (e) {}
    renderHist();
  }
  function renderHist() {
    var box = $("#glhist"); if (!box) return;
    box.innerHTML = "";
    histGet().forEach(function (w) {
      var b = el("button", null, w); b.type = "button";
      b.onclick = function () { $("#glq").value = w; lookup() };
      box.appendChild(b);
    });
  }

  function lookup() {
    var inp = $("#glq"), box = $("#glres");
    var w = String((inp && inp.value) || "").trim().replace(/[^A-Za-z' -]/g, "");
    if (!w) { box.innerHTML = ""; note("اكتب كلمة إنجليزي الأول."); return }
    box.innerHTML = "";
    var card = el("div", "glcard");
    var top = el("div", "gltop");
    top.appendChild(el("div", "glword", w));
    var spk = el("button", "spk"); spk.type = "button"; spk.innerHTML = ICON;
    spk.onclick = function () { say(w, spk) };
    top.appendChild(spk);
    card.appendChild(top);
    var ar = el("div", "glar", "بدوّر على المعنى..."); card.appendChild(ar);
    var def = el("div", "gldef", ""); card.appendChild(def);
    var addBtn = el("button", "btn ghost wide sm", "أضف الكلمة لكلماتي"); addBtn.type = "button";
    addBtn.style.marginTop = "10px"; addBtn.style.display = "none";
    card.appendChild(addBtn);
    box.appendChild(card);
    histAdd(w);

    mymemory(w).then(function (t) { ar.textContent = t }).catch(function () { ar.textContent = "" });
    dictInfo(w).then(function (d) {
      def.innerHTML = "";
      if (d.pos) { var p = el("span", "glpos", d.pos); def.appendChild(p) }
      if (d.def) def.appendChild(document.createTextNode(d.def));
      if (d.ex) { var x = el("div", null, "مثال: " + d.ex); x.style.marginTop = "4px"; def.appendChild(x) }
      addBtn.style.display = "";
    }).catch(function () {
      def.textContent = "";
    });
    setTimeout(function () {
      if (!ar.textContent && !def.textContent) {
        ar.textContent = "مفيش نتيجة للكلمة دي. اتأكد من الكتابة وجرّب تاني.";
      } else if (!ar.textContent) {
        ar.textContent = "(مفيش ترجمة عربي للكلمة دي من السيرفر، بص على التعريف الإنجليزي.)";
      }
    }, 3500);

    addBtn.onclick = function () {
      var vw = document.getElementById("vaw"), vm = document.getElementById("vam");
      if (!vw) { note("مفيش قايمة كلمات في التطبيق."); return }
      try {
        vw.value = w;
        if (vm && !vm.value) vm.value = ar.textContent || def.textContent || "";
        setTab("vocab");
        var add = document.getElementById("vaddbtn");
        if (add) add.click();
        note("الكلمة اتحطت في لغة إنجليزية — دوس حفظ.", 5000);
      } catch (e) { note("مقدرتش أضيف الكلمة.") }
    };
  }

  /* ---------- القاموس الثابت ---------- */
  function matches(t, q) {
    if (!q) return true; q = q.toLowerCase();
    return (t.a + " " + t.e + " " + t.p + " " + t.m).toLowerCase().indexOf(q) >= 0;
  }
  function render(q) {
    var box = $("#gllist"); if (!box) return;
    box.innerHTML = "";
    var list = TERMS.filter(function (t) { return matches(t, q) });
    if (!list.length) { box.appendChild(el("div", "card empty", "مفيش مصطلح بالاسم ده.")); return }
    list.forEach(function (t) {
      var c = el("div", "gl"), h = el("div", "glh");
      h.appendChild(el("span", "gla", t.a));
      var b = el("button", "spk"); b.type = "button"; b.innerHTML = ICON;
      b.setAttribute("aria-label", "انطق " + t.e);
      b.onclick = function (ev) { ev.stopPropagation(); say(t.e, b) };
      h.appendChild(b); c.appendChild(h);
      var le = el("div", "gle");
      le.appendChild(el("b", null, t.e));
      le.appendChild(el("span", "glp", t.p));
      c.appendChild(le);
      c.appendChild(el("div", "glm", t.m));
      box.appendChild(c);
    });
  }
  function playAll() {
    var btn = $("#glplayall"); if (!btn) return;
    if (STOPALL) { STOPALL = false; btn.textContent = "اسمع كل الكلمات"; return }
    STOPALL = true; btn.textContent = "وقّف";
    var list = TERMS.slice(), i = 0;
    (function step() {
      if (!STOPALL || i >= list.length) { STOPALL = false; btn.textContent = "اسمع كل الكلمات"; return }
      var t = list[i++];
      var row = document.querySelectorAll("#gllist .gl")[i - 1];
      var b = row ? row.querySelector(".spk") : null;
      say(t.e, b).then(function () { setTimeout(step, 250) });
    })();
  }

  function build() {
    var host = document.getElementById("s-gloss");
    if (!host || host.getAttribute("data-built")) return;
    host.setAttribute("data-built", "1");
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

    var look = el("div", "card");
    var h1 = el("div", "h2", "دوّر على أي كلمة");
    var s1 = el("small", null, "اكتب كلمة إنجليزي وشوف معناها ونطقها");
    h1.appendChild(document.createTextNode(" ")); h1.appendChild(s1);
    look.appendChild(h1);
    var q = document.createElement("input"); q.id = "glq"; q.type = "search"; q.placeholder = "اكتب كلمة إنجليزي…"; q.setAttribute("dir", "ltr");
    look.appendChild(q);
    var row = el("div", "glbtnrow");
    var go = el("button", "btn wide sm", "دوّر"); go.type = "button";
    row.appendChild(go); look.appendChild(row);
    var hist = el("div"); hist.id = "glhist"; look.appendChild(hist);
    var res = el("div"); res.id = "glres"; look.appendChild(res);
    host.appendChild(look);

    var card = el("div", "card");
    var h2 = el("div", "h2", "قاموس المصطلحات");
    var s2 = el("small", null, "من درس التكاثر في النباتات الزهرية");
    h2.appendChild(document.createTextNode(" ")); h2.appendChild(s2);
    card.appendChild(h2);
    var inp = document.createElement("input"); inp.id = "glsearch"; inp.type = "search"; inp.placeholder = "دوّر في المصطلحات";
    card.appendChild(inp);
    var r2 = el("div", "glbtnrow");
    var all = el("button", "btn wide sm", "اسمع كل الكلمات"); all.id = "glplayall"; all.type = "button";
    r2.appendChild(all); card.appendChild(r2);
    var nt = el("div", "note"); nt.id = "glnote"; card.appendChild(nt);
    host.appendChild(card);

    var list = el("div"); list.id = "gllist"; host.appendChild(list);

    go.onclick = lookup;
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); lookup() } });
    inp.addEventListener("input", function () { render(inp.value.trim()) });
    all.onclick = playAll;
    render(""); renderHist();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  setTimeout(build, 800);
})();
