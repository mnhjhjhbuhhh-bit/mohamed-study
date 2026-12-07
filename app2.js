/* ============ الامتحانات ============ */
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let Q=null;
function startQuiz(title,list){
 if(!list||!list.length){alert("مفيش أسئلة لسه");return}
 Q={title:title,list:shuffle(list).slice(0,5),i:0,score:0,src:list};
 $("#qhome").style.display="none";$("#qrun").style.display="block";
 drawQ();window.scrollTo({top:0,behavior:"smooth"});
}
function drawQ(){
 const box=$("#qrun");
 if(Q.i>=Q.list.length){
  const pct=Math.round(Q.score/Q.list.length*100);
  const msg=pct===100?"كامل! إنت جاهز في دي":pct>=60?"حلو، فضل شوية تثبيت":"عادي، الغلط بيعلم. راجع وأعيد";
  box.innerHTML='<div class="card score"><div class="big">'+ar(Q.score)+" / "+ar(Q.list.length)+'</div><div class="msg">'+msg+
   '</div><button class="btn wide" id="qagain">جرّب تاني</button><div style="height:8px"></div>'+
   '<button class="btn ghost wide" id="qback">رجوع</button></div>';
  $("#qagain").onclick=()=>{const src=Q.src;startQuiz(Q.title,src)};
  $("#qback").onclick=()=>{$("#qrun").style.display="none";$("#qhome").style.display="block";Q=null;renderMistakes()};
  if(typeof markStudy==="function")markStudy();
  if(pct>=60)showToast();
  return;
 }
 const q=Q.list[Q.i];
 box.innerHTML='<div class="card"><div class="qmeta"><span>سؤال '+ar(Q.i+1)+" من "+ar(Q.list.length)+
  '</span><span>'+Q.title+'</span></div><div class="qtext">'+(q.q||(q.img?"سؤال بصورة":""))+'</div><div id="opts"></div>'+
  '<div class="why" id="why"></div><button class="btn wide" id="next" style="display:none">التالي</button></div>';
 if(window.qImgAttach)window.qImgAttach(box.querySelector(".card"),q);
 const ob=$("#opts");
 q.o.forEach((txt,idx)=>{
  const b=document.createElement("button");b.className="opt";b.textContent=txt;
  b.onclick=()=>{
   $$("#opts .opt").forEach(x=>x.disabled=true);
   if(idx===q.a){b.classList.add("ok");Q.score++;showToast()}
   else{b.classList.add("bad");$$("#opts .opt")[q.a].classList.add("ok");addMistake(q,txt,Q.title)}
   const wy=$("#why");if(q.why){wy.textContent="ليه؟ "+q.why;wy.classList.add("on")}else{wy.style.display="none"}
   $("#next").style.display="block";
  };
  ob.appendChild(b);
 });
 $("#next").onclick=()=>{Q.i++;drawQ()};
}
function vqQuestions(){
 return shuffle(VOCAB).slice(0,10).map(w=>{
  const others=shuffle(VOCAB.filter(x=>x.m!==w.m)).slice(0,3).map(x=>x.m);
  const opts=shuffle([w.m].concat(others));
  return {q:'معنى «'+w.w+'» إيه؟',o:opts,a:opts.indexOf(w.m),why:w.w+" = "+w.m+" — "+w.ex};
 });
}
$("#vquiz").onclick=()=>{setTab("quiz");startQuiz("كلمات الإنجليزي",vqQuestions())};
function renderQuizHome(){
 const box=$("#qsubjects");box.innerHTML="";
 Object.keys(QUIZ).forEach(k=>{
  const el=document.createElement("div");el.className="subjcard";
  el.innerHTML='<div class="dot" style="background:'+(SUBJ[k]||"#eee")+'22;color:'+(SUBJ[k]||"#333")+'">'+
   (ICON[k]||"📘")+'</div><div class="t">'+k+'<div class="n">'+ar(QUIZ[k].length)+' أسئلة</div></div>'+
   '<span style="color:#9bb;font-size:20px">‹</span>';
  el.onclick=()=>startQuiz(k,QUIZ[k]);
  box.appendChild(el);
 });
}
function addMistake(q,chosen,subj){
 let m=S.js("ss5:mistakes",[]);
 m=m.filter(x=>x.q!==q.q);
 m.unshift({q:q.q,o:q.o,a:q.a,why:q.why,chosen:chosen,subj:subj,t:dayKey(new Date())});
 S.jset("ss5:mistakes",m.slice(0,150));
}
function renderMistakes(){
 const m=S.js("ss5:mistakes",[]);
 $("#miscount").textContent=m.length?ar(m.length)+" سؤال":"فاضي";
 const box=$("#mislist");box.innerHTML="";
 m.forEach((x,i)=>{
  const el=document.createElement("div");el.className="mis";
  el.innerHTML='<span class="x" data-i="'+i+'">×</span><div class="q">'+x.q+'</div>'+
   '<div class="a">الصح: '+x.o[x.a]+'</div><div class="w" style="opacity:.7">'+(x.subj||"")+(x.chosen?" · إجابتك: "+x.chosen:"")+'</div><div class="w">'+x.why+'</div>';
  box.appendChild(el);
 });
 $$("#mislist .x").forEach(x=>x.onclick=()=>{
  const m2=S.js("ss5:mistakes",[]);m2.splice(+x.dataset.i,1);S.jset("ss5:mistakes",m2);renderMistakes();
 });
}
$("#mistakequiz").onclick=()=>{
 const m=S.js("ss5:mistakes",[]);
 if(!m.length){alert("دفتر الأخطاء فاضي. حلو!");return}
 startQuiz("أخطائي",m);
};

