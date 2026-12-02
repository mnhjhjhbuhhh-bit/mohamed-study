/* قاموس مجتهد: بحث عن أي كلمة إنجليزية — معنى إنجليزي + ترجمة عربية + جملة مثال.
   ملف مستقل عن باقي التطبيق: مش بيلمس تسجيل الدخول ولا الكلمات المحفوظة. */
(function(){
var CACHE_KEY="ss5:dict",MAX=300,BOX=null;
function $(id){return document.getElementById(id)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function cacheAll(){try{return JSON.parse(localStorage.getItem(CACHE_KEY)||"{}")}catch(e){return {}}}
function cacheGet(w){return cacheAll()[w]||null}
function cacheSet(w,v){
 var a=cacheAll();v.t=Date.now();a[w]=v;
 var ks=Object.keys(a);
 if(ks.length>MAX){ks.sort(function(x,y){return (a[x].t||0)-(a[y].t||0)}).slice(0,ks.length-MAX).forEach(function(k){delete a[k]})}
 try{localStorage.setItem(CACHE_KEY,JSON.stringify(a))}catch(e){}
}
function j(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json()})}
function strip(h){return String(h||"").replace(/<[^>]*>/g," ").replace(/&[a-z#0-9]+;/gi," ").replace(/\s+/g," ").trim()}
function clean(w){return String(w||"").trim().toLowerCase().replace(/[^a-z' -]/g,"").replace(/\s+/g," ").slice(0,40)}
function datamuse(w){
 return j("https://api.datamuse.com/words?sp="+encodeURIComponent(w)+"&md=dp&max=5").then(function(list){
  var rows=list||[],row=rows.filter(function(x){return String(x.word||"").toLowerCase()===w})[0]||rows[0];
  if(!row||!row.defs||!row.defs.length)return null;
  return row.defs.slice(0,4).map(function(d){var i=d.indexOf("\t");return {pos:i>0?d.slice(0,i):"",d:strip(i>0?d.slice(i+1):d)}});
 });
}
function wiktionary(w){
 return j("https://en.wiktionary.org/api/rest_v1/page/definition/"+encodeURIComponent(w)).then(function(o){
  var en=(o&&o.en)||[],out=[],ex=null;
  en.forEach(function(e){(e.definitions||[]).forEach(function(d){
   var t=strip(d.definition);
   if(t&&t.length>3&&out.length<4)out.push({pos:e.partOfSpeech||"",d:t});
   if(!ex){
    var xs=d.examples||d.parsedExamples||[];
    for(var i=0;i<xs.length;i++){
     var x=xs[i]&&(xs[i].example||xs[i].text||xs[i]);
     var tt=strip(typeof x==="string"?x:"");
     if(tt&&tt.length>8&&tt.length<160){ex=tt;break}
    }
   }
  })});
  return (out.length||ex)?{list:out,ex:ex}:null;
 });
}
function gtx(w,sl,tl){
 return j("https://translate.googleapis.com/translate_a/single?client=gtx&sl="+(sl||"en")+"&tl="+(tl||"ar")+"&dt=t&q="+encodeURIComponent(w)).then(function(o){
  var t=((o&&o[0])||[]).map(function(p){return (p&&p[0])||""}).join("").trim();
  return t||null;
 });
}
function mymem(w){
 return j("https://api.mymemory.translated.net/get?q="+encodeURIComponent(w)+"&langpair=en|ar").then(function(o){
  var t=String((o&&o.responseData&&o.responseData.translatedText)||"").trim();
  if(!t||/^MYMEMORY WARNING/i.test(t)||/^PLEASE SELECT/i.test(t))return null;
  return t;
 });
}
function tatoeba(w){
 return j("https://api.tatoeba.org/unstable/sentences?lang=eng&q="+encodeURIComponent(w)+"&limit=10&sort=relevance").then(function(o){
  var rows=(o&&o.data)||[];
  var re=new RegExp("\\b"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(s|es|ed|ing|'s)?\\b","i");
  var hit=rows.filter(function(r){return re.test(String(r.text||""))})[0];
  return hit?String(hit.text):null;
 });
}
function any(p,ms){
 return new Promise(function(res){
  var done=false,tm=setTimeout(function(){if(!done){done=true;res(null)}},ms||7000);
  p.then(function(v){if(!done){done=true;clearTimeout(tm);res(v)}},function(){if(!done){done=true;clearTimeout(tm);res(null)}});
 });
}
function fetchWord(w){
 var out={w:w,en:null,ar:null,arSrc:"",ex:null,exAr:null,off:false};
 return any(datamuse(w),6000).then(function(en){
  out.en=en;
  return any(wiktionary(w),6000).then(function(wk){
   if(wk&&wk.list&&wk.list.length&&!out.en)out.en=wk.list;
   if(wk&&wk.ex)out.exWk=wk.ex;
   return wk;
  });
 }).then(function(){
  return any(gtx(w),6000).then(function(ar){
   if(ar){out.ar=ar;out.arSrc="g";return}
   return any(mymem(w),6000).then(function(m){if(m){out.ar=m;out.arSrc="m"}});
  });
 }).then(function(){
  return any(tatoeba(w),6000).then(function(ex){
   out.ex=out.exWk||ex;
   if(!out.ex)return;
   return any(gtx(out.ex),6000).then(function(ar){if(ar)out.exAr=ar});
  });
 }).then(function(){return out});
}
function render(box,data,fresh){
 box.innerHTML="";
 var head=el("div","dxhead");
 head.appendChild(el("b","dxw",data.w));
 if(data.ar)head.appendChild(el("span","dxar",data.ar));
 box.appendChild(head);
 if(data.ar)box.appendChild(el("div","dxnote","الترجمة"+(data.arSrc==="m"?"":"")+(fresh?"":" (محفوظة من بحث قديم)")));
 var pos={"n":"اسم","v":"فعل","adj":"صفة","adv":"ظرف","prep":"حرف جر","conj":"حرف ربط","pron":"ضمير","interj":"تعجب","num":"عدد"};
 if(data.en&&data.en.length){
  data.en.forEach(function(d){
   var row=el("div","dxdef");
   if(d.pos){var t=d.pos.split(",")[0].trim();row.appendChild(el("span","dxpos",pos[t]||t))}
   row.appendChild(el("span","","  "+d.d));
   box.appendChild(row);
  });
 }else if(!data.ar){
  box.appendChild(el("div","dxempty","مفيش نتيجة للكلمة دي. اتأكد من الحروف."));
 }
 if(data.ex){
  var ex=el("div","dxex");
  ex.appendChild(el("div","dxen",data.ex));
  if(data.exAr)ex.appendChild(el("div","dxarn",data.exAr));
  box.appendChild(ex);
 }
 if(data.ar||data.en){
  var add=el("button","btn ghost wide sm","ضيفها لكلماتي");
  add.type="button";
  add.onclick=function(){
   try{
    var w=$("vaw"),m=$("vam"),e=$("vae"),s=$("vasave");
    if(!w||!m||!s)return;
    w.value=data.w;m.value=data.ar||(data.en&&data.en[0]?data.en[0].d:"");
    if(e&&data.ex)e.value=data.ex.slice(0,140);
    s.click();add.textContent="اتضافت لكلماتي";add.disabled=true;
   }catch(err){}
  };
  box.appendChild(add);
 }
}
function build(){
 var card=$("vdictcard");
 if(!card||BOX)return;
 BOX=el("div","dxbox");
 var h=el("div","h2","دوّر عن أي كلمة");
 BOX.appendChild(h);
 var sub=el("div","dxsub","اكتب أي كلمة إنجليزي، وهات معناها بالعربي وجملة بتستعملها. الكلمات اللي بحثت عنها بتفضل محفوظة على جهازك.");
 BOX.appendChild(sub);
 var row=el("div","dxrow");
 var inp=el("input");inp.id="dxq";inp.setAttribute("maxlength","40");inp.setAttribute("autocomplete","off");
 inp.setAttribute("autocapitalize","off");inp.setAttribute("dir","ltr");inp.placeholder="مثال: improve";
 row.appendChild(inp);
 var btn=el("button","btn sm","دوّر");btn.type="button";btn.id="dxgo";
 row.appendChild(btn);
 BOX.appendChild(row);
 var out=el("div");out.id="dxout";BOX.appendChild(out);
 card.insertBefore(BOX,card.firstChild);
 var go=function(){
  var w=clean(inp.value);
  if(!w){out.innerHTML="";out.appendChild(el("div","dxempty","اكتب كلمة الأول"));return}
  var c=cacheGet(w);
  if(c){render(out,c,false);return}
  out.innerHTML="";
  out.appendChild(el("div","dxloading","بندوّر…"));
  btn.disabled=true;
  fetchWord(w).then(function(d){
   btn.disabled=false;
   if(!d.en&&!d.ar){out.innerHTML="";out.appendChild(el("div","dxempty","مفيش نت دلوقتي، والكلمة دي مش محفوظة. جرّب تاني لما النت يرجع."));return}
   cacheSet(w,d);render(out,d,true);
  }).catch(function(){
   btn.disabled=false;
   out.innerHTML="";out.appendChild(el("div","dxempty","مفيش نت دلوقتي، والكلمة دي مش محفوظة."));
  });
 };
 btn.onclick=go;
 inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go()}});
 var style=document.createElement("style");
 style.textContent=".dxbox{padding-bottom:12px;border-bottom:1px solid #e3ece8;margin-bottom:12px}"
 +".dxsub{font-size:12px;color:#6d7f7a;line-height:1.7;margin:2px 0 10px}"
 +".dxrow{display:flex;gap:8px;align-items:center}.dxrow input{flex:1;margin:0}"
 +"#dxout{margin-top:10px}#dxout:empty{margin-top:0}"
 +".dxhead{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}"
 +".dxw{font-size:17px;direction:ltr}.dxar{font-size:15px;color:#0f6b4f;font-weight:700}"
 +".dxnote{font-size:11px;color:#8fa39d;margin:2px 0 6px}"
 +".dxdef{font-size:12.5px;color:#31463f;line-height:1.7;margin-bottom:5px;direction:ltr;text-align:left}"
 +".dxpos{display:inline-block;background:#e7f3ee;color:#0f6b4f;border-radius:7px;padding:1px 6px;font-size:11px;margin-left:4px}"
 +".dxex{background:#f4f9f6;border-radius:12px;padding:9px 10px;margin:8px 0}"
 +".dxen{font-size:12.5px;direction:ltr;text-align:left;color:#31463f}"
 +".dxarn{font-size:12.5px;color:#5b7a6f;margin-top:3px}"
 +".dxempty,.dxloading{font-size:12.5px;color:#6d7f7a;text-align:center;padding:6px 0}";
 document.head.appendChild(style);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
setTimeout(build,1500);
})();
