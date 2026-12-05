/* ============ بيانات التطبيق (عدّل هنا) ============ */
const SUBJ={"عربي":"#0f6b4f","كيمياء":"#a8501c","فيزياء":"#1f4e79","أحياء":"#5b3a94","إنجليزي":"#9c1f43","مراجعة":"#4a4a4a"};
const ICON={"عربي":"ض","كيمياء":"ك","فيزياء":"ف","أحياء":"ح","إنجليزي":"E","مراجعة":"م"};

const PREFILL=true; /* true: جدول محمد جاهز | false: نسخة للناس تبدأ فاضية */
const TEMPLATE=[
 {day:"السبت",key:"sat",slots:[
  {s:"كيمياء",f:"09:00",t:"10:30"},{s:"عربي",f:"13:00",t:"15:00"},
  {s:"فيزياء",f:"17:00",t:"18:30"},{s:"أحياء",f:"19:00",t:"20:30"},{s:"إنجليزي",f:"20:45",t:"22:15"}]},
 {day:"الأحد",key:"sun",slots:[
  {s:"عربي",f:"13:00",t:"15:00"},{s:"كيمياء",f:"15:15",t:"16:45"},
  {s:"أحياء",f:"17:00",t:"18:30"},{s:"فيزياء",f:"19:00",t:"20:30"},{s:"إنجليزي",f:"20:45",t:"22:15"}]},
 {day:"الإثنين",key:"mon",slots:[
  {s:"عربي",f:"13:00",t:"15:00"},{s:"فيزياء",f:"17:00",t:"18:30"},
  {s:"كيمياء",f:"19:00",t:"21:00"},{s:"إنجليزي",f:"21:15",t:"22:30",d:1.5}]},
 {day:"الثلاثاء",key:"tue",slots:[
  {s:"كيمياء",f:"13:00",t:"15:00"},{s:"عربي",f:"15:15",t:"16:45"},
  {s:"فيزياء",f:"17:00",t:"18:30"},{s:"أحياء",f:"19:00",t:"20:30"},{s:"إنجليزي",f:"20:45",t:"22:15"}]},
 {day:"الأربعاء",key:"wed",slots:[
  {s:"عربي",f:"09:00",t:"10:30"},{s:"كيمياء",f:"13:00",t:"15:00"},
  {s:"أحياء",f:"17:00",t:"18:30"},{s:"فيزياء",f:"19:00",t:"20:30"},{s:"إنجليزي",f:"20:45",t:"22:15"}]},
 {day:"الخميس ★",key:"thu",slots:[
  {s:"عربي",f:"09:00",t:"10:30"},{s:"كيمياء",f:"10:45",t:"12:15"},
  {s:"فيزياء",f:"16:00",t:"18:00"},{s:"أحياء",f:"18:15",t:"20:15"},{s:"إنجليزي",f:"20:30",t:"22:30"}]},
 {day:"الجمعة ★",key:"fri",slots:[
  {s:"عربي",f:"09:00",t:"11:00"},{s:"كيمياء",f:"15:00",t:"16:30"},
  {s:"أحياء",f:"16:45",t:"18:15"},{s:"فيزياء",f:"18:30",t:"20:00"},
  {s:"مراجعة",f:"20:15",t:"21:15"},{s:"إنجليزي",f:"21:30",t:"22:30",d:1.5}]}
];

const VOCAB=[
{g:1,w:"diagnose",m:"يشخص",ex:"The doctor will diagnose the problem.",tr:"الدكتور هيشخص المشكلة."},
{g:1,w:"diagnosed",m:"مُشخَّص",ex:"He was diagnosed with the flu.",tr:"اتشخص بالإنفلونزا."},
{g:1,w:"diagnosis",m:"تشخيص",ex:"The diagnosis was clear.",tr:"التشخيص كان واضح."},
{g:1,w:"A magic no program could imitate",m:"سحر لا يمكن لبرنامج أن يقلده",ex:"Her voice is a magic no program could imitate.",tr:"صوتها سحر مفيش برنامج يقدر يقلده."},
{g:1,w:"magic",m:"سحر",ex:"I love magic tricks.",tr:"بحب ألعاب السحر."},
{g:1,w:"magical",m:"سحري",ex:"It was a magical night.",tr:"كانت ليلة سحرية."},
{g:1,w:"magically",m:"بشكل ساحر",ex:"The lights magically turned on.",tr:"النور اشتغل بشكل ساحر."},
{g:1,w:"imitation",m:"تقليد",ex:"This bag is an imitation.",tr:"الشنطة دي تقليد."},
{g:1,w:"imitate",m:"يقلد",ex:"Kids imitate their parents.",tr:"الأطفال بيقلدوا أباءهم."},
{g:1,w:"Imitate a person",m:"يقلد شخصًا",ex:"He can imitate a person's voice.",tr:"هو يقدر يقلد صوت حد."},
{g:2,w:"imitative",m:"مقلِّد",ex:"The parrot is imitative.",tr:"البغبغان مقلد."},
{g:2,w:"Deep emotion",m:"مشاعر عميقة",ex:"The song shows deep emotion.",tr:"الأغنية فيها مشاعر عميقة."},
{g:2,w:"lonely",m:"وحيد",ex:"He felt lonely at school.",tr:"حس إنه وحيد في المدرسة."},
{g:2,w:"loneliness",m:"الوحدة",ex:"Loneliness is hard.",tr:"الوحدة صعبة."},
{g:2,w:"alone",m:"بمفرده",ex:"She lives alone.",tr:"هي عايشة لوحدها."},
{g:2,w:"Plan my day",m:"أخطط يومي",ex:"I plan my day every morning.",tr:"بخطط يومي كل صباح."},
{g:2,w:"recreate",m:"يعيد الخلق / يجدد",ex:"They want to recreate the old photo.",tr:"عايزين يعيدوا الصورة القديمة."},
{g:2,w:"recreation",m:"ترفيه / تسلية",ex:"Football is my recreation.",tr:"الكورة هي ترفيهي."},
{g:2,w:"recreational",m:"ترفيهي",ex:"This is a recreational park.",tr:"دي حديقة ترفيهية."},
{g:2,w:"warm",m:"دافئ",ex:"The soup is warm.",tr:"الشوربة دافية."},
{g:3,w:"warmth",m:"دفء",ex:"I feel the warmth of the sun.",tr:"بحس بدفء الشمس."},
{g:3,w:"warmly",m:"بدفء",ex:"She welcomed us warmly.",tr:"استقبلتنا بدفء."},
{g:3,w:"A place of warmth and humanity",m:"مكان دفء وإنسانية",ex:"Our home is a place of warmth and humanity.",tr:"بيتنا مكان دفء وإنسانية."},
{g:3,w:"emotion",m:"عاطفة",ex:"Anger is a strong emotion.",tr:"الغضب عاطفة قوية."},
{g:3,w:"emotional",m:"عاطفي",ex:"It was an emotional day.",tr:"كان يوم عاطفي."},
{g:3,w:"emotionally",m:"عاطفيًا",ex:"He spoke emotionally.",tr:"اتكلم بشكل عاطفي."},
{g:3,w:"Diagnose illness",m:"يشخص مرضًا",ex:"Doctors diagnose a disease.",tr:"الدكاترة بيشخصوا المرض."},
{g:3,w:"Correct mistakes",m:"يصحح الأخطاء",ex:"The teacher corrects mistakes.",tr:"المدرس بيصحح الأخطاء."},
{g:3,w:"leading",m:"رائد / رئيسي",ex:"She plays the leading role.",tr:"هي بتلعب الدور الرئيسي."},
{g:3,w:"lead",m:"يقود",ex:"He will lead the team.",tr:"هو هيقود الفريق."},
{g:4,w:"leader",m:"قائد",ex:"A good leader listens.",tr:"القائد الشاطر بيسمع."},
{g:4,w:"Compose music",m:"يلحن الموسيقى",ex:"He likes to compose music.",tr:"هو بيحب يلحن موسيقى."},
{g:4,w:"compose",m:"يؤلف",ex:"I compose a short poem.",tr:"أنا بألف قصيدة قصيرة."},
{g:4,w:"Moved to tears",m:"أثّر حتى الدموع",ex:"The story moved me to tears.",tr:"القصة أثرت فيّ لحد الدموع."},
{g:4,w:"Introduce income",m:"يجلب دخلًا",ex:"The new job will introduce income.",tr:"الشغل الجديد هيجلب دخل."},
{g:4,w:"introduce",m:"يقدم",ex:"Let me introduce my friend.",tr:"خليني أقدم صاحبي."},
{g:4,w:"plot",m:"حبكة",ex:"The plot of the film is exciting.",tr:"حبكة الفيلم مشوقة."},
{g:4,w:"plot (v)",m:"يتآمر",ex:"They plot against him.",tr:"هم بيتآمروا عليه."},
{g:4,w:"plotting",m:"التآمر",ex:"Plotting is a bad habit.",tr:"التآمر عادة وحشة."},
{g:4,w:"soul",m:"روح",ex:"Music feeds the soul.",tr:"الموسيقى بتغذي الروح."},
{g:5,w:"soulful",m:"معبر عاطفيًا",ex:"She has a soulful voice.",tr:"صوتها معبر عاطفيًا."},
{g:5,w:"soulless",m:"بلا روح",ex:"The room feels soulless.",tr:"الأوضة حاسسها بلا روح."},
{g:5,w:"whisper (v)",m:"يهمس",ex:"Don't whisper in class.",tr:"متهمسش في الفصل."},
{g:5,w:"whisper (n)",m:"همس",ex:"I heard a whisper.",tr:"سمعت همس."},
{g:5,w:"whispered",m:"مهموس",ex:"He whispered the answer.",tr:"قال الإجابة في همس."},
{g:5,w:"Copy the words but not the soul",m:"تنسخ الكلمات وليس الروح",ex:"Some programs copy the words but not the soul.",tr:"بعض البرامج بتنسخ الكلمات مش الروح."}
];