/* ============ قراءة الملخص بصوت ============ */
var SPK={btn:null};
/* صوت عمار: ملفات صوت جاهزة لكل ملخص (audio/<id>.mp3). لو مفيش ملف بنرجع لصوت الجهاز. */
var AUD={man:null,el:null,url:null,btn:null};
var AUDVER="2"; /* يتغير لما نضيف أو نغيّر ملفات الصوت */
function audManifest(){
 if(AUD.man)return Promise.resolve(AUD.man);
 return fetch("audio/index.json?v="+AUDVER).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){AUD.man=j||{};return AUD.man}).catch(function(){return {}});
}
function audStop(){
 if(AUD.el){try{AUD.el.pause()}catch(e){}AUD.el=null}
 if(AUD.url){try{URL.revokeObjectURL(AUD.url)}catch(e){}AUD.url=null}
 if(AUD.btn){AUD.btn.textContent="🔊 اسمع الملخص";AUD.btn=null}
}
function audPlay(btn,file){
 return fetch(file).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){
  if(AUD.btn!==btn)return true;
  AUD.url=URL.createObjectURL(b);
  var a=new Audio(AUD.url);AUD.el=a;
  a.onended=function(){if(AUD.btn===btn)audStop()};
  return a.play().then(function(){return true});
 });
}
function speakSum(btn,title,text,id){
 if(AUD.btn===btn){audStop();return}
 if(SPK.btn===btn)return speakDevice(btn,title,text);
 audStop();
 try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}
 try{window.MujtahidNative&&window.MujtahidNative.stopTts&&window.MujtahidNative.stopTts()}catch(e){}
 if(SPK.btn){SPK.btn.textContent="🔊 اسمع الملخص";SPK.btn=null}
 if(!id)return speakDevice(btn,title,text);
 audManifest().then(function(m){
  var f=m&&m[id];
  if(!f)return speakDevice(btn,title,text);
  AUD.btn=btn;btn.textContent="⏹ وقّف القراءة";
  audPlay(btn,f).catch(function(){audStop();try{showToast("مقدرتش أجيب التسجيل، هقرأ بصوت الموبايل")}catch(e){}speakDevice(btn,title,text)});
 });
}
function speakDevice(btn,title,text){
 var NT=window.MujtahidNative;
 if(NT&&typeof NT.speakTts==="function"){
  if(SPK.btn===btn){SPK.btn=null;btn.textContent="🔊 اسمع الملخص";try{NT.stopTts()}catch(e){}return}
  var okT=false;try{okT=NT.hasTts()}catch(e){}
  if(!okT){showToast("صوت القراءة العربي مش متنزّل على موبايلك. من إعدادات الموبايل > تحويل النص إلى كلام نزّل اللغة العربية");return}
  if(SPK.btn){SPK.btn.textContent="🔊 اسمع الملخص"}
  SPK.btn=btn;btn.textContent="⏹ وقّف القراءة";
  window.__ttsDone=function(){if(SPK.btn===btn){SPK.btn=null;btn.textContent="🔊 اسمع الملخص"}};
  try{NT.speakTts((title?title+". ":"")+text)}catch(e){SPK.btn=null;btn.textContent="🔊 اسمع الملخص"}
  return;
 }
 var ss=window.speechSynthesis;
 if(!ss||typeof SpeechSynthesisUtterance==="undefined"){showToast("الجهاز ده مش بيدعم القراءة الصوتية");return}
 if(SPK.btn===btn){
  SPK.btn=null;btn.textContent="🔊 اسمع الملخص";ss.cancel();return;
 }
 if(SPK.btn){var ob=SPK.btn;SPK.btn=null;ob.textContent="🔊 اسمع الملخص"}
 ss.cancel();
 var full=(title?title+". ":"")+text;
 var chunks=[],rest=full;
 while(rest.length>180){
  var cut=rest.slice(0,180);
  var p=Math.max(cut.lastIndexOf(". "),cut.lastIndexOf("، "),cut.lastIndexOf("! "),cut.lastIndexOf("؟ "),cut.lastIndexOf("? "));
  if(p<60)p=Math.min(180,rest.length)-1;
  chunks.push(rest.slice(0,p+1));rest=rest.slice(p+1).trim();
 }
 if(rest)chunks.push(rest);
 var vs=[];try{vs=ss.getVoices()||[]}catch(e){}
 var av=null;
 for(var i=0;i<vs.length;i++){if(vs[i].lang&&vs[i].lang.toLowerCase().indexOf("ar")===0){av=vs[i];break}}
 SPK.btn=btn;
 btn.textContent="⏹ وقّف القراءة";
 var idx=0;
 (function nx(){
  if(SPK.btn!==btn)return;
  if(idx>=chunks.length){SPK.btn=null;btn.textContent="🔊 اسمع الملخص";return}
  var u=new SpeechSynthesisUtterance(chunks[idx++]);
  u.lang="ar-EG";u.rate=0.95;if(av)u.voice=av;
  u.onend=nx;
  u.onerror=function(){if(SPK.btn===btn){SPK.btn=null;btn.textContent="🔊 اسمع الملخص"}};
  ss.speak(u);
 })();
}
window.addEventListener("pagehide",function(){try{audStop()}catch(e){}try{window.MujtahidNative&&window.MujtahidNative.stopTts&&window.MujtahidNative.stopTts()}catch(e){}try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}});

