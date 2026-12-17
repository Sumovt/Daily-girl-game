const TASKS=[
{id:"schedule",title:"整理今天的工作日程",detail:"規劃今天最重要的三件事",reward:100,affection:5,icon:"▤"},
{id:"report",title:"完成一份工作報告",detail:"專注完成一項重要工作",reward:150,affection:8,icon:"✎"},
{id:"coffee",title:"和 Zoe 聊聊天",detail:"花一點時間交流今天的想法",reward:80,affection:5,icon:"♡"},
{id:"challenge",title:"完成今日工作挑戰",detail:"完成今天最後一項挑戰",reward:200,affection:10,icon:"✦"}
];
const STORIES=[
{level:0,title:"初次見面",tag:"CHAPTER 01 · FIRST HELLO",desc:"認識 Zoe，了解她的工作方式與小小個性。",icon:"☀",line:"很高興正式認識你！從今天開始，工作上的大小事就交給我吧。"},
{level:20,title:"建立默契",tag:"CHAPTER 02 · TEAMWORK",desc:"完成日常任務，解鎖你們之間更自然的對話。",icon:"☕",line:"我發現我們越來越有默契了。你的習慣，我好像慢慢都記住了。"},
{level:50,title:"下班後的小驚喜",tag:"CHAPTER 03 · AFTER HOURS",desc:"工作告一段落，Zoe 準備了一個特別的小驚喜。",icon:"✧",line:"今天辛苦了！如果你不趕時間，我想邀請你去喝杯咖啡。"},
{level:80,title:"專屬時光",tag:"CHAPTER 04 · OUR MOMENT",desc:"解鎖 Zoe 的專屬故事與特別互動。",icon:"♡",line:"有你一起完成每天的事情，已經成為我最期待的日常了。"}
];
const OUTFITS=[
{id:"knit",name:"奶油白針織",desc:"溫柔日常 · 預設造型",icon:"◇",cost:0},
{id:"office",name:"優雅辦公套裝",desc:"專業俐落 · 300 Credits",icon:"▣",cost:300},
{id:"casual",name:"午後休閒風",desc:"輕鬆自在 · 500 Credits",icon:"☼",cost:500},
{id:"evening",name:"晚間優雅造型",desc:"特別時刻 · 好感度 50",icon:"✧",cost:0,level:50}
];
const KEY="zoe-assistant-alpha1";
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const todayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const fresh=()=>({credits:500,bond:0,xp:0,totalDone:0,days:{},outfits:["knit"],outfit:"knit",seenStories:[],lastVisit:todayKey()});
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));return v&&typeof v==="object"?{...fresh(),...v,days:v.days||{}}:fresh()}catch{return fresh()}}
let state=load(),toastTimer;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{notify("無法儲存，請檢查瀏覽器儲存空間。")}}
function today(){return state.days[todayKey()]||{completed:[],bonus:false}}
function completed(){return today().completed||[]}
function setMood(mood,duration=1900){const stage=$(".visual-stage");if(!stage)return;stage.classList.remove("is-smiling","is-turning","is-celebrating","is-blinking");stage.classList.add("is-"+mood);if(mood==="celebrating"||mood==="smiling")setTimeout(()=>{if(stage.isConnected)stage.classList.add("is-blinking");setTimeout(()=>stage.classList.remove("is-blinking"),240)},mood==="celebrating"?520:360);const chip=$("#mood-chip");if(chip)chip.textContent=mood==="celebrating"?"✦ Zoe 為你開心！":mood==="turning"?"♡ Zoe 正在看著你":"✦ Zoe 對你露出微笑";clearTimeout(stage.moodTimer);stage.moodTimer=setTimeout(()=>stage.classList.remove("is-"+mood),duration)}
function startIdleBlink(){const stage=$(".visual-stage");if(!stage||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const blink=()=>{stage.classList.add("is-blinking");setTimeout(()=>stage.classList.remove("is-blinking"),240);setTimeout(blink,2800+Math.random()*3000)};setTimeout(blink,1800+Math.random()*1800)}
function notify(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
function addBond(n){state.bond=Math.min(100,state.bond+n);state.xp+=n*2}
function addCredits(n){state.credits+=n}
function renderStats(){
 $("#credits").textContent=state.credits;$("#bond").textContent=state.bond;$("#bond-stat").textContent=state.bond;$("#level").textContent=1+Math.floor(state.xp/100);$("#level-stat").textContent=1+Math.floor(state.xp/100);$("#total-done").textContent=state.totalDone;
 $("#bond-progress").style.width=state.bond+"%";
 const date=new Intl.DateTimeFormat("zh-Hant",{month:"long",day:"numeric",weekday:"short"}).format(new Date());$("#today-label").textContent=date;$("#date-stamp").textContent=date;
 const count=completed().length,pct=Math.round(count/TASKS.length*100);
 ["#task-summary","#task-summary-2"].forEach(s=>$(s).textContent=count+" / "+TASKS.length+" 項任務完成");
 ["#task-percent","#task-percent-2"].forEach(s=>$(s).textContent=pct+"%");
 ["#task-progress","#task-progress-2"].forEach(s=>$(s).style.width=pct+"%");
 $("#next-task").textContent=count===4?"今日任務全部完成！Zoe 為你感到驕傲。": "下一步："+TASKS.find(t=>!completed().includes(t.id)).title+"。";
}
function renderTasks(){
 const list=$("#task-list");list.replaceChildren();
 TASKS.forEach(task=>{const done=completed().includes(task.id),row=document.createElement("button");row.className="task-item"+(done?" done":"");row.type="button";row.innerHTML='<span class="task-check">✓</span><span class="task-info"><b></b><small></small></span><span class="task-reward"></span>';row.querySelector(".task-info b").textContent=task.title;row.querySelector(".task-info small").textContent=task.detail;row.querySelector(".task-reward").textContent=done?"已領取":"+"+task.reward+" ◈";row.addEventListener("click",()=>completeTask(task.id));list.append(row)});
 renderStats();
}
function completeTask(id){
 setMood("celebrating",2800);
 const task=TASKS.find(t=>t.id===id);if(!task||completed().includes(id))return;
 const record=today();record.completed.push(id);state.days[todayKey()]=record;addCredits(task.reward);addBond(task.affection);state.totalDone++;
 appendMessage("太棒了！「"+task.title+"」完成了。你真的很有效率，我替你開心！ ✨","girl");
 $("#hero-line").textContent="做得很好！我就知道你一定可以完成。";
 if(record.completed.length===TASKS.length&&!record.bonus){record.bonus=true;addCredits(200);addBond(10);notify("🎉 每日全勤！額外獲得 200 Credits 和 10 好感度！");appendMessage("今天的工作全部完成了！這是我準備的全勤小獎勵，請收下。♡","girl")}else notify("任務完成！ +"+task.reward+" Credits · 好感度 +"+task.affection);
 save();renderTasks();renderStories();renderOutfits();
}
function appendMessage(text,who){const box=document.createElement("div");box.className="message message-"+who;box.textContent=text;$("#chat-window").append(box);$("#chat-window").scrollTop=$("#chat-window").scrollHeight}
function answer(input){
 const q=input.toLowerCase();let response;
 if(/工作|日程|安排|報告|任務/.test(q))response="當然！我已經把工作分成幾個小步驟。先處理最重要的事情，再留一點時間給自己。需要我陪你一起規劃嗎？";
 else if(/鼓勵|累|辛苦|壓力/.test(q))response="你已經做得很好了。別忘了，效率不代表要一直逼自己。休息一下也很重要，我會在這裡陪你。♡";
 else if(/心情|如何|今天/.test(q))response="今天心情很好，因為又能和你一起開始新的一天。你呢？今天有沒有什麼期待的事情？";
 else if(/完成|成就|太棒/.test(q))response="真的很棒！每完成一件事，都離目標更近一步。我想替你記下這個小小的成就。✦";
 else if(/謝謝|感謝/.test(q))response="不用客氣呀，這就是我的工作。能幫上忙，我也很開心。";
 else if(/你好|嗨|早安|晚安/.test(q))response="嗨！很高興你來找我。今天想先處理工作，還是先聊聊天呢？";
 else response="我明白了。可以再多告訴我一點嗎？我想更了解你的想法，才能幫你安排得更好。";
 appendMessage(input,"user");setMood("smiling",2100);setTimeout(()=>appendMessage(response,"girl"),180);addBond(1);save();renderStats();
}
function renderStories(){const list=$("#story-list");list.replaceChildren();STORIES.forEach((s,i)=>{const unlocked=state.bond>=s.level,card=document.createElement("article");card.className="story-card"+(unlocked?"":" locked");card.innerHTML='<div class="story-art"></div><div class="story-copy"><small></small><b></b><p></p></div><span class="story-lock"></span>';card.querySelector(".story-art").textContent=unlocked?s.icon:"🔒";card.querySelector(".story-copy small").textContent=s.tag;card.querySelector(".story-copy b").textContent=s.title;card.querySelector(".story-copy p").textContent=s.desc;card.querySelector(".story-lock").textContent=unlocked?"閱讀 →":"好感度 "+s.level;if(unlocked)card.addEventListener("click",()=>{setMood("turning",1900);appendMessage(s.line,"girl");switchTab("chat");state.seenStories.push(i);save()});list.append(card)})}
function renderOutfits(){const list=$("#outfit-list");list.replaceChildren();OUTFITS.forEach(o=>{const owned=state.outfits.includes(o.id),unlocked=owned||(o.level!==undefined&&state.bond>=o.level),btn=document.createElement("button");btn.className="outfit-option"+(state.outfit===o.id?" selected":"");btn.type="button";btn.innerHTML='<span class="outfit-symbol"></span><b></b><small></small>';btn.querySelector(".outfit-symbol").textContent=o.icon;btn.querySelector("b").textContent=o.name;btn.querySelector("small").textContent=state.outfit===o.id?"目前穿著":owned?"已解鎖 · 點擊穿上":o.level!==undefined?"好感度 "+o.level+" 解鎖":"解鎖價格："+o.cost+" Credits";btn.addEventListener("click",()=>{if(!owned){if(o.level!==undefined&&state.bond<o.level){notify("好感度達到 "+o.level+" 才能解鎖這套造型。");return}if(o.cost>state.credits){notify("Credits 不足，先完成更多任務吧！");return}state.credits-=o.cost;state.outfits.push(o.id);notify("成功解鎖："+o.name)}state.outfit=o.id;$("#outfit-name").textContent=o.name;save();renderOutfits();renderStats()});list.append(btn)})}
function switchTab(tab){$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+tab));if(tab==="chat")$("#chat-input").focus({preventScroll:true})}
$$(".tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.go)));
$("#prompt-list").addEventListener("click",e=>{const b=e.target.closest("[data-prompt]");if(b)answer(b.dataset.prompt)});
$("#chat-form").addEventListener("submit",e=>{e.preventDefault();const input=$("#chat-input"),value=input.value.trim();if(!value)return;input.value="";answer(value)});
$("[data-action=greet]").addEventListener("click",()=>{setMood("smiling",2300);appendMessage("早安！我已經準備好今天的工作清單了。先喝杯咖啡，我們一起開始吧！","girl");addBond(2);save();renderStats();notify("Zoe 的心情變好了 ♡")});
$("#reset-game").addEventListener("click",()=>{if(!confirm("確定要重設所有遊戲進度嗎？此操作無法復原。"))return;state=fresh();save();renderTasks();renderStories();renderOutfits();renderStats();$("#chat-window").replaceChildren();appendMessage("嗨！我是 Zoe，你的私人 AI 助理。今天想先做些什麼呢？","girl");notify("遊戲進度已重設。")});
if(state.lastVisit!==todayKey()){state.lastVisit=todayKey();save();$("#hero-line").textContent="歡迎回來！新的一天開始了，今天也讓我幫你安排妥當吧。"}
updateGreeting();
startIdleBlink();
function updateGreeting(){const h=new Date().getHours();const greeting=h<11?"早安，老闆。":h<18?"午安，老闆。":"晚上好，老闆。";$("#greeting-title").textContent=greeting+" 今天也一起加油吧！";$("#greeting-text").textContent=h<11?"我已經整理好今天的工作清單。先喝杯咖啡，準備開始了嗎？":h<18?"忙碌了一段時間，記得休息一下。我會幫你留意接下來的安排。":"辛苦了一整天。讓我們整理一下今天的成果，再好好放鬆吧。"}
appendMessage("嗨！我是 Zoe，你的私人 AI 助理。今天想先做些什麼呢？","girl");
renderTasks();renderStories();renderOutfits();renderStats();