const QUIZ={
"كيمياء":[
 {q:"في تفاعل طارد للحرارة، إشارة ΔH بتكون:",o:["موجبة","سالبة","صفر","مش بتتحدد"],a:1,why:"التفاعل الطارد بيطلق حرارة، فالإنثالبي بيقل، يعني ΔH سالبة."},
 {q:"لما نزوّد الضغط على اتزان غازي، الاتزان بيتحرك ناحية:",o:["عدد المولات الأكبر","عدد المولات الأقل","ميتحركش خالص","المتفاعلات دايمًا"],a:1,why:"زيادة الضغط بتزق الاتزان ناحية الحجم الأقل، يعني عدد مولات غاز أقل."},
 {q:"دور العامل الحفاز في تفاعل متزن:",o:["بيزوّد كمية الناتج","بيغيّر موضع الاتزان","بيوصل للاتزان أسرع من غير ما يغيّره","بيوقف التفاعل"],a:2,why:"بيقلل طاقة التنشيط فيزوّد السرعة بس، وموضع الاتزان بيفضل زي ما هو."},
 {q:"pH محلول HCl تركيزه 0.01 مولر:",o:["1","2","12","3"],a:1,why:"حمض قوي تام التأين، فـ [H+] = 0.01 = ‎10⁻² يعني pH = 2."},
 {q:"الأكسدة معناها:",o:["اكتساب إلكترونات","فقد إلكترونات","اكتساب نيوترونات","فقد بروتونات"],a:1,why:"الأكسدة فقد إلكترونات، والاختزال اكتساب إلكترونات."},
 {q:"في قانون هس، تغير الإنثالبي للتفاعل الكلي بيعتمد على:",o:["مسار التفاعل","الحالة الابتدائية والنهائية بس","سرعة التفاعل","نوع العامل الحفاز"],a:1,why:"الإنثالبي دالة حالة، فبيفرق بس البداية والنهاية مش الطريق."},
 {q:"الكتلة المولية للماء H₂O (H=1, O=16):",o:["17","18","20","16"],a:1,why:"2×1 + 16 = 18 جرام/مول."},
 {q:"زيادة درجة الحرارة في تفاعل ماص للحرارة بتخلي الاتزان:",o:["يتجه ناحية النواتج","يتجه ناحية المتفاعلات","مايتأثرش","يوقف التفاعل"],a:0,why:"الماص بياخد حرارة، فزيادتها بتزق الاتزان ناحية النواتج."}
],
"فيزياء":[
 {q:"قانون أوم: الجهد V يساوي:",o:["I × R","I ÷ R","R ÷ I","I² × R"],a:0,why:"V = I × R، ووحدة المقاومة الأوم."},
 {q:"مقاومتان 4 أوم على التوازي، المقاومة المكافئة:",o:["8 أوم","2 أوم","4 أوم","1 أوم"],a:1,why:"1/R = 1/4 + 1/4 = 1/2، يبقى R = 2 أوم."},
 {q:"في التوصيل على التوالي، شدة التيار:",o:["ثابتة في كل المقاومات","بتتقسم بينهم","بتقل تدريجيًا","بتساوي صفر"],a:0,why:"على التوالي مسار واحد، فالتيار واحد في كل الأجزاء."},
 {q:"وحدة كثافة الفيض المغناطيسي:",o:["التسلا","الفولت","الأوم","الوبر"],a:0,why:"التسلا (T) هي وحدة كثافة الفيض المغناطيسي."},
 {q:"جهاز قدرته 440 وات على 220 فولت، شدة التيار:",o:["0.5 أمبير","2 أمبير","20 أمبير","1 أمبير"],a:1,why:"I = P ÷ V = 440 ÷ 220 = 2 أمبير."},
 {q:"قانون فارادي: القوة الدافعة الحثية تتناسب مع:",o:["معدل تغير الفيض","الفيض نفسه","المقاومة","الزمن"],a:0,why:"بتتناسب مع معدل تغير الفيض بالنسبة للزمن."},
 {q:"المقاومة الكهربية لسلك بتزيد لما:",o:["طوله يزيد","مساحة مقطعه تزيد","درجة حرارته تقل","شدة التيار تزيد"],a:0,why:"R = ρL/A، فالطول بيزوّدها ومساحة المقطع بتقللها."},
 {q:"المكثف في دائرة تيار مستمر بعد اكتمال شحنه بيسلك زي:",o:["سلك","مقاومة","دائرة مفتوحة","ملف"],a:2,why:"بعد الشحن التيار بيبقى صفر، فبيتسلك كأنه فتح في الدائرة."}
],
"أحياء":[
 {q:"البناء الضوئي بيحصل في:",o:["الميتوكوندريا","البلاستيدات الخضراء","النواة","الريبوسومات"],a:1,why:"البلاستيدات الخضراء فيها الكلوروفيل اللي بيمتص الضوء."},
 {q:"الأكسجين الناتج عن البناء الضوئي مصدره:",o:["ثاني أكسيد الكربون","الماء","الجلوكوز","الكلوروفيل"],a:1,why:"تحلل الماء ضوئيًا هو اللي بيطلع الأكسجين."},
 {q:"الانقسام الميتوزي بينتج:",o:["خليتين متطابقتين جينيًا","أربع خلايا","خليتين مختلفتين جينيًا","أمشاج"],a:0,why:"الميتوزي انقسام حفظي: خليتين بنفس عدد الكروموسومات."},
 {q:"مرض الملاريا سببه:",o:["بكتيريا","فيروس","طفيل البلازموديوم","فطر"],a:2,why:"البلازموديوم طفيل أولي، وبيتنقل بأنثى بعوضة الأنوفيلس."},
 {q:"الإخصاب المزدوج في النباتات الزهرية بينتج:",o:["الزيجوت والإندوسبرم","زيجوتين","حبوب لقاح","بذرة واحدة بس"],a:0,why:"مشيج + بويضة = زيجوت (2ن)، ومشيج تاني + النواتين القطبيتين = إندوسبرم (3ن)."},
 {q:"طبيعة الإنزيمات كيميائيًا:",o:["كربوهيدرات","بروتينات","دهون","أحماض نووية"],a:1,why:"الإنزيمات بروتينات بتشتغل كعامل حفاز حيوي."},
 {q:"DNA بيتضاعف بطريقة:",o:["محافظة","نصف محافظة","عشوائية","مش بيتضاعف"],a:1,why:"كل شريط بيبقى قالب لشريط جديد، فالنتيجة جزيئين فيهم شريط قديم وجديد."},
 {q:"التنفس اللاهوائي في العضلات بينتج:",o:["إيثانول","حمض لاكتيك","ماء وأكسجين","جلوكوز"],a:1,why:"في نقص الأكسجين الجلوكوز بيتحول لحمض لاكتيك، وده اللي بيعمل الشد العضلي."}
],
"عربي":[
 {q:"«كان» وأخواتها:",o:["ترفع المبتدأ وتنصب الخبر","تنصب المبتدأ وترفع الخبر","ترفع الاثنين","تنصب الاثنين"],a:0,why:"كان وأخواتها أفعال ناقصة ترفع الاسم وتنصب الخبر."},
 {q:"«إنّ» وأخواتها:",o:["ترفع المبتدأ وتنصب الخبر","تنصب المبتدأ وترفع الخبر","ترفع الاثنين","تنصب الاثنين"],a:1,why:"إنّ وأخواتها حروف ناسخة تنصب الاسم وترفع الخبر."},
 {q:"كلمة «استخرج» همزتها:",o:["همزة وصل","همزة قطع","همزة متطرفة","مفيش همزة"],a:0,why:"الفعل الخماسي والسداسي همزته وصل، وتتكتب ألف من غير همزة."},
 {q:"الفاعل دايمًا:",o:["مرفوع","منصوب","مجرور","مجزوم"],a:0,why:"الفاعل حكمه الرفع، والعلامة بتختلف (ضمة، ألف، واو...)."},
 {q:"المفعول به دايمًا:",o:["مرفوع","منصوب","مجرور","ساكن"],a:1,why:"المفعول به منصوب، وعلامة نصبه الفتحة أو الياء أو الكسرة (جمع مؤنث)."},
 {q:"جمع «قلم»:",o:["قلمات","أقلام","قلمون","قوالم"],a:1,why:"قلم جمعها أقلام على وزن أفعال."},
 {q:"التشبيه أركانه:",o:["أربعة","ثلاثة","اثنان","خمسة"],a:0,why:"المشبه، المشبه به، أداة التشبيه، وجه الشبه."},
 {q:"«العلمُ نورٌ» نوع التشبيه:",o:["تشبيه بليغ","تشبيه مرسل","تشبيه مؤكد","تشبيه تمثيلي"],a:0,why:"اتحذفت الأداة ووجه الشبه، فبقى تشبيه بليغ."}
],
"إنجليزي":[
 {q:"He ... to school every day.",o:["go","goes","going","gone"],a:1,why:"فاعل مفرد غايب (He) بنزوّد s في المضارع البسيط."},
 {q:"I have lived here ... 2010.",o:["for","since","from","at"],a:1,why:"since مع نقطة بداية في الزمن، وfor مع مدة."},
 {q:"The book ... by Ahmed.",o:["wrote","was written","is writing","writes"],a:1,why:"مبني للمجهول في الماضي: was + التصريف الثالث."},
 {q:"She is good ... English.",o:["in","at","on","for"],a:1,why:"التعبير الثابت هو good at."},
 {q:"If I ... rich, I would travel the world.",o:["am","was","were","be"],a:2,why:"الشرط التخيلي بياخد were مع كل الضمائر."},
 {q:"He said he ... tired.",o:["is","was","were","be"],a:1,why:"في الكلام المنقول بنرجع الزمن خطوة لورا: is → was."},
 {q:"There are ... books on the desk.",o:["much","a little","a few","any"],a:2,why:"a few مع الأسماء اللي بتتعد (books)."},
 {q:"This is the ... book I have ever read.",o:["good","better","best","most good"],a:2,why:"أفعل التفضيل مع ever: the best."}
]
};