/* ============ الملخصات والملاحظات ============ */
const SUMD_ID="ff808181a2289a8e01a236f10f4a5547";
function escH(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function sumBody(txt){
 var out="",inl=false;
 String(txt||"").split(/\r?\n/).forEach(function(line){
  var l=line.trim();
  if(/^[-*•]\s+/.test(l)){if(!inl){out+="<ul>";inl=true}out+="<li>"+escH(l.replace(/^[-*•]\s+/,""))+"</li>";return}
  if(inl){out+="</ul>";inl=false}
  if(!l)return;
  if(/^#{1,3}\s+/.test(l))out+="<h4>"+escH(l.replace(/^#{1,3}\s+/,""))+"</h4>";
  else out+="<p>"+escH(l)+"</p>";
 });
 if(inl)out+="</ul>";
 return out;
}
function sharedSums(){
 var l=S.js("ss5:sumcache",[]);if(!Array.isArray(l))return [];
 return l.filter(function(x){return x&&x.t&&(x.b||(x.f&&x.f.id))}).sort(function(a,b){
  var da=Date.parse(a.d)||0,db=Date.parse(b.d)||0;return db-da;
 }).map(function(x){return {s:String(x.s||"مراجعة"),t:String(x.t),b:sumBody(x.b),shared:true,d:x.d,by:x.by,id:x.id,f:x.f||null,raw:x}});
}
function loadSharedSums(){
 if(Date.now()-(+S.get("ss5:sumts")||0)<120000)return;
 sbGetDoc(SUMD_ID).then(function(r){
  var l=r&&r.data&&r.data.items;
  if(Array.isArray(l)){S.jset("ss5:sumcache",l);S.set("ss5:sumts",String(Date.now()));renderSummaries()}
 }).catch(function(){/* مفيش نت: بنفضل نعرض آخر نسخة محفوظة */});
}
var PDF_CAP=3*1024*1024;
function arNum(s){return String(s).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]})}
function fSize(z){z=+z||0;if(z<1024*1024)return arNum(Math.max(1,Math.round(z/1024)))+" كيلو";return arNum((z/(1024*1024)).toFixed(1))+" ميجا"}
function fName(n){n=String(n||"ملف.pdf");return n.length>26?n.slice(0,23)+"...":n}
function uploadPdf(file,itemId,by){
 return new Promise(function(res,rej){
  var fr=new FileReader();
  fr.onerror=function(){rej(new Error("read"))};
  fr.onload=function(){
   try{
    var b64=String(fr.result||"").split(",")[1]||"";
    if(!b64)return rej(new Error("read"));
    var nm=String(file.name||"ملف.pdf").slice(0,80);
    sbPutDoc("sumfile-"+itemId,{n:nm,m:"application/pdf",z:file.size,d:b64,by:by||"",at:new Date().toISOString()})
     .then(function(){res({id:itemId,n:nm,z:file.size})}).catch(rej);
   }catch(e){rej(e)}
  };
  fr.readAsDataURL(file);
 });
}
(function(){
 var inp=document.getElementById("sfpdf");if(!inp)return;
 var hb=document.getElementById("sfpdfbtn"),hint=document.getElementById("sfpdfhint"),ht=0;
 function hideHint(){if(hint){hint.style.display="none"}if(ht){clearTimeout(ht);ht=0}}
 if(hb)hb.addEventListener("click",function(){
  hideHint();
  try{inp.click()}catch(e){}
  ht=setTimeout(function(){if(!(inp.files&&inp.files.length)&&hint)hint.style.display="block"},2600);
 });
 inp.addEventListener("change",function(){
  hideHint();
  var f=inp.files&&inp.files[0],er=$("#sferr"),nm=document.getElementById("sfpdfname");
  if(!f){if(nm)nm.textContent="";return}
  if(f.size>PDF_CAP){er.textContent="الملف "+fSize(f.size)+" — الحد ٣ ميجا. اختار ملف أصغر.";er.style.display="block";inp.value="";if(nm)nm.textContent="";return}
  if(!/\.pdf$/i.test(f.name||"")&&f.type!=="application/pdf"){er.textContent="اختار ملف PDF بس.";er.style.display="block";inp.value="";if(nm)nm.textContent="";return}
  er.style.display="none";if(nm)nm.textContent="الملف: "+fName(f.name)+" · "+fSize(f.size);
 });
})();
function renderSummaries(){
 const box=$("#sumlist");box.innerHTML="";
 const ALL=sharedSums().concat(SUMMARIES);
 if(!ALL.length){box.innerHTML='<div class="card empty">مفيش ملخصات لسه.</div>';return}
 ALL.forEach(s=>{
  const el=document.createElement("div");el.className="sum";
  var dl="";
  if(s.d){try{var dd=new Date(s.d);if(!isNaN(dd))dl=dd.toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"})}catch(e){}}
  el.innerHTML='<div class="h"><span class="s" style="background:'+(SUBJ[s.s]||"#0f6b4f")+'">'+escH(s.s)+'</span>'+
   '<span class="t">'+(s.shared?escH(s.t):s.t)+'</span><span class="ar">⌄</span></div><div class="b">'+s.b+
   ((dl||s.by)?'<div style="font-size:11px;color:#9bb;margin-top:8px">'+(s.by?"من: "+escH(s.by)+(dl?" · ":""):"")+escH(dl)+'</div>':'')+
   (s.demo?'<div class="note" style="margin:10px 0 0">دي مجرد مثال على الشكل. ابعتلي الدرس وأنا ألخصه بنفس الطريقة.</div>':'')+
   '</div>';
  el.querySelector(".h").onclick=()=>el.classList.toggle("open");
  if(s.f&&s.f.id){
   var ar=el.querySelector(".h .ar");
   if(ar){var chip=document.createElement("span");chip.textContent="PDF";chip.style.cssText="font-size:10.5px;font-weight:800;color:#0f6b4f;background:#eaf4ee;border:1px solid #cfe3d6;border-radius:8px;padding:1px 6px;margin-inline-start:6px;flex:none";ar.parentNode.insertBefore(chip,ar)}
   var fb=document.createElement("button");fb.type="button";fb.className="btn ghost wide sm";fb.style.marginTop="10px";
   fb.textContent="افتح الـ PDF · "+fName(s.f.n)+" · "+fSize(s.f.z);
   fb.onclick=function(ev){ev.stopPropagation();if(typeof openPdf==="function")openPdf(s.f);else showToast("مقدرتش أفتح الملف")};
   el.querySelector(".b").appendChild(fb);
  }
  var _stext="";
  if(s.shared&&s.raw&&s.raw.b)_stext=String(s.raw.b);
  else if(s.b){var _tmp=document.createElement("div");_tmp.innerHTML=s.b;_stext=_tmp.textContent||""}
  _stext=_stext.replace(/\s+/g," ").trim();
  if(_stext){
   var sb2=document.createElement("button");sb2.type="button";sb2.className="btn ghost wide sm";sb2.style.marginTop="10px";
   sb2.textContent="🔊 اسمع الملخص";
   sb2.onclick=function(ev){ev.stopPropagation();speakSum(sb2,s.t,_stext,s.id)};
   el.querySelector(".b").appendChild(sb2);
  }
  if(s.shared&&typeof isOwner==="function"&&isOwner()){
   var bd=el.querySelector(".b"),db=document.createElement("button");
   db.type="button";db.className="btn ghost sm sumdel";db.textContent="حذف";
   db.onclick=function(ev){ev.stopPropagation();if(typeof deleteSummary==="function")deleteSummary(s.raw,db)};
   bd.appendChild(db);
  }
  box.appendChild(el);
 });
}
function renderNotes(){
 const n=S.js("ss5:notes",[]);const box=$("#nlist");box.innerHTML="";
 if(!n.length){box.innerHTML='<div class="card empty">مفيش ملاحظات لسه.</div>';return}
 n.forEach((x,i)=>{
  const el=document.createElement("div");el.className="nrow";
  el.innerHTML='<div class="h"><span style="color:'+(SUBJ[x.s]||"#333")+'">'+x.s+'</span>'+
   '<span class="x" data-i="'+i+'">حذف</span></div>'+x.text.replace(/</g,"&lt;")+
   '<div style="font-size:10.5px;color:#9bb;margin-top:4px">'+x.t+'</div>';
  box.appendChild(el);
 });
 $$("#nlist .x").forEach(x=>x.onclick=()=>{
  const n2=S.js("ss5:notes",[]);n2.splice(+x.dataset.i,1);S.jset("ss5:notes",n2);renderNotes();
 });
}
$("#sumshare").onclick=()=>{
 const txt="عايز ألخص درس من كتابي";
 if(navigator.share){
  navigator.share({title:"مذاكرتي",text:txt}).catch(()=>{});
 }else{
  try{const ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();
   showToast("اتنسخ، الصقه في الشات معايا")}catch(e){alert(txt)}
 }
};

/* ---- إضافة ملخص من أي حد ---- */
(function(){
 Object.keys(SUBJ).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=k;$("#sfsubj").appendChild(o)});
 $("#sumaddbtn").onclick=function(){
  var f=$("#sumform"),open=f.style.display==="none";
  f.style.display=open?"block":"none";
  if(open){var u=S.js("ss5:user",null);if(u&&u.n&&!$("#sfname").value)$("#sfname").value=u.n}
 };
 var last=0;
 $("#sfsend").onclick=function(){
  var er=$("#sferr"),btn=$("#sfsend");
  var fail=function(m){er.textContent=m;er.style.display="block"};
  var name=$("#sfname").value.trim().slice(0,40),subj=$("#sfsubj").value,
      title=$("#sftitle").value.trim().slice(0,80),text=$("#sftext").value.trim().slice(0,4000);
  if(!name)return fail("اكتب اسمك");
  if(title.length<3)return fail("اكتب عنوان للملخص");
  var pf=($("#sfpdf")&&$("#sfpdf").files&&$("#sfpdf").files[0])||null;
  if(text.length<20&&!pf)return fail("اكتب الملخص أو ارفع ملف PDF");
  if(pf&&pf.size>PDF_CAP)return fail("حجم الملف أكبر من ٣ ميجا. اختار ملف أصغر.");
  if(pf&&!/\.pdf$/i.test(pf.name||"")&&pf.type!=="application/pdf")return fail("الملف لازم يكون PDF");
  if(Date.now()-last<20000)return fail("استنى شوية وجرّب تاني");
  er.style.display="none";
  btn.disabled=true;btn.textContent=pf?"بنرفع الملف...":"بنرفع الملخص...";
  var item={id:String(Date.now())+"-"+Math.random().toString(36).slice(2,6),t:title,s:subj,b:text,by:name,d:new Date().toISOString()};
  var items;
  (pf?uploadPdf(pf,item.id,name):Promise.resolve(null)).then(function(f){
   if(f)item.f=f;
   btn.textContent="بنحفظ الملخص...";
   return sbGetDoc(SUMD_ID);
  }).then(function(r){
   var l=(r&&r.data&&r.data.items)||[];
   items=l.concat([item]);if(items.length>300)items=items.slice(items.length-300);
   return sbPutDoc(SUMD_ID,{items:items});
  }).then(function(){
   last=Date.now();
   S.jset("ss5:sumcache",items);renderSummaries();
   $("#sftitle").value="";$("#sftext").value="";$("#sumform").style.display="none";
   try{$("#sfpdf").value="";var _pn=document.getElementById("sfpdfname");if(_pn)_pn.textContent=""}catch(e){}
   showToast("الملخص اتنشر وهيظهر للكل");
  }).catch(function(e){
   var st2=(e&&e.status)||0,kd=e&&e.kind;
   if(st2===401||st2===403)fail("التطبيق مش مسجل دخول، والسيرفر بيرفض الحفظ من غير تسجيل. سجّل دخول من «حسابي» وجرّب تاني. اللي كتبته لسه موجود.");
   else if(kd==="net")fail(pf?"النت قطع أثناء رفع الملف. جرّب تاني. اللي كتبته لسه موجود.":"النت قطع أثناء النشر. جرّب تاني. اللي كتبته لسه موجود.");
   else if(st2===413||st2===400)fail("الملف كبير على السيرفر. جرّب ملف أصغر من ٣ ميجا. اللي كتبته لسه موجود.");
   else fail((pf?"مقدرتش أرفع الملف":"مقدرتش أنشر الملخص")+" (كود "+arNum(st2||0)+"). جرّب تاني، ولو فضلت المشكلة ابعت الرسالة دي لمحمد. اللي كتبته لسه موجود.");
  }).then(function(){btn.disabled=false;btn.textContent="انشر الملخص"});
 };
})();
$("#nadd").onclick=()=>{
 const t=$("#ntext").value.trim();if(!t)return;
 const n=S.js("ss5:notes",[]);
 n.unshift({s:$("#nsubj").value,text:t,t:dayKey(new Date())});
 S.jset("ss5:notes",n);$("#ntext").value="";renderNotes();
};

