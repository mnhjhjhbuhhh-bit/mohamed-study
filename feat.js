/* مجتهد: ميزات جديدة (إشعارات، امتحان سريع، دفتر الأخطاء، إحصائيات الأسبوع، تحدي النقاط).
   ملف مستقل. النقاط من امتحانات المعلم بس (اللي بيعملها صاحب التطبيق)، ولا حاجة تانية بتديك نقاط. */
(function(){
"use strict";
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function qs(s){return document.querySelector(s)}
function jget(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function arn(n){return String(n).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]})}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ---------- ستايل ---------- */
var st=el("style");
st.textContent=
".fx-bar{height:10px;border-radius:99px;background:var(--line);overflow:hidden;position:relative}"+
".fx-bar i{display:block;height:100%;border-radius:99px;transition:width .4s}"+
".fx-row{margin-bottom:11px}.fx-row .l{display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px}"+
".fx-row .l span:last-child{color:var(--muted);font-weight:600}"+
".fx-sw{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;font-weight:700;font-size:14px}"+
".fx-sw button{min-width:64px}"+
".fx-note{font-size:12.5px;color:var(--muted);line-height:1.6;margin-top:8px}"+
".fx-lb{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--line)}"+
".fx-lb:last-child{border-bottom:0}.fx-lb .rk{width:26px;text-align:center;font-weight:800;color:var(--muted)}"+
".fx-lb .nm{flex:1;font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
".fx-lb .pt{font-weight:800;color:var(--brand)}.fx-lb.me{background:rgba(15,107,79,.09);border-radius:10px}"+
"#fxqq{position:fixed;left:12px;right:12px;bottom:78px;z-index:60;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.18);display:none}"+
"#fxqq .t{font-weight:800;font-size:14px;margin-bottom:8px}#fxqq .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}";
document.head.appendChild(st);

/* ---------- أدوات من التطبيق ---------- */
function G(n){try{return (0,eval)(n)}catch(e){return undefined}}
function curWK(){try{return WK}catch(e){return ""}}
function sched(){try{return SCHED}catch(e){return []}}