const HONOR=[];  /* لوحة الشرف: ضيف هنا {n:"الاسم",d:12,t:35,s:4,m:120} */
const SUMMARIES=[
 {s:"أحياء",id:"flower-demo",t:"التكاثر في النباتات الزهرية",demo:true,b:`
  <p>الزهرة هي عضو التكاثر في النبات الزهري.</p>
  <h4>الأعضاء</h4>
  <ul><li><b>السداة</b> (ذكري): خيط المئبر + المئبر، وفيه حبوب اللقاح.</li>
  <li><b>الكربلة</b> (أنثوي): الميسم + القلم + المبيض، والمبيض جواه البويضات.</li></ul>
  <h4>التلقيح</h4>
  <ul><li>انتقال حبوب اللقاح من المئبر للميسم.</li>
  <li>ذاتي (نفس الزهرة) أو خلطي (زهرة تانية) بالرياح أو الحشرات.</li></ul>
  <h4>الإخصاب المزدوج</h4>
  <ul><li>مشيج + البويضة = <b>الزيجوت</b> (2ن) ← جنين.</li>
  <li>مشيج تاني + النواتين القطبيتين = <b>الإندوسبرم</b> (3ن) ← غذاء البذرة.</li>
  <li>البويضة المخصبة ← بذرة، والمبيض ← ثمرة.</li></ul>`},
 {s:"أحياء",id:"takathur-pdf",t:"ملخص درس التكاثر في النباتات الزهرية — مع القاموس",d:"2026-12-03",
  b:`<p>الملخص الكامل للدرس في ملف PDF: الشرح مرتّب على أجزاء الدرس، وفي آخره قاموس المصطلحات الكامل (٦١ مصطلح) بالنطق بالعربي والمعنى.</p>
  <p>دوس على الزرار اللي تحت عشان تفتح الملف أو تنزّله.</p>`,
  f:{id:"builtin-takathur-v3",n:"ملخص التكاثر في النباتات الزهرية - مع القاموس.pdf",z:377728,u:"files/takathur-glossary-v3.pdf",
   pages:["files/takathur/p-01.jpg","files/takathur/p-02.jpg","files/takathur/p-03.jpg","files/takathur/p-04.jpg","files/takathur/p-05.jpg","files/takathur/p-06.jpg","files/takathur/p-07.jpg","files/takathur/p-08.jpg","files/takathur/p-09.jpg","files/takathur/p-10.jpg","files/takathur/p-11.jpg","files/takathur/p-12.jpg"]}}
];
/* ============ أدوات ============ */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ARD="٠١٢٣٤٥٦٧٨٩";
const ar=n=>String(n);
const pad2=n=>String(n).padStart(2,"0");
let LSOK=true;try{localStorage.setItem("__p","1");localStorage.removeItem("__p")}catch(e){LSOK=false}
const MEM={};
const S={
 get:k=>{try{if(LSOK)return localStorage.getItem(k)}catch(e){}return k in MEM?MEM[k]:null},
 set:(k,v)=>{try{if(LSOK){localStorage.setItem(k,v);return}}catch(e){}MEM[k]=v},
 del:k=>{try{if(LSOK)localStorage.removeItem(k)}catch(e){}delete MEM[k]},
 js:(k,d)=>{try{const r=S.get(k);if(r)return JSON.parse(r)}catch(e){}return d},
 jset:(k,v)=>S.set(k,JSON.stringify(v))
};
function weekStart(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+1)%7));return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())}
const WK=weekStart();
const DOW2KEY={6:"sat",0:"sun",1:"mon",2:"tue",3:"wed",4:"thu",5:"fri"};
const TODAY=DOW2KEY[new Date().getDay()];
const dayKey=d=>d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());
function fmt(hhmm){const[h,m]=hhmm.split(":").map(Number);const ap=h<12?"ص":"م";let x=h%12;if(x===0)x=12;return ar(x)+":"+ar(pad2(m))+" "+ap}
function mins(hhmm){const[h,m]=hhmm.split(":").map(Number);return h*60+m}
function dur(f,t){return (mins(t)-mins(f))/60}
function sdur(s){return (s.d!=null)?s.d:(mins(s.t)-mins(s.f))/60}
function hstr(x){return String(x)}

