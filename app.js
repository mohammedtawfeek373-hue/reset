const KEY="reset_app_v1";
const defaults={startDate:null,logs:[],sessions:[],reminder:false};
let data=loadData(),selectedMood=3,urgeStep=0,timerInterval=null,remaining=600;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function loadData(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {...defaults}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderAll()}
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function fmtDate(s){if(!s)return"لم تبدأ بعد";return new Date(s+"T12:00:00").toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"})}
function daysSince(s){if(!s)return 0;return Math.max(0,Math.floor((new Date(today()+"T00:00:00")-new Date(s+"T00:00:00"))/86400000))}
function showView(name){$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));if(name==="insights")renderInsights();if(name==="challenges")renderChallenges();window.scrollTo({top:0,behavior:"smooth"})}
$$("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-nav]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.nav)));
$("#todayLabel").textContent=new Date().toLocaleDateString("ar-EG",{weekday:"short",day:"numeric",month:"short"});
$("#startJourneyBtn").onclick=()=>openModal(`<p class="eyebrow">بداية جديدة</p><h2>تحديد بداية الرحلة</h2><p>اختار التاريخ اللي بدأت فيه الامتناع. ده مجرد مؤشر متابعة، مش مقياس لقيمتك أو نجاحك.</p><input type="date" id="startInput" value="${data.startDate||today()}" max="${today()}"><button class="primary-btn full" id="saveStart">حفظ تاريخ البداية</button>`);
function openModal(html){$("#modalBody").innerHTML=html;$("#modal").showModal();$("#modalBody").querySelector("#saveStart")?.addEventListener("click",()=>{data.startDate=$("#startInput").value||today();save();$("#modal").close()})}
$("#modalClose").onclick=()=>$("#modal").close();$("#modal").addEventListener("click",e=>{if(e.target===$("#modal"))$("#modal").close()});
$("#urgeLevel").oninput=e=>$("#urgeLevelValue").textContent=e.target.value+"/10";
const steps=[["ابعد عن المحفز","اقفل الصفحة أو التطبيق اللي بيحفزك، وحط الموبايل بعيد عن إيدك."],["غيّر المكان","قوم من مكانك وروح لمكان مفتوح أو اقعد مع ناس لو تقدر."],["هدّي جسمك","خد شهيق هادي 4 ثواني، وطلّع النفس 6 ثواني. كرر براحتك."],["اختار فعل بديل","اشرب مية، امشِ شوية، أو ابعت رسالة لشخص تثق فيه."]];
function updateTimer(){let m=Math.floor(remaining/60),s=remaining%60;$("#timerText").textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")}
function stopTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null}
$("#beginUrgeBtn").onclick=()=>{urgeStep=0;remaining=600;$("#urgeIntro").classList.add("hidden");$("#urgeActive").classList.remove("hidden");setUrgeStep();updateTimer();stopTimer();timerInterval=setInterval(()=>{remaining--;updateTimer();if(remaining<=0){stopTimer();$("#timerText").textContent="00:00";$("#urgeStepTitle").textContent="أحسنت إنك اديت نفسك مساحة";$("#urgeStepText").textContent="قيّم إحساسك دلوقتي. تقدر تكمل بخطوة تانية أو تنهي الجلسة.";$("#nextUrgeStep").textContent="إنهاء الجلسة"}},1000)};
function setUrgeStep(){let s=steps[urgeStep];$("#urgeStepTitle").textContent=s[0];$("#urgeStepText").textContent=s[1];$("#stepDots").innerHTML=steps.map((_,i)=>`<i class="${i<=urgeStep?"on":""}"></i>`).join("");$("#nextUrgeStep").textContent=urgeStep===3?"إنهاء الجلسة":"الخطوة التالية"}
$("#nextUrgeStep").onclick=()=>{if(urgeStep>=3||remaining<=0){finishUrge();return}urgeStep++;setUrgeStep()};
$("#endUrgeBtn").onclick=finishUrge;
function finishUrge(){stopTimer();data.sessions.push({date:today(),level:Number($("#urgeLevel").value),trigger:$("#urgeTrigger").value});save();$("#urgeActive").classList.add("hidden");$("#urgeIntro").classList.remove("hidden");openModal(`<p class="eyebrow">لحظة وعي</p><h2>إيه إحساسك دلوقتي؟</h2><p>حتى لو الرغبة لسه موجودة، مجرد إنك وقفت وخدت مساحة دي خطوة تستحق التقدير.</p><button class="primary-btn full" id="closeDone">تمام</button>`);$("#closeDone").onclick=()=>$("#modal").close()}
$("#moodOptions").addEventListener("click",e=>{let b=e.target.closest("[data-mood]");if(!b)return;selectedMood=Number(b.dataset.mood);$$("[data-mood]").forEach(x=>x.classList.toggle("selected",x===b))});
$("#sleepHours").oninput=e=>$("#sleepValue").textContent=e.target.value+" ساعات";$("#stressLevel").oninput=e=>$("#stressValue").textContent=e.target.value+"/10";
$("#journalForm").onsubmit=e=>{e.preventDefault();let log={date:today(),mood:selectedMood,sleep:Number($("#sleepHours").value),stress:Number($("#stressLevel").value),trigger:$("#journalTriggers").value,note:$("#journalNote").value.trim()};let idx=data.logs.findIndex(x=>x.date===today());if(idx>=0)data.logs[idx]=log;else data.logs.push(log);save();$("#journalFeedback").textContent="اتحفظ تسجيل يومك بنجاح ✓";$("#journalNote").value=""};
function last7(){let out=[];for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);let key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");out.push({key,label:d.toLocaleDateString("ar-EG",{weekday:"short"}),log:data.logs.find(x=>x.date===key)})}return out}
function chart(id,field,max){let items=last7();$(id).innerHTML=items.map(x=>{let val=x.log?x.log[field]:0;return `<div class="bar-col"><b>${x.log?val:"—"}</b><div class="bar" style="height:${x.log?Math.max(4,val/max*88):3}px;opacity:${x.log?1:.2}"></div><small>${x.label}</small></div>`}).join("")}
function renderInsights(){chart("#moodChart","mood",5);chart("#sleepChart","sleep",12);let counts={};data.logs.forEach(l=>{if(l.trigger&&l.trigger!=="مفيش محفز واضح")counts[l.trigger]=(counts[l.trigger]||0)+1});let entries=Object.entries(counts).sort((a,b)=>b[1]-a[1]);$("#triggerSummary").innerHTML=entries.length?entries.map(([k,v])=>`<div class="trigger-row"><span>${k}</span><div class="trigger-track"><i style="width:${v/entries[0][1]*100}%"></i></div><b>${v}</b></div>`).join(""):`<p class="muted">لسه مفيش بيانات كفاية. سجّل يومك عشان تظهر الأنماط.</p>`;$("#reportDays").textContent=data.logs.length;$("#reportSessions").textContent=data.sessions.length}
function renderChallenges(){let n=Math.min(7,new Set(data.logs.map(x=>x.date)).size);$("#challengeProgress").style.width=n/7*100+"%";$("#challengeLabel").textContent=n+" من 7 أيام مكتملة";let a=$$("#achievements .achievement");let flags=[data.logs.length>0,data.sessions.length>0,data.logs.length>=3,data.logs.filter(x=>x.sleep>0).length>=3];a.forEach((el,i)=>el.classList.toggle("unlocked",flags[i]))}
function renderAll(){let n=daysSince(data.startDate);$("#streakDays").textContent=n;$("#startDate").textContent=fmtDate(data.startDate);$("#trackedDays").textContent=data.logs.length;$("#urgeSessions").textContent=data.sessions.length;$("#reportDays").textContent=data.logs.length;$("#reportSessions").textContent=data.sessions.length;let recent=data.logs.slice(-7);$("#moodAverage").textContent=recent.length?(recent.reduce((a,x)=>a+x.mood,0)/recent.length).toFixed(1)+"/5":"—";$("#sleepAverage").textContent=recent.length?(recent.reduce((a,x)=>a+x.sleep,0)/recent.length).toFixed(1):"—";$("#reminderToggle").classList.toggle("on",data.reminder);renderChallenges()}
let chatHistory=[];
let chatBusy=false;
function addChat(text,who){let d=document.createElement("div");d.className="bubble "+who;d.textContent=text;$("#chatMessages").appendChild(d);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;return d}
async function sendChat(msg){
  msg=msg.trim(); if(!msg||chatBusy)return;
  addChat(msg,"user"); chatHistory.push({role:"user",text:msg});
  $("#chatInput").value=""; chatBusy=true;
  const sendButton=$("#chatForm button"); sendButton.disabled=true;
  const pending=addChat("ثواني، بفكر معاك…","bot");
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:chatHistory.slice(-16)})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error||"حصلت مشكلة في الاتصال بالمساعد.");
    pending.textContent=result.reply;
    chatHistory.push({role:"model",text:result.reply});
  }catch(err){
    pending.textContent=err.message.includes("GEMINI_API_KEY")?"المساعد الذكي لسه محتاج إعداد مفتاح الاتصال من إعدادات Vercel. باقي التطبيق شغال عادي.":"مش قادر أوصل للمساعد دلوقتي. اتأكد من الإنترنت وجرب تاني بعد شوية.";
  }finally{chatBusy=false;sendButton.disabled=false;$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight}
}
$("#chatForm").onsubmit=e=>{e.preventDefault();sendChat($("#chatInput").value)};$$("[data-prompt]").forEach(b=>b.onclick=()=>sendChat(b.dataset.prompt));
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="reset-my-data.json";a.click();URL.revokeObjectURL(a.href)}
$("#exportBtn").onclick=$("#settingsExportBtn").onclick=exportData;
$("#reminderToggle").onclick=()=>{data.reminder=!data.reminder;save();openModal(`<h2>التذكير اليومي</h2><p>${data.reminder?"تم تفعيل تفضيل التذكير داخل التطبيق.":"تم إيقاف تفضيل التذكير."} إشعارات الويب تحتاج إذنًا من المتصفح، وقد لا تعمل في كل ظروف iPhone.</p><button class="primary-btn full" id="okModal">حسنًا</button>`);$("#okModal").onclick=()=>$("#modal").close()};
$("#protectionBtn").onclick=()=>openModal(`<h2>تقليل الوصول للمحتوى المثير على iPhone</h2><ol><li>افتح إعدادات iPhone.</li><li>ادخل إلى «مدة استخدام الجهاز» (Screen Time).</li><li>اختر «قيود المحتوى والخصوصية» وفعّلها.</li><li>من «قيود المحتوى» ثم «محتوى الويب»، اختر «تقييد مواقع البالغين».</li><li>يمكنك إضافة مواقع محددة إلى قائمة عدم السماح.</li></ol><p>الخطوات قد تختلف قليلًا حسب إصدار iOS. هذه القيود ليست ضمانًا كاملًا ولا تمنع المحتوى داخل كل التطبيقات.</p><button class="primary-btn full" id="okModal">فهمت</button>`);
$("#deleteDataBtn").onclick=()=>{openModal(`<h2>تأكيد حذف البيانات</h2><p>هل أنت متأكد؟ لا يمكن التراجع عن حذف التسجيلات المحلية.</p><button class="danger-btn full" id="confirmDelete">حذف نهائي</button>`);$("#modalBody").querySelector("#confirmDelete").addEventListener("click",()=>{localStorage.removeItem(KEY);data={...defaults};save();$("#modal").close()})};
$("#privacyBtn").onclick=()=>showView("settings");
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
renderAll();