/* ================= 1) الإشعارات ================= */
var NAT=function(){return window.MujtahidNative||null};
function natHas(fn){var n=NAT();try{return !!n&&typeof n[fn]!=="undefined"}catch(e){return false}}
function remOn(){var v=localStorage.getItem("ss5:rem");if(v!==null)return v==="1";var n=NAT();try{return !!n&&natHas("setReminders")&&natHas("hasPermission")&&!!n.hasPermission()}catch(e){return false}}
function remLead(){var n=+localStorage.getItem("ss5:remlead");return n>0&&n<=60?n:10}
function buildReminders(){
 var out=[],lead=remLead(),now=Date.now(),S0=sched(),DK=G("DOW2KEY")||{};
 for(var i=0;i<8&&out.length<70;i++){
  var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);
  var key=DK[d.getDay()],day=null;
  for(var k=0;k<S0.length;k++)if(S0[k].key===key)day=S0[k];
  if(!day)continue;
  day.slots.forEach(function(s){
   var p=s.f.split(":"),t=new Date(d.getTime());t.setHours(+p[0],+p[1]-lead,0,0);
   if(t.getTime()<=now+20000)return;
   if(i===0){try{if(localStorage.getItem(TK(day.key,s.f))==="1")return}catch(e){}}
   var id="slot-"+day.key+"-"+s.f.replace(":","")+"-"+d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2);
   out.push({id:id,title:"مادة "+s.s+" بعد "+arn(lead)+" دقيقة",body:"الحصة من "+s.f+" لحد "+s.t+". يلا نذاكر",atEpochMs:t.getTime()});
  });
 }
 /* إنذار نهاية المؤقت: بيتحط من app1.js لما المؤقت يشتغل */
 try{var tr=window.__timerRem;if(tr&&tr.atEpochMs>now)out.push(tr)}catch(e){}
 return out;
}
var LAST_SYNC="";
window.__fxOwnsReminders=true;
function syncReminders(force){
 var n=NAT();if(!n||!natHas("setReminders"))return false;
 var list=remOn()?buildReminders():[];
 var raw=JSON.stringify(list);
 if(!force&&raw===LAST_SYNC)return true;
 try{n.setReminders(raw);LAST_SYNC=raw;return true}catch(e){return false}
}
window.__fxSync=function(force){return syncReminders(!!force)};
var NOTED2={};
function inAppReminder(){
 if(!remOn()||natHas("setReminders"))return;
 var now=Date.now(),list=buildReminders();
 list.forEach(function(r){
  var diff=r.atEpochMs-now;
  if(diff<=0&&diff>-60000&&!NOTED2[r.id]){NOTED2[r.id]=1;try{showToast(r.title)}catch(e){}
   if(window.Notification&&Notification.permission==="granted"){try{new Notification(r.title,{body:r.body})}catch(e){}}}
 });
}
function remStatus(){
 var n=NAT();
 if(!remOn())return "الإشعارات مقفولة.";
 if(n&&natHas("setReminders")){
  var perm=true;try{if(natHas("hasPermission"))perm=!!n.hasPermission()}catch(e){}
  if(!perm)return "التطبيق محتاج إذن الإشعارات. افتح إعدادات التليفون > التطبيقات > مجتهد > الإشعارات وفعّلها.";
  return "شغالة: هيجيلك إشعار قبل كل حصة بـ"+arn(remLead())+" دقايق حتى لو التطبيق مقفول.";
 }
 return "النسخة اللي عندك من التطبيق مش بتبعت إشعارات والتطبيق مقفول. نزّل آخر نسخة من المتجر. لحد وقتها هيظهرلك تنبيه جوه التطبيق وهو مفتوح بس.";
}
function buildRemCard(){
 var host=qs("#s-me");if(!host||qs("#fxrem"))return;
 var c=el("div","card");c.id="fxrem";
 c.appendChild(el("div","h2","إشعارات الحصص"));
 var row=el("div","fx-sw");row.appendChild(el("span","","نبّهني قبل كل حصة"));
 var tg=el("button","dchip");tg.type="button";row.appendChild(tg);c.appendChild(row);
 var lr=el("div","fx-sw");lr.appendChild(el("span","","قبل الحصة بـ"));
 var sel=el("select");[5,10,15,30].forEach(function(m){var o=el("option","",arn(m)+" دقيقة");o.value=m;sel.appendChild(o)});lr.appendChild(sel);c.appendChild(lr);
 var tb=el("button","btn ghost wide sm","جرّب إشعار دلوقتي");tb.type="button";c.appendChild(tb);
 var nt=el("div","fx-note");c.appendChild(nt);
 function paint(){tg.textContent=remOn()?"شغال":"مقفول";tg.classList.toggle("on",remOn());sel.value=String(remLead());nt.textContent=remStatus()}
 tg.onclick=function(){
  var on=!remOn();localStorage.setItem("ss5:rem",on?"1":"0");
  var n=NAT();
  if(on&&n&&natHas("requestPermission")){try{if(!(natHas("hasPermission")&&n.hasPermission()))n.requestPermission()}catch(e){}}
  else if(on&&window.Notification&&Notification.permission==="default"){try{Notification.requestPermission()}catch(e){}}
  syncReminders(true);paint();setTimeout(paint,2500);
 };
 sel.onchange=function(){localStorage.setItem("ss5:remlead",sel.value);syncReminders(true);paint()};
 tb.onclick=function(){
  var n=NAT();
  if(n&&natHas("setReminders")){
   try{if(natHas("requestPermission")&&natHas("hasPermission")&&!n.hasPermission())n.requestPermission()}catch(e){}
   try{n.setReminders(JSON.stringify([{id:1,title:"تجربة إشعار مجتهد",body:"لو شايف ده، الإشعارات شغالة",atEpochMs:Date.now()+8000}]));LAST_SYNC="";
    try{showToast("هيجيلك إشعار بعد ثواني. اقفل التطبيق لو عايز تتأكد")}catch(e){}
    setTimeout(function(){syncReminders(true)},20000)}catch(e){}
  }else{
   try{showToast("التجربة محتاجة آخر نسخة من التطبيق")}catch(e){}
  }
  paint();
 };
 var after=qs("#s-me .card:last-of-type");
 host.insertBefore(c,host.children[2]||null);
 paint();
}
setInterval(inAppReminder,20000);
setInterval(function(){syncReminders(false)},300000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)syncReminders(false)});
(function(){
 var oc=window.saveSched;
 if(typeof oc==="function")window.saveSched=function(){var r=oc.apply(this,arguments);setTimeout(function(){syncReminders(false)},300);return r};
})();