/* ============ التوست ============ */
const MSGS=["تمام يا بطل، خطوة كمان وخلصت","شغل صح، كمّل كده","إنت النهاردة أحسن من امبارح","كده الفرق بيبان","دوس، إنت قدها","المذاكرة بتتعب، بس بتفرق","حبة حبة والمنهج بيخلص","كل علامة بتقربك من هدفك","ثبّت كده، إنت ماشي صح","تعبك مش بيروح على الفاضي","عاش يا وحش، كمّل","مفيش حاجة صعبة على اللي بيكرر","خلّيها عادة وهتبقى سهلة","اللي بيثبت بيوصل","إنت بتعمل حاجة كتير مش بيعملوها","خطوة صغيرة كل مرة، والنتيجة كبيرة","برافو، فضل شوية وتخلص","التركيز ده سلاحك","كمّل وأنا معاك","النجاح مجموع علامات زي دي","إنت بتكبر كل يوم","طالما بدأت، خلّصها"];
const BLESS=["وصلّي على النبي ﷺ","صلّي على النبي محمد ﷺ","اللهم صلّي وسلّم على نبينا محمد ﷺ","وصلّي على الحبيب ﷺ","الصلاة على النبي ﷺ","صلّي على النبي وارتاح بالك ﷺ"];
let lastM=-1,lastB=-1,tTimer=null;
const toast=document.createElement("div");toast.id="toast";document.body.appendChild(toast);
function pick(arr,last){let i;do{i=Math.floor(Math.random()*arr.length)}while(arr.length>1&&i===last);return i}
function showToast(custom){
 const line=custom||MSGS[(lastM=pick(MSGS,lastM))];
 const bi=pick(BLESS,lastB);lastB=bi;
 toast.innerHTML="";
 const a=document.createElement("div");a.textContent=line;
 const b=document.createElement("div");b.className="bl";b.textContent=BLESS[bi];
 toast.appendChild(a);toast.appendChild(b);
 toast.classList.add("show");
 if(tTimer)clearTimeout(tTimer);
 tTimer=setTimeout(()=>toast.classList.remove("show"),3400);
}
function buzz(){try{navigator.vibrate&&navigator.vibrate(14)}catch(e){}}

/* ============ الجدول ============ */
function emptySched(){return TEMPLATE.map(d=>({day:d.day,key:d.key,slots:[]}))}
let SCHED=S.js("ss5:sched",null);
if(!SCHED){SCHED=PREFILL?JSON.parse(JSON.stringify(TEMPLATE)):emptySched()}
function saveSched(){S.jset("ss5:sched",SCHED)}
let selDay=TODAY||"sat",EDIT=false;
const TK=(dk,f)=>"ss5:t:"+WK+":"+dk+":"+f;

function tickCount(){let n=0;SCHED.forEach(d=>d.slots.forEach(s=>{if(S.get(TK(d.key,s.f))==="1")n++}));return n}
function slotTotal(){return SCHED.reduce((a,d)=>a+d.slots.length,0)}