/* ============ لوحة الشرف والمشاركة ============ */
function honorAll(){
 const seed=(typeof HONOR!=="undefined"?HONOR:[]).slice();
 const loc=S.js("ss5:honor",[]);
 const all=seed.concat(loc);
 return all.sort((a,b)=>b.d-a.d);
}
function renderHonor(){
 const list=honorAll();const box=$("#honorlist");
 $("#hncount").textContent=list.length?ar(list.length)+" مشارك":"فاضية";
 box.innerHTML="";
 if(!list.length){box.innerHTML='<div class="empty" style="padding:10px">لسه محدش فيها. ابعت الكود بتاعك لمحمد وهو هيضيفك.</div>';return}
 list.forEach((x,i)=>{
  const medal=["١","٢","٣"][i]||String(i+1);
  const el=document.createElement("div");el.className="mis";
  el.innerHTML='<div style="display:flex;align-items:center;gap:9px"><span style="width:24px;height:24px;border-radius:8px;background:'+
   (i===0?"#d9a441":i===1?"#c7cfd3":i===2?"#d8a97a":"#eef2f0")+';color:'+(i<3?"#fff":"#5b6f6a")+
   ';font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center">'+medal+'</span>'+
   '<b style="flex:1;font-size:13.5px">'+x.n+'</b><span style="font-size:12px;color:var(--brand);font-weight:800">'+
   ar(x.d)+"/"+ar(x.t)+' حصة</span></div><div style="font-size:11.5px;color:#7a8f89;margin-top:3px">'+
   ar(x.s)+' يوم متواصل · '+ar(x.m)+' دقيقة تركيز</div>';
  box.appendChild(el);
 });
}
$("#hadd").onclick=()=>{const f=$("#hform");f.style.display=f.style.display==="none"?"block":"none"};
$("#hsave").onclick=()=>{
 const raw=$("#hcode").value.trim();
 const parts=raw.split("|");
 if(parts.length<6||parts[0]!=="MZ"){alert("الكود مش مظبوط. خليه زي ما هو بالظبط.");return}
 const e={n:parts[5].trim(),d:+parts[1]||0,t:+parts[2]||0,s:+parts[3]||0,m:+parts[4]||0};
 if(!e.n){alert("الكود ناقص الاسم");return}
 const loc=S.js("ss5:honor",[]);
 if(loc.some(x=>x.n===e.n)){alert("الاسم ده موجود بالفعل")}else{loc.push(e);S.jset("ss5:honor",loc)}
 $("#hcode").value="";$("#hform").style.display="none";renderHonor();showToast("اتضاف للوحة الشرف");
};
$("#shbtn").onclick=()=>{
 const name=($("#shname").value||"").trim();
 if(!name){alert("اكتب اسمك الأول");return}
 const code="MZ|"+tickCount()+"|"+slotTotal()+"|"+streak()+"|"+Math.round((S.js("ss5:d:"+dayKey(new Date()),{t:0,m:0}).m)||0)+"|"+name;
 const out=$("#shout");
 out.innerHTML='<div style="margin-top:10px"><div style="font-size:11.5px;color:#6d7f7a;margin-bottom:5px">ابعت السطر ده لمحمد على واتساب:</div>'+
  '<textarea id="shcode" style="min-height:56px;font-size:12.5px;direction:ltr;text-align:left">'+code+'</textarea>'+
  '<div style="height:8px"></div><button class="btn wide sm" id="shcopy">انسخ الكود</button></div>';
 $("#shcopy").onclick=()=>{
  const ta=$("#shcode");
  try{ta.select();document.execCommand("copy")}catch(e){}
  if(navigator.clipboard){navigator.clipboard.writeText(code).catch(()=>{})}
  showToast("الكود اتنسخ، ابعته لمحمد");
 };
};
renderHonor();