/* ================= 2) امتحان سريع ================= */
function wordQs(words,n){
 var V=G("VOCAB")||[];if(!words||words.length<1)words=V;
 var pool=shuf(words).slice(0,n||5);
 return pool.map(function(w,i){
  var rev=i%2===1;
  if(!rev){
   var oth=shuf(V.filter(function(x){return x.m!==w.m})).slice(0,3).map(function(x){return x.m});
   var o=shuf([w.m].concat(oth));
   return {q:"معنى «"+w.w+"» إيه؟",o:o,a:o.indexOf(w.m),why:w.w+" = "+w.m+(w.ex?" — "+w.ex:"")};
  }
  var oth2=shuf(V.filter(function(x){return x.w!==w.w})).slice(0,3).map(function(x){return x.w});
  var o2=shuf([w.w].concat(oth2));
  return {q:"إيه الكلمة الإنجليزي اللي معناها «"+w.m+"»؟",o:o2,a:o2.indexOf(w.w),why:w.w+" = "+w.m+(w.ex?" — "+w.ex:"")};
 });
}
function studiedWords(){
 var V=G("VOCAB")||[],sr=jget("ss5:srs",{});
 var l=V.filter(function(w){return sr[w.w]});
 return l.length>=5?l:V;
}
function runQuick(title,qs2){
 if(!qs2||!qs2.length){alert("مفيش أسئلة لسه");return}
 try{setTab("quiz")}catch(e){}
 startQuiz(title,qs2);
}
function quickFromSubject(subj){
 var Q0=G("QUIZ")||{},mis=jget("ss5:mistakes",[]).filter(function(m){return m.subj===subj});
 if(subj==="إنجليزي"){return wordQs(studiedWords(),5)}
 var base=(Q0[subj]||[]).slice();
 return shuf(mis.concat(base));
}
function buildQuickCard(){
 var host=qs("#qhome");if(!host||qs("#fxquick"))return;
 var c=el("div","card");c.id="fxquick";
 c.appendChild(el("div","h2","امتحان سريع"));
 c.appendChild(el("div","fx-note","٥ أسئلة بتتولد من اللي ذاكرته. ده تدريب بس، مفيهوش نقاط. النقاط من امتحانات المعلم بس."));
 var g=el("div","grid2");g.style.marginTop="10px";
 var b1=el("button","btn sm","من كلماتي اللي ذاكرتها");b1.type="button";
 b1.onclick=function(){runQuick("امتحان سريع: كلمات",wordQs(studiedWords(),5))};
 var b2=el("button","btn ghost sm","من أخطائي");b2.type="button";
 b2.onclick=function(){var m=jget("ss5:mistakes",[]);if(!m.length){alert("دفتر الأخطاء فاضي. حلو!");return}runQuick("أخطائي",m)};
 g.appendChild(b1);g.appendChild(b2);c.appendChild(g);
 var ref=qs("#exbox");host.insertBefore(c,ref?ref.nextSibling:host.firstChild);
}
/* بعد كروت المراجعة */
(function(){
 var od=window.drawFC;
 if(typeof od!=="function")return;
 window.drawFC=function(){
  var words=null;
  try{if(FC.list.length&&FC.i>=FC.list.length)words=FC.list.slice()}catch(e){}
  var r=od.apply(this,arguments);
  if(words){
   var box=qs("#fcarea .card");
   if(box){var b=el("button","btn wide","امتحان سريع على الكلمات دي");b.type="button";b.style.marginTop="10px";
    b.onclick=function(){runQuick("امتحان سريع: كلمات المراجعة",wordQs(words,5))};box.appendChild(b)}
  }
  return r;
 };
})();
/* بعد ما تعلّم حصة إنها خلصت */
var qqTimer=null;
function showQQ(subj){
 var Q0=G("QUIZ")||{};
 if(subj!=="إنجليزي"&&!(Q0[subj]&&Q0[subj].length))return;
 var b=qs("#fxqq");
 if(!b){b=el("div");b.id="fxqq";document.body.appendChild(b)}
 b.innerHTML="";b.appendChild(el("div","t","خلصت حصة "+subj+". تختبر نفسك ٥ أسئلة؟"));
 var g=el("div","g");
 var y=el("button","btn sm","يلا");y.type="button";
 y.onclick=function(){b.style.display="none";runQuick("امتحان سريع: "+subj,quickFromSubject(subj))};
 var n=el("button","btn ghost sm","بعدين");n.type="button";n.onclick=function(){b.style.display="none"};
 g.appendChild(y);g.appendChild(n);b.appendChild(g);b.style.display="block";
 if(qqTimer)clearTimeout(qqTimer);qqTimer=setTimeout(function(){b.style.display="none"},25000);
}
function onSet(k,v){
 if(typeof k!=="string"||k.indexOf("ss5:t:")!==0)return;
 setTimeout(function(){syncReminders(false)},500);
 if(v!=="1")return;
 var p=k.split(":");/* ss5 t WK dk f h m */
 var dk=p[3],f=p[4]+":"+p[5];
 sched().forEach(function(d){if(d.key===dk)d.slots.forEach(function(s){if(s.f===f)showQQ(s.s)})});
}
(function(){
 try{
  var os=S.set;
  S.set=function(k,v){var r=os.apply(this,arguments);try{onSet(k,v)}catch(e){}return r};
 }catch(e){}
})();

/* ================= 3) دفتر الأخطاء ================= */
(function(){
 /* لما تجاوب صح في اختبار "أخطائي" السؤال بيتشال من الدفتر */
 document.addEventListener("click",function(ev){
  var t=ev.target;
  if(!t||!t.classList||!t.classList.contains("opt"))return;
  setTimeout(function(){
   try{
    if(!Q||Q.title!=="أخطائي")return;
    var q=Q.list[Q.i];if(!q||!t.parentNode||t.parentNode.id!=="opts")return;
    if(t.classList.contains("ok")){
     var m=jget("ss5:mistakes",[]);
     var n=m.filter(function(x){return x.q!==q.q});
     if(n.length!==m.length){jset("ss5:mistakes",n);try{renderMistakes()}catch(e){}}
    }
   }catch(e){}
  },0);
 },true);
})();