function renderHeader(){
 const tot=slotTotal(),done=tickCount();
 $("#hcount").textContent=ar(done)+" من "+ar(tot);
 $("#hbar").style.width=(tot?Math.round(done/tot*100):0)+"%";
 const h=new Date().getHours();
 const uu=S.js("ss5:user",null);const nm=(uu&&uu.n)?uu.n.split(" ")[0]:"محمد";
 $("#hgreet").textContent=h<12?"صباح الخير يا "+nm:h<18?"يلا نكمّل يا "+nm:"آخر اليوم، كمّل";
}
function renderDays(){
 const box=$("#days");box.innerHTML="";
 SCHED.forEach(d=>{
  const b=document.createElement("button");
  b.className="dchip"+(d.key===selDay?" on":"")+(d.key===TODAY?" today":"");
  b.textContent=d.day;
  b.onclick=()=>{selDay=d.key;renderDays();renderSlots()};
  box.appendChild(b);
 });
}
function renderSlots(){
 const d=SCHED.find(x=>x.key===selDay)||SCHED[0];
 const box=$("#slots");box.innerHTML="";
 if(SCHED.reduce((a,x)=>a+x.slots.length,0)===0){
  box.innerHTML='<div class="card"><div class="h2">أهلاً بيك</div><div style="font-size:13px;color:#4b615a;margin-bottom:10px">'+
   'ده تطبيق من عمل محمد الشحات. ابدأ جدولك: اضغط "تعديل الجدول" وزوّد حصصك يوم بيوم، أو ابدأ من قالب جاهز وعدّل عليه.</div>'+
   '<button class="btn wide sm" id="usetpl">استخدم قالب جاهز</button></div>';
  $("#usetpl").onclick=()=>{SCHED=JSON.parse(JSON.stringify(TEMPLATE));saveSched();renderDays();renderSlots();renderHeader();renderHours()};
  $("#daytot").textContent="";$("#daygoal").textContent="";renderAddBox(d);return;
 }
 const th=d.slots.reduce((a,s)=>a+sdur(s),0);
 const nowMin=new Date().getHours()*60+new Date().getMinutes();
 let done=0;
 d.slots.forEach(s=>{if(S.get(TK(d.key,s.f))==="1")done++});
 $("#daytot").textContent="إجمالي اليوم "+hstr(th)+" ساعة · "+ar(d.slots.length)+" حصص";
 const goal=S.js("ss5:goal",null)||{};
 $("#daygoal").textContent="هدفك: "+ar(goal[d.key]||d.slots.length)+" · خلصت "+ar(done);
 if(!d.slots.length){box.innerHTML='<div class="card empty">مفيش حصص في اليوم ده. اضغط "تعديل الجدول" وزوّد.</div>'}
 d.slots.forEach((s,idx)=>{
  const isDone=S.get(TK(d.key,s.f))==="1";
  const isNow=d.key===TODAY&&nowMin>=mins(s.f)&&nowMin<mins(s.t);
  const el=document.createElement("div");
  el.className="slot"+(isDone?" done":"")+(isNow?" now":"");
  el.innerHTML='<span class="box">✓</span><div class="mid"><div class="subj"><i style="background:'+(SUBJ[s.s]||"#666")+
   '"></i>'+s.s+(isNow?' <span class="tag">دلوقتي</span>':'')+'</div><div class="time">'+fmt(s.f)+' – '+fmt(s.t)+
   '</div></div><span class="dur">'+hstr(sdur(s))+' س</span>';
  el.onclick=()=>{
   if(EDIT)return;
   if(S.get(TK(d.key,s.f))==="1")S.set(TK(d.key,s.f),"0");
   else{S.set(TK(d.key,s.f),"1");logDay(1);showToast();buzz()}
   renderSlots();renderHeader();renderStudy();
  };
  if(EDIT){
   const b=document.createElement("button");b.className="del";b.textContent="×";
   b.onclick=e=>{e.stopPropagation();if(confirm("تحذف الحصة دي؟")){d.slots.splice(idx,1);saveSched();renderSlots();renderHeader();renderHours()}};
   el.appendChild(b);
  }
  box.appendChild(el);
 });
 renderAddBox(d);
}
function renderAddBox(d){
 const box=$("#addbox");box.innerHTML="";
 if(!EDIT)return;
 const c=document.createElement("div");c.className="card";
 c.innerHTML='<div class="h2">أضف حصة <small>'+d.day+'</small></div>'+
  '<div class="grid2"><div><label class="lb">من</label><input type="time" id="nf" value="16:00"></div>'+
  '<div><label class="lb">لـ</label><input type="time" id="nt" value="17:30"></div></div>'+
  '<label class="lb">المادة</label><select id="ns"></select><div style="height:9px"></div>'+
  '<button class="btn wide sm" id="nadd2">أضف</button>';
 box.appendChild(c);
 const sel=c.querySelector("#ns");
 Object.keys(SUBJ).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=k;sel.appendChild(o)});
 c.querySelector("#nadd2").onclick=()=>{
  const f=c.querySelector("#nf").value,t=c.querySelector("#nt").value;
  if(!f||!t||mins(t)<=mins(f)){alert("اتأكد من الوقت");return}
  d.slots.push({s:sel.value,f:f,t:t});
  d.slots.sort((a,b)=>mins(a.f)-mins(b.f));
  saveSched();renderSlots();renderHeader();renderHours();
 };
}
function renderHours(){
 const t={};SCHED.forEach(d=>d.slots.forEach(s=>{t[s.s]=(t[s.s]||0)+sdur(s)}));
 const box=$("#hchips");box.innerHTML="";
 Object.keys(t).forEach(k=>{
  const c=document.createElement("span");c.className="chip";
  c.innerHTML='<b style="color:'+(SUBJ[k]||"#333")+'">'+k+'</b> '+hstr(t[k])+' س';
  box.appendChild(c);
 });
 $("#wtot").textContent=hstr(Object.values(t).reduce((a,b)=>a+b,0))+" ساعة";
}
$("#editbtn").onclick=()=>{EDIT=!EDIT;$("#editbtn").textContent=EDIT?"خلصت التعديل":"تعديل الجدول";$("#editbtn").classList.toggle("gold",EDIT);renderSlots()};
$("#reset").onclick=()=>{
 if(!confirm("تمسح كل علامات الأسبوع ده؟"))return;
 SCHED.forEach(d=>d.slots.forEach(s=>S.del(TK(d.key,s.f))));
 renderSlots();renderHeader();renderStudy();
};
$("#icsbtn").onclick=()=>{
 const BY={sat:"SA",sun:"SU",mon:"MO",tue:"TU",wed:"WE",thu:"TH",fri:"FR"};
 const DW={sat:6,sun:0,mon:1,tue:2,wed:3,thu:4,fri:5};
 const now=new Date();const stamp=now.getUTCFullYear()+pad2(now.getUTCMonth()+1)+pad2(now.getUTCDate())+"T"+pad2(now.getUTCHours())+pad2(now.getUTCMinutes())+"00Z";
 let out=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Mozakerty//AR","CALSCALE:GREGORIAN","METHOD:PUBLISH"];
 SCHED.forEach(d=>d.slots.forEach((s,i)=>{
  const base=new Date(now);base.setHours(0,0,0,0);
  base.setDate(base.getDate()+((DW[d.key]-base.getDay()+7)%7));
  const st=new Date(base);st.setHours(Math.floor(mins(s.f)/60),mins(s.f)%60,0,0);
  const en=new Date(base);en.setHours(Math.floor(mins(s.t)/60),mins(s.t)%60,0,0);
  const ds=x=>x.getFullYear()+pad2(x.getMonth()+1)+pad2(x.getDate())+"T"+pad2(x.getHours())+pad2(x.getMinutes())+"00";
  out.push("BEGIN:VEVENT","UID:mz-"+d.key+"-"+i+"-"+WK+"@mozakerty",
   "DTSTAMP:"+stamp,"DTSTART:"+ds(st),"DTEND:"+ds(en),
   "RRULE:FREQ=WEEKLY;BYDAY="+BY[d.key],
   "SUMMARY:مذاكرة "+s.s,"DESCRIPTION:من تطبيق مجتهد",
   "BEGIN:VALARM","TRIGGER:-PT5M","ACTION:DISPLAY","DESCRIPTION:بعد ٥ دقايق: "+s.s,"END:VALARM",
   "END:VEVENT");
 }));
 out.push("END:VCALENDAR");
 const blob=new Blob([out.join("\r\n")],{type:"text/calendar;charset=utf-8"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="jadwal-mohamed.ics";
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
 showToast("الملف نزل. افتحه وهيضيف الحصص على تقويمك");
};

/* ============ مذاكرة: مؤقت + هدف + إحصائيات ============ */
function logDay(ticks,min){
 const k="ss5:d:"+dayKey(new Date());
 const cur=S.js(k,{t:0,m:0});
 cur.t+=ticks||0;cur.m+=min||0;
 S.jset(k,cur);
}
let TM={mode:25,brk:false,total:25*60,left:25*60,run:false,iv:null,last:0};
/* تنبيه نهاية المؤقت وهو خارج التطبيق:
   في الأندرويد (APK) بينزل كإنذار نظام عن طريق جسر native.js.
   في المتصفح بيتعرض من الـservice worker لأن new Notification ممنوعة والصفحة في الخلفية. */
function timerRemSync(){
 try{
  window.__timerRem=(TM.run&&!TM.brk)?{id:"timer-end",title:"خلصت جلسة المذاكرة ⏰",body:"خد استراحة ٥ دقايق وبعدها نكمّل",atEpochMs:Date.now()+TM.left*1000}:null;
  if(window.MujtahidSyncReminders)window.MujtahidSyncReminders();
 }catch(e){}
}
function notifyEnd(title,body){
 try{
  if(document.hidden&&"serviceWorker" in navigator&&window.Notification&&Notification.permission==="granted"){
   navigator.serviceWorker.ready.then(function(r){r.showNotification(title,{body:body,dir:"rtl",tag:"mujtahid-timer"})}).catch(function(){});
   return;
  }
 }catch(e){}
 if(window.Notification&&Notification.permission==="granted"){try{new Notification(title,{body:body})}catch(e){}}
}
function renderTimer(){
 $("#ttime").textContent=ar(pad2(Math.floor(TM.left/60)))+":"+ar(pad2(TM.left%60));
 $("#tlabel").textContent=TM.run?"شغال":"جاهز";
 const p=100-(TM.left/TM.total*100);
 $("#circle").style.setProperty("--p",p.toFixed(1));
 const sess=S.js("ss5:sess:"+dayKey(new Date()),0);
 $("#sesscount").textContent=ar(sess)+" جلسة النهاردة";
}
function setMode(m,brk){
 stopTimer();$("#tstart").textContent="ابدأ";
 TM.mode=m;TM.brk=!!brk;TM.total=m*60;TM.left=TM.total;
 $$("[data-mode]").forEach(b=>b.classList.toggle("on",+b.dataset.mode===m&&(b.dataset.mode==="5")===TM.brk));
 $("#tmin").value=m;
 renderTimer();
 $("#tlabel").textContent=TM.brk?"استراحة":"تركيز";
}
function setCustom(){
 var raw=String($("#tmin").value||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}).trim();
 var er=$("#terr");
 var n=Number(raw);
 if(!raw||!isFinite(n)||Math.floor(n)!==n||n<1||n>240){
  er.textContent="اكتب عدد دقايق صحيح من ١ لـ ٢٤٠";er.style.display="block";return false}
 er.style.display="none";
 S.set("ss5:tmin",String(n));
 setMode(n,false);
 return true;
}
function stopTimer(){if(TM.iv){clearInterval(TM.iv);TM.iv=null}TM.run=false}
function tickStep(){
 var nw=Date.now(),dl=Math.max(1,Math.round((nw-TM.last)/1000));TM.last=nw;TM.left-=dl;
 if(TM.left<=0){
  stopTimer();$("#tstart").textContent="ابدأ";
  S.del("ss5:tmstate");timerRemSync();
  if(!TM.brk){
   const k="ss5:sess:"+dayKey(new Date());S.set(k,String((+S.get(k)||0)+1));
   logDay(0,TM.total/60);
   showToast("خلصت "+ar(TM.total/60)+" دقيقة تركيز! خد استراحة ٥ دقايق");
   notifyEnd("خلصت جلسة المذاكرة ⏰","خد استراحة ٥ دقايق وبعدها نكمّل");
  }else{showToast("خلصت الاستراحة، يلا نرجع نذاكر")}
  buzz();
  TM.left=TM.total;renderStudy();
 }
 renderTimer();
}
function runTick(){TM.iv=setInterval(tickStep,1000)}
$("#tstart").onclick=()=>{
 if(!TM.run&&String($("#tmin").value)!==String(TM.mode)){if(!setCustom())return}
 if(TM.run){stopTimer();$("#tstart").textContent="كمّل";S.del("ss5:tmstate");timerRemSync();renderTimer();return}
 TM.run=true;$("#tstart").textContent="وقف";TM.last=Date.now();
 S.jset("ss5:tmstate",{endAt:Date.now()+TM.left*1000,total:TM.total,brk:TM.brk,mode:TM.mode});
 timerRemSync();
 runTick();
 renderTimer();
};
$("#treset").onclick=()=>{stopTimer();TM.left=TM.total;$("#tstart").textContent="ابدأ";S.del("ss5:tmstate");timerRemSync();renderTimer()};

$$("[data-mode]").forEach(b=>b.onclick=()=>{$("#terr").style.display="none";setMode(+b.dataset.mode,b.dataset.mode==="5")});
$("#tset").onclick=setCustom;
$("#tmin").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();setCustom()}});
(function(){var m=+S.get("ss5:tmin");if(m>=1&&m<=240&&Math.floor(m)===m)setMode(m,false);else $("#tmin").value=25})();
/* لو قفل التطبيق والمؤقت شغال: بيكمّل من مكانه، ولو خلص وهو مقفول بتتسجل الجلسة */
(function(){
 try{
  var st=S.js("ss5:tmstate",null);
  if(!st||!st.endAt)return;
  var left=Math.round((st.endAt-Date.now())/1000);
  S.del("ss5:tmstate");
  if(left<=0){
   if(!st.brk){
    const k="ss5:sess:"+dayKey(new Date());S.set(k,String((+S.get(k)||0)+1));
    logDay(0,(st.total||1500)/60);
    showToast("خلصت جلسة المذاكرة اللي بدأتها 👏");
   }
   return;
  }
  TM.mode=st.mode||25;TM.brk=!!st.brk;TM.total=st.total||TM.mode*60;TM.left=left;
  TM.run=true;TM.last=Date.now();
  $("#tstart").textContent="وقف";
  $$("[data-mode]").forEach(b=>b.classList.toggle("on",+b.dataset.mode===TM.mode&&(b.dataset.mode==="5")===TM.brk));
  $("#tmin").value=TM.mode;
  $("#tlabel").textContent=TM.brk?"استراحة":"تركيز";
  timerRemSync();
  runTick();
 }catch(e){}
})();