/* ============ التابات ============ */
function setTab(t){
 $$("nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));
 $$("main section").forEach(s=>s.classList.toggle("on",s.id==="s-"+t));
 window.scrollTo({top:0,behavior:"smooth"});
 if(t==="study"&&typeof renderStudy==="function")renderStudy();
 if(t==="vocab"&&typeof renderVocab==="function")renderVocab();
}
$$("nav button").forEach(b=>b.onclick=()=>{setTab(b.dataset.tab);if(b.dataset.tab==="notes")loadSharedSums()});

/* ============ تنبيه بداية الحصة ============ */
const NOTED={};
function checkSlot(){
 const now=new Date();const dk=DOW2KEY[now.getDay()];
 const d=SCHED.find(x=>x.key===dk);if(!d)return;
 const cur=now.getHours()*60+now.getMinutes();
 d.slots.forEach(s=>{
  const k=dk+s.f;
  if(mins(s.f)===cur&&!NOTED[k]){
   NOTED[k]=1;
   showToast("بدأت مادة "+s.s+" — يلا نبدأ");
   if(window.Notification&&Notification.permission==="granted"){
    try{new Notification("بدأت مادة "+s.s,{body:"٥ دقايق تركيز وخلص حصة"})}catch(e){}
   }
  }
 });
}
setInterval(checkSlot,30000);
const nbtn=document.createElement("button");
nbtn.className="btn ghost wide sm";nbtn.style.marginBottom="11px";nbtn.textContent="نبّهني مع بداية كل حصة";
nbtn.onclick=()=>{
 if(!("Notification" in window)){alert("المتصفح ده مش بيدعم التنبيهات");return}
 Notification.requestPermission().then(p=>{
  if(p==="granted"){showToast("تمام، هنبهك طول ما التطبيق فاتح");try{new Notification("التنبيهات اتفعلت",{body:"هقولك مع بداية كل حصة"})}catch(e){}}
  else alert("التنبيهات متقفلين. تقدر تفتحهم من إعدادات الموقع في كروم.");
 });
};
$("#reset").before(nbtn);

/* ============ البداية ============ */
if(!LSOK)$("#warn").style.display="block";
["#tsubj","#nsubj"].forEach(sel=>{
 Object.keys(SUBJ).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=k;$(sel).appendChild(o)});
});
renderHeader();renderDays();renderSlots();renderHours();
renderStudy();renderVocab();renderQuizHome();renderMistakes();renderSummaries();renderNotes();
var _qp=new URLSearchParams(location.search).get("t");
if(_qp&&["schedule","study","vocab","quiz","notes"].indexOf(_qp)>=0)setTab(_qp);