/* ================= 4) إحصائيات الأسبوع ================= */
function weekStats(){
 var S0=sched(),res={},plan={},tot=0;
 S0.forEach(function(d){d.slots.forEach(function(s){
  var h=sdur(s);plan[s.s]=(plan[s.s]||0)+h;
  var done=false;try{done=localStorage.getItem(TK(d.key,s.f))==="1"}catch(e){}
  if(done){res[s.s]=(res[s.s]||0)+h;tot+=h}
 })});
 return {done:res,plan:plan,tot:tot};
}
function fh(x){x=Math.round(x*10)/10;return arn(x%1===0?x:x.toFixed(1))}
function buildStatsCard(){
 var host=qs("#s-study");if(!host)return;
 var c=qs("#fxstats");
 if(!c){c=el("div","card");c.id="fxstats";host.insertBefore(c,host.children[1]||null)}
 c.innerHTML="";
 c.appendChild(el("div","h2","وقتك في كل مادة (الأسبوع ده)"));
 var w=weekStats(),SB=G("SUBJ")||{};
 try{jset("ss5:wkstat:"+curWK(),w.done)}catch(e){}
 var subs=Object.keys(w.plan);
 if(!subs.length){c.appendChild(el("div","fx-note","زوّد حصص في الجدول وعلّم عليها لما تخلص."));return}
 var mx=1;subs.forEach(function(k){if(w.plan[k]>mx)mx=w.plan[k]});
 subs.sort(function(a,b){return (w.done[b]||0)-(w.done[a]||0)});
 subs.forEach(function(k){
  var r=el("div","fx-row"),l=el("div","l");
  l.appendChild(el("span","",k));l.appendChild(el("span","",fh(w.done[k]||0)+" من "+fh(w.plan[k])+" ساعة"));
  var bar=el("div","fx-bar"),pl=el("i");pl.style.cssText="position:absolute;inset:0 auto 0 auto;right:0;width:"+Math.round(w.plan[k]/mx*100)+"%;background:"+(SB[k]||"#0f6b4f")+";opacity:.18";
  var dn=el("i");dn.style.cssText="position:absolute;right:0;width:"+Math.round((w.done[k]||0)/mx*100)+"%;background:"+(SB[k]||"#0f6b4f");
  bar.appendChild(pl);bar.appendChild(dn);r.appendChild(l);r.appendChild(bar);c.appendChild(r);
 });
 var mins=0;
 try{var d0=new Date();d0.setHours(0,0,0,0);for(var i=0;i<7;i++){var x=new Date(d0);x.setDate(x.getDate()-i);mins+=(jget("ss5:d:"+dayKey(x),{m:0}).m||0)}}catch(e){}
 var prev=0;try{var ks=Object.keys(localStorage).filter(function(k){return k.indexOf("ss5:wkstat:")===0&&k!=="ss5:wkstat:"+curWK()}).sort();
  if(ks.length){var o=jget(ks[ks.length-1],{});Object.keys(o).forEach(function(s){prev+=o[s]})}}catch(e){}
 var line="الإجمالي: "+fh(w.tot)+" ساعة حصص خلصتها"+(mins?" + "+arn(Math.round(mins))+" دقيقة تركيز بالمؤقت":"")+".";
 if(prev)line+=" الأسبوع اللي فات: "+fh(prev)+" ساعة.";
 c.appendChild(el("div","fx-note",line));
 c.appendChild(el("div","fx-note","الوقت بيتحسب من الحصص اللي بتعلّم عليها خلصت."));
}