function renderGoal(){
 const d=SCHED.find(x=>x.key===TODAY)||SCHED[0];
 const goal=S.js("ss5:goal",{});const g=goal[d.key]||d.slots.length;
 goal[d.key]=g;S.jset("ss5:goal",goal);
 let done=0;d.slots.forEach(s=>{if(S.get(TK(d.key,s.f))==="1")done++});
 $("#goalnow").textContent=ar(done)+" من "+ar(g);
 $("#goallbl").textContent=done>=g?"خلصت هدف النهاردة":"كمّل";
}
$("#gplus").onclick=()=>{const goal=S.js("ss5:goal",{});const d=TODAY||"sat";goal[d]=(goal[d]||(SCHED.find(x=>x.key===d)||{slots:[]}).slots.length)+1;S.jset("ss5:goal",goal);renderGoal()};
$("#gminus").onclick=()=>{const goal=S.js("ss5:goal",{});const d=TODAY||"sat";const base=(SCHED.find(x=>x.key===d)||{slots:[]}).slots.length;goal[d]=Math.max(0,(goal[d]||base)-1);S.jset("ss5:goal",goal);renderGoal()};

function streak(){
 let n=0;const d=new Date();d.setHours(0,0,0,0);
 for(let i=0;i<90;i++){
  const k="ss5:d:"+dayKey(d);const v=S.js(k,{t:0,m:0});
  if(v.t>0||v.m>0||v.a){n++;d.setDate(d.getDate()-1)}
  else if(i===0){d.setDate(d.getDate()-1)}else break;
 }
 return n;
}
const STK_MILE=[3,7,14,21,30,50,100];
function markStudy(){
 const k="ss5:d:"+dayKey(new Date());const v=S.js(k,{t:0,m:0});
 if(!v.a){v.a=1;S.jset(k,v)}
 const n=streak();
 if(STK_MILE.indexOf(n)>=0&&S.get("ss5:stkcel")!==k+":"+n){
  S.set("ss5:stkcel",k+":"+n);
  showToast("🔥 "+ar(n)+(n<=10?" أيام":" يوم")+" ورا بعض! متكسرهاش");
 }
}
function renderStats(){
 const _stk=streak();
 $("#stStreak").textContent=ar(_stk);
 const _sb=$("#streakbig"),_sm=$("#streakmsg");
 if(_sb){
  _sb.textContent=_stk===0?"🔥 0":_stk===1?"🔥 يوم واحد":_stk===2?"🔥 يومين ورا بعض":_stk<=10?"🔥 "+ar(_stk)+" أيام ورا بعض":"🔥 "+ar(_stk)+" يوم ورا بعض";
  _sm.textContent=_stk===0?"ابدأ سلسلتك النهاردة: جلسة مذاكرة أو مراجعة كروت وتحسبلك":
   _stk===1?"أول يوم! ذاكر بكرة كمان وتبقى سلسلة":
   _stk<7?"شكلك جامد، متكسرهاش":"أسطورة! ماشي "+ar(_stk)+" يوم من غير ما توقف";
 }
 $("#stDone").textContent=ar(tickCount())+"/"+ar(slotTotal());
 let m=0;const d=new Date();d.setHours(0,0,0,0);
 const days=[];
 for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(x.getDate()-i);days.push(x)}
 days.forEach(x=>{const v=S.js("ss5:d:"+dayKey(x),{t:0,m:0});m+=v.m});
 $("#stMin").textContent=ar(Math.round(m));
 const pct=slotTotal()?Math.round(tickCount()/slotTotal()*100):0;
 $("#statweek").textContent="خلصت "+ar(pct)+"% من الأسبوع";
 const box=$("#bars");box.innerHTML="";
 const names=["أحد","إتنين","تلات","أربع","خميس","جمعة","سبت"];
 let max=1;days.forEach(x=>{const v=S.js("ss5:d:"+dayKey(x),{t:0,m:0});if(v.t>max)max=v.t});
 days.forEach(x=>{
  const v=S.js("ss5:d:"+dayKey(x),{t:0,m:0});
  const col=document.createElement("div");col.className="col";
  const h=Math.max(4,Math.round((v.t/max)*58));
  col.innerHTML='<div class="b'+(v.t>0?" on":"")+'" style="height:'+h+'px"></div><div class="d">'+names[x.getDay()]+'</div>';
  box.appendChild(col);
 });
}
function renderExams(){
 const ex=S.js("ss5:exams",{});const box=$("#exams");box.innerHTML="";
 Object.keys(SUBJ).forEach(k=>{
  if(k==="مراجعة")return;
  const row=document.createElement("div");row.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:7px";
  let left="";
  if(ex[k]){
   const dd=Math.ceil((new Date(ex[k]+"T09:00:00")-new Date())/86400000);
   left='<span style="font-weight:800;color:'+(dd<=7?"#c0392b":"#0f6b4f")+';font-size:12.5px;min-width:74px;text-align:left">'+(dd>=0?"باقي "+ar(dd)+" يوم":"عدّى")+'</span>';
  }
  row.innerHTML='<span style="width:8px;height:8px;border-radius:99px;background:'+SUBJ[k]+'"></span>'+
   '<span style="flex:1;font-weight:700;font-size:13px">'+k+'</span>'+left+
   '<input type="date" data-ex="'+k+'" value="'+(ex[k]||"")+'" style="width:140px;padding:6px 8px;font-size:12px">';
  box.appendChild(row);
 });
 $$("[data-ex]").forEach(inp=>inp.onchange=()=>{
  const ex2=S.js("ss5:exams",{});ex2[inp.dataset.ex]=inp.value;S.jset("ss5:exams",ex2);renderExams();
 });
}
function renderStudy(){renderTimer();renderGoal();renderStats();renderExams()}