/* ============ لوحة الأسماء ============ */
const NBD_ID="ff808181a2289a8e01a236eaad4a54fe";
const NB_SHOW_ALL=false; /* true: تاب الأسماء يظهر لكل الناس | false: يظهر بس على موبايلك بعد ما تفتح الرابط بـ ?names=1 */
function nbFetch(opt){
 if(opt&&opt.method&&opt.method!=="GET"){
  var d={};try{d=JSON.parse((opt&&opt.body)||"{}").data||{}}catch(e){}
  return sbPutDoc(NBD_ID,d).then(function(){return {id:NBD_ID,data:d}});
 }
 return sbGetDoc(NBD_ID).then(function(r){return r||{id:NBD_ID,data:{}}});
}
function nbList(o){var l=o&&o.data&&o.data.names;return Array.isArray(l)?l:[]}
function nbRegister(){
 if(S.js("ss5:nbdone",false))return;
 var u=S.js("ss5:user",null);if(!u||!u.n)return;
 var entry={n:String(u.n).slice(0,40),t:Date.now()};
 nbFetch().then(function(o){
  var l=nbList(o);
  l.push(entry);
  if(l.length>2000)l=l.slice(l.length-2000);
  return nbFetch({method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"stadyapp-names",data:{names:l}})});
 }).then(function(){S.jset("ss5:nbdone",true)}).catch(function(){/* الشبكة واقعة: التطبيق شغال عادي وهيحاول تاني المرة الجاية */});
}
function nbRender(l,note){
 var box=$("#nblist");box.innerHTML="";
 var arr=l.slice().sort(function(a,b){return (b.t||0)-(a.t||0)});
 $("#nbcount").textContent=arr.length+" اسم";
 if(!arr.length){var e=document.createElement("div");e.style.cssText="text-align:center;color:#6d7f7a;font-size:13px;padding:6px";e.textContent="لسه مفيش أسماء";box.appendChild(e)}
 arr.forEach(function(x){
  var r=document.createElement("div");r.className="nbrow";
  var b=document.createElement("b");b.textContent=String(x.n||"");
  var d=document.createElement("span");
  try{d.textContent=new Date(x.t).toLocaleString("ar-EG",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}catch(e){d.textContent=""}
  r.appendChild(b);r.appendChild(d);box.appendChild(r);
 });
 $("#nbstatus").textContent=note||"";
}
function nbLoad(){
 var cached=S.js("ss5:nbcache",null);
 $("#nbstatus").textContent="بحمّل...";
 nbFetch().then(function(o){
  var l=nbList(o);S.jset("ss5:nbcache",l);
  nbRender(l,"اتحدّث دلوقتي");
 }).catch(function(e){
  if(cached)nbRender(cached,errMsg(e)+" ده آخر شكل اتحفظ عندك");
  else nbRender([],errMsg(e));
 });
}
(function nbInit(){
 try{
  if(/[?&]names=1/.test(location.search))S.jset("ss5:nbshow",true);
  if(NB_SHOW_ALL||S.js("ss5:nbshow",false))$("#nbtab").style.display="flex";
 }catch(e){}
 $("#nbrefresh").onclick=nbLoad;
 $$("nav button").forEach(function(b){if(b.dataset.tab==="names")b.addEventListener("click",nbLoad)});
 var q=new URLSearchParams(location.search).get("t");
 if(q==="names"&&$("#nbtab").style.display==="flex"){setTab("names");nbLoad()}
})();

const EN={
"مجتهد":"Mujtahid",
"أهلاً بيك في مجتهد":"Welcome to Mujtahid",
"اكتب بياناتك مرة واحدة، وبعد كده التطبيق هيفتح بكلمة السر.":"Enter your details once. After that the app opens with your password.",
"الاسم":"Name","اسمك":"Your name","رقم الموبايل":"Mobile number","كلمة السر":"Password",
"4 حروف أو أرقام على الأقل":"At least 4 letters or numbers","ابدأ":"Start",
"أنا صاحب التطبيق، افتح بكلمة السر":"I'm the app owner, open with my password",
"اكتب كلمة السر عشان تفتح":"Type your password to open","افتح":"Open","أنا جديد، عاوز أسجل":"I'm new, I want to sign up",
"كلمة السر":"Password",
"يلا نبدأ":"Let's start","تالتة ثانوي":"Grade 12",
"المتصفح مش بيحفظ. نزّل الملف وافتحه من كروم عشان كل حاجة تفضل محفوظة.":"This browser is not saving data. Download the file and open it in Chrome so everything stays saved.",
"ساعات الأسبوع":"Weekly hours","تعديل الجدول":"Edit schedule","نزّل للتقويم":"Add to calendar","امسح علامات الأسبوع":"Clear this week's marks",
"مؤقت المذاكرة":"Study timer","٢٥ دقيقة":"25 min","٥٠ دقيقة":"50 min","٥ استراحة":"5 min break",
"اكتب الدقايق بنفسك":"Type the minutes yourself","عدد الدقايق":"Number of minutes","اضبط":"Set","تركيز":"Focus","تصفير":"Reset",
"هدف النهاردة":"Today's goal","إحصائياتي":"My stats","أيام متواصلة":"Day streak","حصة الأسبوع":"Slots this week","دقيقة تركيز":"Focus minutes",
"امتحاناتي":"My exams","باقي كام يوم":"Days left","لوحة الشرف":"Honor board","ضيف صاحبك بكود":"Add a friend with a code",
"الصق الكود هنا":"Paste the code here","حفظ":"Save","شارك تقدمي":"Share my progress","لو حبيت":"Optional",
"اكتب اسمك وطلّع كود، وابعته لمحمد على واتساب وهو يحطك في لوحة الشرف. الكود ده مش بيتبعت لوحده (اسمك بس بيتسجل في لوحة الأسماء).":"Type your name and generate a code, then send it to Mohamed on WhatsApp and he adds you to the honor board. The code is not sent automatically (only your name is recorded in the names board).",
"طلّع الكود":"Get the code","كروت المراجعة":"Review cards",
"كل كلمة بتفضل ترجعلك كل فترة لحد ما تثبت في دماغك.":"Each word comes back every so often until it sticks.",
"ابدأ المراجعة":"Start review","كلمات الإنجليزي":"English words","اختبرني في الكلمات":"Quiz me on the words",
"الأسئلة دي على الأساسيات. ابعتلي صور من كتابك وأنا أضيف أسئلة منه.":"These questions cover the basics. Send me pictures from your book and I will add questions from it.",
"دفتر الأخطاء":"Mistakes notebook","كل سؤال غلطت فيه بيتحفظ هنا، تراجعه قبل الامتحان.":"Every question you got wrong is saved here to review before the exam.",
"اختبرني في أخطائي":"Quiz me on my mistakes",
"الملخصات: ابعتلي صورة الدرس أو المحاضرة على واتساب وأنا ألخصها وأحطها هنا في المادة بتاعتها.":"Summaries: send me a photo of the lesson on WhatsApp and I will summarize it and put it here under its subject.",
"ابعتلي درس ألخصه":"Send me a lesson to summarize","أضف ملخص":"Add a summary","هيظهر للكل":"Visible to everyone",
"المادة":"Subject","عنوان الملخص":"Summary title","مثلاً: التكاثر في النبات":"For example: Plant reproduction","الملخص":"Summary",
"اكتب الملخص هنا. ابدأ السطر بـ - لو عايز نقط.":"Write the summary here. Start a line with - for bullet points.",
"أي حد معاه التطبيق هيشوف الملخص ده واسمك عليه.":"Anyone with the app will see this summary with your name on it.",
"انشر الملخص":"Publish summary","ملاحظاتي":"My notes","الملاحظة":"Note","اكتب أي حاجة عايز تفتكرها...":"Write anything you want to remember...","أضف ملاحظة":"Add note",
"لوحة الأسماء":"Names board","كل واحد يفتح التطبيق ويكتب اسمه، اسمه بيظهر هنا. الأحدث فوق.":"Everyone who opens the app and enters a name shows up here. Newest first.",
"حدّث القايمة":"Refresh list","كلمة السر لكل الأجهزة":"Password for all devices",
"اعمل كلمة سر جديدة (٨ حروف أو أرقام على الأقل) وتشتغل على أي موبايل. نسخة مشفرة منها بس بتتحفظ أونلاين.":"Make a new password (at least 8 characters) that works on any phone. Only an encrypted copy is stored online.",
"كلمة السر الحالية (لو كنت فعّلتها قبل كده)":"Current password (if you already activated one)","سيبها فاضية لو أول مرة":"Leave empty if this is the first time",
"كلمة السر الجديدة":"New password","٨ على الأقل":"At least 8","فعّل لكل الأجهزة":"Activate for all devices","اقفل التطبيق على الجهاز ده":"Lock the app on this device",
"الجدول":"Plan","مذاكرة":"Study","لغة إنجليزية":"English","أضف كلمة":"Add a word","القاموس":"Dictionary","الكلمات":"Words","امتحانات":"Exams","ملخصات":"Notes","الأسماء":"Names","المجتمع":"Forum","حسابي":"Me",
"تمام يا بطل، خطوة كمان وخلصت":"Nice one champ, one more step and you're done","شغل صح، كمّل كده":"Good work, keep going",
"إنت النهاردة أحسن من امبارح":"You're better today than yesterday","كده الفرق بيبان":"You can see the difference now","دوس، إنت قدها":"Push on, you can do it",
"المذاكرة بتتعب، بس بتفرق":"Studying is tiring, but it counts","حبة حبة والمنهج بيخلص":"Bit by bit the syllabus gets done","كل علامة بتقربك من هدفك":"Every tick brings you closer to your goal",
"ثبّت كده، إنت ماشي صح":"Hold steady, you're on the right track","تعبك مش بيروح على الفاضي":"Your effort is never wasted","عاش يا وحش، كمّل":"Well done, keep going",
"مفيش حاجة صعبة على اللي بيكرر":"Nothing is hard for the one who repeats","خلّيها عادة وهتبقى سهلة":"Make it a habit and it gets easy","اللي بيثبت بيوصل":"Whoever stays steady arrives",
"إنت بتعمل حاجة كتير مش بيعملوها":"You're doing what many don't","خطوة صغيرة كل مرة، والنتيجة كبيرة":"A small step each time, a big result","برافو، فضل شوية وتخلص":"Bravo, a little more and you finish",
"التركيز ده سلاحك":"Focus is your weapon","كمّل وأنا معاك":"Keep going, I'm with you","النجاح مجموع علامات زي دي":"Success is the sum of marks like these",
"إنت بتكبر كل يوم":"You grow every day","طالما بدأت، خلّصها":"Since you started, finish it",
"وصلّي على النبي ﷺ":"Send blessings upon the Prophet ﷺ","صلّي على النبي محمد ﷺ":"Send blessings upon the Prophet Muhammad ﷺ","اللهم صلّي وسلّم على نبينا محمد ﷺ":"O Allah, send peace and blessings upon our Prophet Muhammad ﷺ",
"وصلّي على الحبيب ﷺ":"Send blessings upon the Beloved ﷺ","الصلاة على النبي ﷺ":"Blessings upon the Prophet ﷺ","صلّي على النبي وارتاح بالك ﷺ":"Send blessings upon the Prophet and ease your mind ﷺ",
"أهلاً بيك":"Welcome","استخدم قالب جاهز":"Use a ready template",
"ده تطبيق من عمل محمد الشحات. ابدأ جدولك: اضغط \"تعديل الجدول\" وزوّد حصصك يوم بيوم، أو ابدأ من قالب جاهز وعدّل عليه.":"This app was made by Mohamed El-Shahat. Start your schedule: tap \"Edit schedule\" and add your slots day by day, or start from a ready template and edit it.",
"مفيش حصص في اليوم ده. اضغط \"تعديل الجدول\" وزوّد.":"No slots on this day. Tap \"Edit schedule\" and add some.",
"دلوقتي":"Now","تحذف الحصة دي؟":"Delete this slot?","أضف حصة":"Add a slot","من":"From","لـ":"To","أضف":"Add","اتأكد من الوقت":"Check the time",
"خلصت التعديل":"Done editing","تمسح كل علامات الأسبوع ده؟":"Clear all marks for this week?","الملف نزل. افتحه وهيضيف الحصص على تقويمك":"The file downloaded. Open it to add the slots to your calendar",
"شغال":"Running","جاهز":"Ready","جلسة النهاردة":"session today","استراحة":"Break",
"اكتب عدد دقايق صحيح من ١ لـ ٢٤٠":"Enter a whole number of minutes from 1 to 240","كمّل":"Resume","وقف":"Pause",
"خلصت الجلسة":"Session finished","خد استراحة ٥ دقايق وبعدها نكمّل":"Take a 5 minute break, then we continue","خلصت الاستراحة، يلا نرجع نذاكر":"Break is over, let's get back to studying",
"خلصت هدف النهاردة":"You hit today's goal",
"أحد":"Sun","إتنين":"Mon","تلات":"Tue","أربع":"Wed","خميس":"Thu","جمعة":"Fri","سبت":"Sat",
"السبت":"Saturday","الأحد":"Sunday","الإثنين":"Monday","الثلاثاء":"Tuesday","الأربعاء":"Wednesday","الخميس":"Thursday","الجمعة":"Friday",
"عربي":"Arabic","كيمياء":"Chemistry","فيزياء":"Physics","أحياء":"Biology","إنجليزي":"English","مراجعة":"Review",
"كلمة":"word","كارت مستني":"cards due","كله متظبط":"All caught up","الكل":"All","مجموعة":"Group",
"خلصت الكروت! ارجع بكرة وهتلاقي مراجعة جديدة":"All cards done! Come back tomorrow for a new review","دوس تقلب الكارت":"Tap to flip the card",
"مش عارف":"Don't know","صعب":"Hard","عرفتها":"Knew it","مفيش أسئلة لسه":"No questions yet","كامل! إنت جاهز في دي":"Perfect! You're ready for this one",
"حلو، فضل شوية تثبيت":"Good, a bit more practice","عادي، الغلط بيعلم. راجع وأعيد":"It's okay, mistakes teach. Review and retry","جرّب تاني":"Try again","رجوع":"Back","التالي":"Next","ليه؟":"Why?",
"فاضي":"Empty","دفتر الأخطاء فاضي. حلو!":"Mistakes notebook is empty. Nice!","أخطائي":"My mistakes","مفيش ملخصات لسه.":"No summaries yet.",
"دي مجرد مثال على الشكل. ابعتلي الدرس وأنا ألخصه بنفس الطريقة.":"This is only an example of the look. Send me the lesson and I will summarize it the same way.",
"مفيش ملاحظات لسه.":"No notes yet.","حذف":"Delete","عايز ألخص درس من كتابي":"I want to summarize a lesson from my book","مذاكرتي":"My study",
"اتنسخ، الصقه في الشات معايا":"Copied, paste it in the chat with me","اكتب اسمك":"Write your name","اكتب عنوان للملخص":"Write a title for the summary",
"الملخص قصير قوي، اكتب أكتر شوية":"The summary is too short, write a bit more","استنى شوية وجرّب تاني":"Wait a moment and try again","بنرفع الملخص...":"Publishing the summary...",
"الملخص اتنشر وهيظهر للكل":"Summary published, everyone will see it","مقدرتش أنشر الملخص، اتأكد من النت وجرّب تاني. اللي كتبته لسه موجود.":"Could not publish the summary. Check your internet and try again. What you wrote is still there.",
"مشارك":"Member","فاضية":"Empty","لسه محدش فيها. ابعت الكود بتاعك لمحمد وهو هيضيفك.":"Nobody here yet. Send your code to Mohamed and he will add you.",
"الكود مش مظبوط. خليه زي ما هو بالظبط.":"The code is not valid. Keep it exactly as it is.","الكود ناقص الاسم":"The code is missing the name","الاسم ده موجود بالفعل":"This name already exists","اتضاف للوحة الشرف":"Added to the honor board",
"اكتب اسمك الأول":"Write your name first","ابعت السطر ده لمحمد على واتساب:":"Send this line to Mohamed on WhatsApp:","انسخ الكود":"Copy the code","الكود اتنسخ، ابعته لمحمد":"Code copied, send it to Mohamed",
"نبّهني مع بداية كل حصة":"Notify me at the start of each slot","المتصفح ده مش بيدعم التنبيهات":"This browser does not support notifications","تمام، هنبهك طول ما التطبيق فاتح":"Okay, I will notify you while the app is open",
"التنبيهات اتفعلت":"Notifications enabled","هقولك مع بداية كل حصة":"I will tell you at the start of each slot","التنبيهات متقفلين. تقدر تفتحهم من إعدادات الموقع في كروم.":"Notifications are blocked. You can enable them from the site settings in Chrome.",
"اسم":"name","لسه مفيش أسماء":"No names yet","بحمّل...":"Loading...","اتحدّث دلوقتي":"Updated just now","مفيش نت دلوقتي، ده آخر شكل اتحفظ عندك":"No internet right now, this is the last saved version",
"مقدرتش أحمّل القايمة، جرّب تاني بعد شوية":"Could not load the list, try again in a bit","مقدرتش أتأكد من كلمة السر دلوقتي":"Could not check the password right now",
"كلمة السر غلط، جرّب تاني":"Wrong password, try again","حصلت مشكلة، جرّب تاني":"Something went wrong, try again","رقم الموبايل مش مظبوط":"The mobile number is not valid","كلمة السر 4 حروف على الأقل":"Password must be at least 4 characters",
"سجّل الأول":"Sign up first","كلمة السر الجديدة ٨ حروف أو أرقام على الأقل":"The new password must be at least 8 characters","المتصفح ده مش بيدعم التشفير، افتح التطبيق من كروم":"This browser does not support encryption",
"مقدرتش أتحقق من الكود دلوقتي. جرّب تاني بعد شوية.":"Could not check the code right now. Try again in a moment.",
"مقدرتش أتأكد من كلمة السر دلوقتي، جرّب تاني":"Could not verify the password right now, try again",
"تمام، كلمة السر دلوقتي شغالة على أي موبايل":"Done, the password now works on any phone","فيه كلمة سر متفعلة قبل كده، اكتب الحالية الأول":"A password is already activated, type the current one first",
"كلمة السر الحالية غلط":"The current password is wrong","مفيش نت أو حصلت مشكلة، جرّب تاني":"No internet or something went wrong, try again",
"اسمك بس بيتسجل في لوحة الأسماء. رقم الموبايل وكلمة السر بيتحفظوا على جهازك بس ومش بيتبعتوا لأي حد. بعد ما تفتح مرة، التطبيق بيفضل مفتوح على الجهاز ده. القفل ده بيمنع اللي يفتح التطبيق من غير كلمة السر، لكنه مش حماية زي موقع على النت.":"Only your name is recorded in the names board. Your mobile number and password stay on your device only and are never sent to anyone. After you open the app once, it stays open on this device. This lock stops anyone opening the app without the password, but it is not protection like a website.",
"لو صاحب التطبيق فعّل كلمة السر لكل الأجهزة، نسخة مشفرة منها بس بتتحفظ أونلاين، مش الكلمة نفسها. لو نسيت كلمة السر: امسح بيانات الموقع للتطبيق من إعدادات كروم (هتخسر العلامات المحفوظة).":"If the app owner activated the password for all devices, only an encrypted copy is stored online, not the password itself. If you forget your password: clear the site data for the app in Chrome settings (you will lose saved marks).",
"إجمالي اليوم":"Total today","ساعة":"hours","هدفك:":"Your goal:","· خلصت":"· done","حصص":"slots","حصة":"slot",
"باقي":"left","عدّى":"Passed","يوم متواصل":"day streak","الصح:":"Correct:","من:":"By:","آخر اليوم، كمّل":"End of the day, keep going",
"صباح الخير يا":"Good morning,","يلا نكمّل يا":"Let's keep going,","معنى «":"Meaning of \"","» إيه؟":"\"?","بدأت مادة":"Started","— يلا نبدأ":"- let's start","٥ دقايق تركيز وخلص حصة":"5 focused minutes finish a slot"
};
const EN_RULES=[
 [/(\d{1,2}:\d{2}) ص(?![\u0600-\u06FF])/g,"$1 AM"],[/(\d{1,2}:\d{2}) م(?![\u0600-\u06FF])/g,"$1 PM"],
 [/(\d+) من (\d+)/g,"$1 of $2"],
 [/خلصت (\d+)% من الأسبوع/g,"$1% of the week done"],
 [/(\d+) جلسة النهاردة/g,"$1 sessions today"],
 [/(\d+) كلمة(?![\u0600-\u06FF])/g,"$1 words"],[/(\d+) كارت مستني/g,"$1 cards due"],
 [/مجموعة (\d+)/g,"Group $1"],[/باقي (\d+) يوم/g,"$1 days left"],
 [/(\d+) أسئلة/g,"$1 questions"],[/(\d+) حصص(?![\u0600-\u06FF])/g,"$1 slots"],[/(\d+) حصة(?![\u0600-\u06FF])/g,"$1 slot"],
 [/([\d.]+) س(?![\u0600-\u06FF])/g,"$1 h"],[/(\d+) ساعة/g,"$1 h"],
 [/خلصت (\d+) دقيقة تركيز! خد استراحة ٥ دقايق/g,"Done: $1 focus minutes! Take a 5 minute break"],
 [/(\d+) دقيقة تركيز/g,"$1 focus min"],[/(\d+) يوم متواصل/g,"$1 day streak"],
 [/(\d+) دقيقة(?![\u0600-\u06FF])/g,"$1 min"],
 [/^سؤال (\d+)/g,"Question $1"],[/^كارت (\d+)/g,"Card $1"],[/^خلصت (\d+)/g,"Done $1"]
];