/* ================= 5) تحدي النقاط (من امتحانات المعلم بس) ================= */
function myExams(){
 var o={};
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
  if(k.indexOf("ss5:exres:")===0){var r=JSON.parse(localStorage.getItem(k));if(r&&r.n)o[k.slice(10)]=[r.score|0,r.t||0]}}}catch(e){}
 return o;
}
function ptsOf(map,since){var p=0;Object.keys(map).forEach(function(k){var v=map[k];if(!since||(v[1]||0)>=since)p+=v[0]|0});return p}
function myUid(){try{var s=sessGet();return s&&s.u&&s.u.id||null}catch(e){return null}}
var PUB_BUSY=false;
function ptsPublish(){
 var uid=myUid();if(!uid||PUB_BUSY)return Promise.resolve();
 var u=jget("ss5:user",null),nm=(u&&u.n)||"";if(!nm)return Promise.resolve();
 var local=myExams();if(!Object.keys(local).length)return Promise.resolve();
 PUB_BUSY=true;
 var id="pts-u-"+uid;
 return sbGetDoc(id).then(function(r){
  var rem=(r&&r.data&&r.data.ex)||{},m={};
  Object.keys(rem).forEach(function(k){m[k]=rem[k]});
  Object.keys(local).forEach(function(k){if(!m[k]||local[k][0]>m[k][0])m[k]=local[k]});
  /* لو جهاز جديد: رجّع النقاط القديمة عن السيرفر */
  var d={v:2,n:nm.slice(0,40),pts:ptsOf(m),ex:m,t:Date.now()};
  return sbPutDoc(id,d).then(function(){return d});
 }).then(function(d){PUB_BUSY=false;return d}).catch(function(){PUB_BUSY=false});
}
window.ptsPublish=ptsPublish;
var LB=[];
function lbRender(box,tab,note){
 box.innerHTML="";
 var since=Date.now()-7*86400000,uid=myUid(),rows=LB.map(function(r){
  var d=r.data||{};return {id:r.id,n:d.n||"?",p:tab==="w"?ptsOf(d.ex||{},since):(d.pts|0),me:uid&&r.id==="pts-u-"+uid}
 }).filter(function(x){return x.p>0||x.me}).sort(function(a,b){return b.p-a.p});
 if(!rows.length){box.appendChild(el("div","fx-note","لسه مفيش نقاط. أول واحد يخلّص امتحان من امتحانات المعلم هيبان هنا."));return}
 var med=["🥇","🥈","🥉"];
 rows.slice(0,30).forEach(function(x,i){
  var r=el("div","fx-lb"+(x.me?" me":""));
  r.appendChild(el("span","rk",i<3?med[i]:arn(i+1)));
  var n=el("span","nm");n.textContent=x.n;n.setAttribute("data-notr","1");r.appendChild(n);
  r.appendChild(el("span","pt",arn(x.p)+" نقطة"));box.appendChild(r);
 });
}
function buildBoard(host,idp,beforeEl){
 if(!host||qs("#"+idp))return;
 var c=el("div","card");c.id=idp;
 c.appendChild(el("div","h2","تحدي النقاط"));
 var seg=el("div","seg");
 var ta=el("button","dchip on","الكل");ta.type="button";var tw=el("button","dchip","الأسبوع ده");tw.type="button";
 seg.appendChild(ta);seg.appendChild(tw);c.appendChild(seg);
 var list=el("div");list.style.marginTop="8px";c.appendChild(list);
 var mine=el("div","fx-note");c.appendChild(mine);
 var rf=el("button","btn ghost wide sm","حدّث");rf.type="button";rf.style.marginTop="8px";c.appendChild(rf);
 c.appendChild(el("div","fx-note","النقطة = إجابة صح في امتحان من امتحانات المعلم، وكل امتحان بيتحسب مرة واحدة. التدريب والامتحان السريع ودفتر الأخطاء والمذاكرة مبيدوش نقاط."));
 var tab="a";
 function paint(note){
  lbRender(list,tab,note);
  var l=myExams();mine.textContent="نقطك على الجهاز ده: "+arn(ptsOf(l))+(note?" · "+note:"");
 }
 function load(){
  mine.textContent="بحمّل...";
  ptsPublish().then(function(){return sbReq("/rest/v1/docs?id=like.pts-u-*&select=id,data")}).then(function(rows){
   LB=Array.isArray(rows)?rows:[];jset("ss5:lbcache",LB);paint("")
  }).catch(function(){LB=jget("ss5:lbcache",[]);paint("مفيش نت، ده آخر ترتيب اتحفظ")});
 }
 ta.onclick=function(){tab="a";ta.classList.add("on");tw.classList.remove("on");paint("")};
 tw.onclick=function(){tab="w";tw.classList.add("on");ta.classList.remove("on");paint("")};
 rf.onclick=load;
 c.__load=load;
 if(beforeEl)host.insertBefore(c,beforeEl);else host.insertBefore(c,host.firstChild);
 LB=jget("ss5:lbcache",[]);paint("");
 return c;
}

/* ---------- تشغيل ---------- */
function init(){
 buildRemCard();buildQuickCard();buildStatsCard();
 var q=qs("#qhome"),bq=q?qs("#fxquick"):null;
 buildBoard(q,"fxboard1",bq?bq.nextSibling:null);
 var nm=qs("#s-names");if(nm)buildBoard(nm,"fxboard2",nm.children[1]||null);
 syncReminders(true);
 ptsPublish();
 var nav=document.querySelectorAll("nav button");
 nav.forEach(function(b){b.addEventListener("click",function(){
  var t=b.dataset.tab;
  if(t==="quiz"){var c=qs("#fxboard1");if(c&&c.__load)c.__load()}
  if(t==="names"){var c2=qs("#fxboard2");if(c2&&c2.__load)c2.__load()}
  if(t==="study")setTimeout(buildStatsCard,50);
  if(t==="me")buildRemCard();
 })});
 try{
  var rs=window.renderStudy;
  if(typeof rs==="function")window.renderStudy=function(){var r=rs.apply(this,arguments);try{buildStatsCard()}catch(e){}return r};
 }catch(e){}
 try{
  var rl=window.renderMe;
  if(typeof rl==="function")window.renderMe=function(){var r=rl.apply(this,arguments);try{var s=qs("#fxrem div.fx-note");if(s)s.textContent=remStatus()}catch(e){}return r};
 }catch(e){}
}
(function(){var _s=window.setTab;if(typeof _s==="function")window.setTab=function(t){var r=_s.apply(this,arguments);if(t==="study")setTimeout(buildStatsCard,30);return r}})();
setTimeout(init,600);
})();