/* ============ الكلمات + الكروت ============ */
const BOX_DAYS=[0,1,2,4,8,15,30];
function srs(){return S.js("ss5:srs",{})}
function renderVocab(){
 $("#vcount").textContent=ar(VOCAB.length)+" كلمة";
 const st=srs();const today=dayKey(new Date());
 let due=0;VOCAB.forEach(w=>{const x=st[w.w];if(!x||x.due<=today)due++});
 $("#duecount").textContent=due?ar(due)+" كارت مستني":"كله متظبط";
 const gb=$("#vgroups");gb.innerHTML="";
 const mk=(n,l)=>{const b=document.createElement("button");b.className="dchip"+(vg===n?" on":"");b.textContent=l;b.onclick=()=>{vg=n;renderVocab()};return b};
 gb.appendChild(mk(0,"الكل"));
 for(let i=1;i<=5;i++)gb.appendChild(mk(i,"مجموعة "+ar(i)));
 if(VOCAB.some(w=>w.g===6))gb.appendChild(mk(6,"كلماتي"));
 const box=$("#vlist");box.innerHTML="";
 VOCAB.filter(w=>vg===0||w.g===vg).forEach(w=>{
  const el=document.createElement("div");el.className="word";
  el.innerHTML='<div class="w">'+w.w+'<span>'+(w.g===6?'كلماتي':'مجموعة '+ar(w.g))+'</span></div><div class="m">'+w.m+'</div>'+
   '<div class="ex"><b>'+w.ex+'</b><br>'+w.tr+'</div>';
  el.onclick=()=>el.classList.toggle("open");
  box.appendChild(el);
 });
 renderSrsOver();
}
function renderSrsOver(){
 const el=$("#srsover");if(!el)return;
 const st=srs();
 let master=0,learning=0,hard=0;
 VOCAB.forEach(w=>{const x=st[w.w];if(!x)return;
  if(x.box>=4)master++;
  else if(x.box<=1&&(x.fails||0)>0)hard++;
  else learning++});
 const tot=VOCAB.length||1;
 const pct=Math.round(master/tot*100);
 el.innerHTML='<div style="display:flex;justify-content:space-between;font-size:12px;color:#4b615a;margin-bottom:4px"><span>متقن '+ar(master)+' من '+ar(VOCAB.length)+' كلمة</span><span>'+ar(pct)+'%</span></div>'+
  '<div style="height:8px;background:#e7efe9;border-radius:99px;overflow:hidden;margin-bottom:9px"><div style="height:100%;width:'+pct+'%;background:#0f6b4f;border-radius:99px"></div></div>';
 const hb=$("#fchard");
 if(hard>0){
  hb.style.display="block";
  hb.textContent="راجع الكلمات اللي بتتعبك ("+ar(hard)+")";
  hb.onclick=()=>{
   const st2=srs();
   const list=VOCAB.filter(w=>{const x=st2[w.w];return x&&x.box<=1&&(x.fails||0)>0});
   startFC(shuffle(list).slice(0,10));
  };
 }else hb.style.display="none";
}
let vg=0,FC={list:[],i:0,rq:{}};
function buildQueue(){
 const st=srs();const today=dayKey(new Date());
 let q=VOCAB.filter(w=>{const x=st[w.w];return !x||x.due<=today});
 if(q.length<5){
  q=VOCAB.slice().sort((a,b)=>((st[a.w]||{box:0}).box)-((st[b.w]||{box:0}).box)).slice(0,10);
 }
 return shuffle(q).slice(0,10);
}
function startFC(list){
 FC={list:Array.isArray(list)?list:buildQueue(),i:0,rq:{}};
 $("#fcarea").scrollIntoView({behavior:"smooth",block:"center"});
 drawFC();
}
function drawFC(){
 const box=$("#fcarea");
 if(!FC.list.length||FC.i>=FC.list.length){
  if(FC.i>0)markStudy();
  box.innerHTML='<div class="card empty">خلصت الكروت! ارجع بكرة وهتلاقي مراجعة جديدة</div>';
  renderVocab();return;
 }
 const w=FC.list[FC.i];
 box.innerHTML='<div class="card"><div class="qmeta"><span>كارت '+ar(FC.i+1)+" من "+ar(FC.list.length)+
  '</span><span>'+(w.g===6?'كلماتي':'مجموعة '+ar(w.g))+'</span></div>'+
  '<div class="fc" id="fc"><div class="inner"><div class="face"><div class="big">'+w.w+
  '</div><div class="sm">دوس تقلب الكارت</div></div><div class="face back"><div class="big" style="font-size:18px">'+w.m+
  '</div><div class="sm">'+w.ex+'<br>'+w.tr+'</div></div></div></div>'+
  '<div id="fcbtns" style="display:none" class="grid3"><button class="btn ghost sm" id="b0">مش عارف</button>'+
  '<button class="btn ghost sm" id="b1">صعب</button><button class="btn sm" id="b2">عرفتها</button></div></div>';
 $("#fc").onclick=()=>{$("#fc").classList.add("flip");$("#fcbtns").style.display="grid"};
 $("#b0").onclick=()=>grade(0);
 $("#b1").onclick=()=>grade(1);
 $("#b2").onclick=()=>grade(2);
}
function grade(g){
 const w=FC.list[FC.i];const st=srs();
 const cur=st[w.w]||{box:0,due:"",fails:0,wins:0};
 let box=cur.box;
 if(g===0)box=0; else if(g===1)box=Math.max(0,box); else box=Math.min(6,box+1);
 const d=new Date();d.setDate(d.getDate()+BOX_DAYS[box]);
 cur.box=box;cur.due=dayKey(d);
 if(g===0)cur.fails=(cur.fails||0)+1;
 if(g===2)cur.wins=(cur.wins||0)+1;
 st[w.w]=cur;
 S.jset("ss5:srs",st);
 if(g===2){showToast();buzz()}
 FC.i++;
 FC.rq=FC.rq||{};
 const rq=FC.rq[w.w]||0;
 if(g===0&&rq<2){FC.rq[w.w]=rq+1;FC.list.splice(Math.min(FC.list.length,FC.i+3),0,w)}
 else if(g===1&&rq<1){FC.rq[w.w]=rq+1;FC.list.push(w)}
 drawFC();
}
$("#fcstart").onclick=startFC;