/* ================= تخصيص الشكل + تحكم المالك في اللوحات ================= */
(function(){
"use strict";
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function qs(s){return document.querySelector(s)}
function arn(n){return String(n).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]})}
function mix(a,b,t){var x=function(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})},p=x(a),q=x(b);
 return "#"+p.map(function(v,i){return ("0"+Math.round(v+(q[i]-v)*t).toString(16)).slice(-2)}).join("")}
function rgbOf(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)}).join(",")}
var PRESETS=["#0f6b4f","#1f5fa8","#6a3fb0","#c0502b","#b3265a","#0e7f86","#3b3f46"];
function pal(c){
 if(c==="#0f6b4f")return {b:"#0f6b4f",b2:"#12946c",h1:"#0b3b30",h2:"#12604f",h3:"#157a5f"};
 return {b:c,b2:mix(c,"#ffffff",.18),h1:mix(c,"#000000",.5),h2:mix(c,"#000000",.2),h3:mix(c,"#ffffff",.1)};
}
function getCfg(){var c={};try{c=JSON.parse(localStorage.getItem("ss5:custom")||"{}")}catch(e){}return {color:PRESETS.indexOf(c.color)>=0?c.color:PRESETS[0],font:(c.font>=85&&c.font<=130)?c.font:100}}
function setCfg(c){try{localStorage.setItem("ss5:custom",JSON.stringify(c))}catch(e){}}
var fs=document.createElement("style");fs.id="fxfont";document.head.appendChild(fs);
function applyCfg(){
 var c=getCfg(),p=pal(c.color),r=document.documentElement.style;
 r.setProperty("--brand",p.b);r.setProperty("--brand2",p.b2);r.setProperty("--brand-rgb",rgbOf(p.b));
 r.setProperty("--hd1",p.h1);r.setProperty("--hd2",p.h2);r.setProperty("--hd3",p.h3);
 var m=qs('meta[name="theme-color"]');if(m)m.setAttribute("content",p.h1);
 fs.textContent=c.font===100?"":"main,header{zoom:"+(c.font/100)+"}";
}
applyCfg();

var css=
".mk-sw2{width:50px;height:28px;border-radius:99px;background:#cfd8d5;position:relative;border:0;padding:0;cursor:pointer;transition:.2s}"+
".mk-sw2 b{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.25);transition:.2s}"+
".mk-sw2.on{background:var(--brand)}.mk-sw2.on b{right:25px}"+
"#fxcust .sw i{width:38px;height:38px;border-radius:50%;background:var(--c);display:block;box-shadow:0 3px 8px rgba(0,0,0,.18);cursor:pointer}"+
"#fxcust .sw i.on{outline:3px solid var(--c);outline-offset:3px;position:relative}"+
"#fxcust .sw i.on::after{content:'✓';color:#fff;font-weight:800;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal}"+
".mk-row{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:14px;margin-bottom:14px}"+
"#fxcust input[type=range]{-webkit-appearance:none;appearance:none;flex:1;height:8px;border-radius:99px;background:linear-gradient(to left,var(--brand) var(--p,42%),var(--line) var(--p,42%));outline:0;margin:0;padding:0;border:0}"+
"#fxcust input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid var(--brand);box-shadow:0 2px 6px rgba(0,0,0,.22)}"+
"#fxcust input[type=range]::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid var(--brand)}"+
".mk-prev{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-weight:700}"+
".mk-it{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:13px;padding:8px 12px;margin-bottom:7px;touch-action:none}"+
".mk-it .hd{color:#9bb0a9;font-size:20px;line-height:1;letter-spacing:-2px;cursor:grab;touch-action:none;padding:6px 2px}"+
".mk-it .ic{color:var(--brand);display:flex;width:24px;justify-content:center}.mk-it .t{flex:1;font-weight:700;font-size:14px}"+
".mk-it.drag{box-shadow:0 8px 22px rgba(0,0,0,.18);transform:scale(1.02);border-color:var(--brand);position:relative;z-index:5}"+
".fx-del{border:1px solid var(--red);color:var(--red);background:transparent;border-radius:10px;font-family:inherit;font-weight:800;font-size:12px;padding:4px 10px;cursor:pointer;margin-right:8px}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

var DEF_ORDER=[];
function navOrder(){return [].map.call(document.querySelectorAll("nav button"),function(b){return b.dataset.tab})}
function applyOrder(arr){var nav=qs("nav");if(!nav||!arr)return;arr.forEach(function(k){var b=nav.querySelector('button[data-tab="'+k+'"]');if(b)nav.appendChild(b)})}
function savedOrder(){try{var o=JSON.parse(localStorage.getItem("ss5:taborder")||"null");return Array.isArray(o)?o:null}catch(e){return null}}

function buildCust(){
 var host=qs("#s-me");if(!host||qs("#fxcust"))return;
 var cfg=getCfg();
 var c=el("div","card");c.id="fxcust";
 var h=el("div","h2","تخصيص ");h.appendChild(el("small","","شكل التطبيق"));c.appendChild(h);
 c.appendChild(el("label","lb","اللون الأساسي"));
 var sw=el("div","sw");sw.style.cssText="display:flex;gap:12px;flex-wrap:wrap;margin:8px 0 14px";
 PRESETS.forEach(function(col){var i=el("i");i.style.setProperty("--c",col);i.dataset.c=col;sw.appendChild(i)});
 c.appendChild(sw);
 var row=el("div","mk-row");row.appendChild(el("span","","الوضع الليلي"));
 var dk=el("button","mk-sw2");dk.type="button";dk.setAttribute("aria-label","الوضع الليلي");dk.appendChild(el("b"));row.appendChild(dk);c.appendChild(row);
 c.appendChild(el("label","lb","حجم الخط"));
 var fr=el("div");fr.style.cssText="display:flex;align-items:center;gap:10px;margin:8px 0 6px";
 var s1=el("span","","أ");s1.style.cssText="font-size:12px;font-weight:800";
 var rng=el("input");rng.type="range";rng.min=85;rng.max=130;rng.step=5;
 var s2=el("span","","أ");s2.style.cssText="font-size:20px;font-weight:800";
 fr.appendChild(s1);fr.appendChild(rng);fr.appendChild(s2);c.appendChild(fr);
 c.appendChild(el("div","mk-prev","معاينة: يلا نذاكر كيمياء ساعة ونص"));
 var l2=el("label","lb","ترتيب التابات تحت");l2.style.marginTop="14px";c.appendChild(l2);
 var hint=el("div","fx-note","امسك ≡ واسحب عشان تغيّر الترتيب.");hint.style.margin="2px 0 8px";c.appendChild(hint);
 var list=el("div");list.id="fxtabs";c.appendChild(list);
 var sp=el("div");sp.style.height="10px";c.appendChild(sp);
 var g=el("div","grid2");
 var rs=el("button","btn ghost sm","رجّع الأصل");rs.type="button";
 var sv=el("button","btn sm","احفظ");sv.type="button";g.appendChild(rs);g.appendChild(sv);c.appendChild(g);
 host.insertBefore(c,host.firstChild);

 function paint(){
  var cf=getCfg();
  [].forEach.call(sw.children,function(i){i.classList.toggle("on",i.dataset.c===cf.color)});
  dk.classList.toggle("on",document.documentElement.classList.contains("dark"));
  rng.value=cf.font;rng.style.setProperty("--p",((cf.font-85)/45*100)+"%");
 }
 function drawList(order){
  list.innerHTML="";
  order.forEach(function(k,idx){
   var b=document.querySelector('nav button[data-tab="'+k+'"]');if(!b)return;
   var it=el("div","mk-it");it.dataset.k=k;
   it.appendChild(el("span","hd","≡≡"));
   var ic=el("span","ic");var src=b.querySelector(".ic");if(src)ic.innerHTML=src.innerHTML;it.appendChild(ic);
   var lbl=b.cloneNode(true);var ics=lbl.querySelector(".ic");if(ics)ics.remove();
   it.appendChild(el("span","t",lbl.textContent.trim()));
   var no=el("span","",arn(idx+1));no.style.cssText="color:#9bb0a9;font-size:12px";no.className="no";it.appendChild(no);
   list.appendChild(it);
  });
 }
 function renum(){[].forEach.call(list.children,function(it,i){var n=it.querySelector(".no");if(n)n.textContent=arn(i+1)})}
 var pend=null; /* ترتيب مش محفوظ لسه */
 drawList(navOrder());
 /* سحب */
 var drag=null;
 list.addEventListener("pointerdown",function(e){
  var hd=e.target.closest&&e.target.closest(".hd");if(!hd)return;
  drag=hd.parentNode;drag.classList.add("drag");try{hd.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();
 });
 list.addEventListener("pointermove",function(e){
  if(!drag)return;
  var items=[].slice.call(list.children).filter(function(i){return i!==drag});
  var y=e.clientY,before=null;
  for(var i=0;i<items.length;i++){var r=items[i].getBoundingClientRect();if(y<r.top+r.height/2){before=items[i];break}}
  if(before!==drag.nextSibling){list.insertBefore(drag,before)}
 });
 function end(){if(!drag)return;drag.classList.remove("drag");drag=null;renum();pend=[].map.call(list.children,function(i){return i.dataset.k})}
 list.addEventListener("pointerup",end);list.addEventListener("pointercancel",end);

 [].forEach.call(sw.children,function(i){i.onclick=function(){var cf=getCfg();cf.color=i.dataset.c;setCfg(cf);applyCfg();paint()}});
 dk.onclick=function(){var on=!document.documentElement.classList.contains("dark");try{setTheme(on?"dark":"light")}catch(e){document.documentElement.classList.toggle("dark",on);localStorage.setItem("ss5:theme",on?"dark":"light")}paint()};
 rng.oninput=function(){var cf=getCfg();cf.font=+rng.value;setCfg(cf);applyCfg();paint()};
 sv.onclick=function(){
  if(pend){applyOrder(pend);try{localStorage.setItem("ss5:taborder",JSON.stringify(pend))}catch(e){}pend=null}
  try{showToast("اتحفظ التخصيص")}catch(e){}
 };
 rs.onclick=function(){
  if(!confirm("ترجّع الألوان والخط وترتيب التابات للأصل؟"))return;
  setCfg({color:PRESETS[0],font:100});applyCfg();
  applyOrder(DEF_ORDER);try{localStorage.removeItem("ss5:taborder")}catch(e){}
  pend=null;drawList(navOrder());paint();try{showToast("رجع الأصل")}catch(e){}
 };
 paint();
}
function initCust(){
 DEF_ORDER=navOrder();
 var so=savedOrder();if(so)applyOrder(so);
 applyCfg();buildCust();
 [].forEach.call(document.querySelectorAll("nav button"),function(b){b.addEventListener("click",function(){if(b.dataset.tab==="me")buildCust()})});
}
var _st=window.setTab;
if(typeof _st==="function")window.setTab=function(t){var r=_st.apply(this,arguments);if(t==="me")buildCust();return r};
setTimeout(initCust,500);

/* ---------- المالك: إضافة وحذف أسماء في لوحة الأسماء ---------- */
function owner(){try{return isOwner()}catch(e){return false}}
function putNames(l){return nbFetch({method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"stadyapp-names",data:{names:l}})})}
function ownerNames(l){
 var sec=qs("#s-names"),old=qs("#fxnbadm");if(old)old.remove();
 [].forEach.call(document.querySelectorAll("#nblist .fx-del"),function(b){b.remove()});
 if(!sec||!owner())return;
 var arr=l.slice().sort(function(a,b){return (b.t||0)-(a.t||0)});
 var rows=document.querySelectorAll("#nblist .nbrow");
 rows.forEach(function(r,i){
  var x=arr[i];if(!x)return;
  var b=el("button","fx-del","حذف");b.type="button";
  b.onclick=function(){
   if(!owner())return;
   if(!confirm("تحذف «"+String(x.n||"")+"» من لوحة الأسماء؟ مش هترجع."))return;
   b.disabled=true;
   nbFetch().then(function(o){
    var cur=nbList(o),k=-1;
    for(var j=0;j<cur.length;j++)if(cur[j].n===x.n&&cur[j].t===x.t){k=j;break}
    if(k<0)for(var j2=0;j2<cur.length;j2++)if(cur[j2].n===x.n){k=j2;break}
    if(k<0)return;cur.splice(k,1);return putNames(cur);
   }).then(function(){try{showToast("اتحذف الاسم")}catch(e){}nbLoad()}).catch(function(){b.disabled=false;alert("معرفتش أحذف، جرّب تاني")});
  };
  r.appendChild(b);
 });
 var box=el("div","card");box.id="fxnbadm";
 box.appendChild(el("div","h2","إضافة اسم"));
 var inp=el("input");inp.maxLength=40;inp.placeholder="اكتب الاسم";inp.setAttribute("data-notr","1");
 var ad=el("button","btn wide sm","أضف الاسم");ad.type="button";ad.style.marginTop="8px";
 ad.onclick=function(){
  if(!owner())return;
  var n=inp.value.trim().replace(/\s+/g," ").slice(0,40);
  if(!n){alert("اكتب الاسم");return}
  ad.disabled=true;
  nbFetch().then(function(o){
   var cur=nbList(o);
   if(cur.some(function(x){return String(x.n||"").trim().toLowerCase()===n.toLowerCase()})){alert("الاسم ده موجود بالفعل");return}
   cur.push({n:n,t:Date.now()});return putNames(cur).then(function(){inp.value="";try{showToast("اتضاف الاسم")}catch(e){}nbLoad()});
  }).then(function(){ad.disabled=false}).catch(function(){ad.disabled=false;alert("معرفتش أضيف، جرّب تاني")});
 };
 box.appendChild(inp);box.appendChild(ad);
 var lst=qs("#nblist");if(lst&&lst.parentNode)lst.parentNode.insertBefore(box,lst);
}
var onr=window.nbRender;
if(typeof onr==="function")window.nbRender=function(l){var r=onr.apply(this,arguments);try{ownerNames(l)}catch(e){}return r};

/* ---------- المالك: حذف من لوحة الشرف (اللي اتضافوا بالكود على جهازه) ---------- */
var orh=window.renderHonor;
if(typeof orh==="function"){
 window.renderHonor=function(){
  var r=orh.apply(this,arguments);
  try{
   if(!owner())return r;
   var list=honorAll(),rows=document.querySelectorAll("#honorlist .mis");
   var loc=S.js("ss5:honor",[]);
   rows.forEach(function(row,i){
    var x=list[i];if(!x||!loc.some(function(y){return y.n===x.n}))return;
    var b=el("button","fx-del","حذف");b.type="button";b.style.marginTop="6px";
    b.onclick=function(){
     if(!confirm("تحذف «"+x.n+"» من لوحة الشرف؟"))return;
     S.jset("ss5:honor",S.js("ss5:honor",[]).filter(function(y){return y.n!==x.n}));renderHonor();
    };
    row.appendChild(b);
   });
  }catch(e){}
  return r;
 };
}
})();
