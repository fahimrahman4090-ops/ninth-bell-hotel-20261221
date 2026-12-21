import {ROOMS,PUZZLES,RELICS,UPGRADES,ITEMS,DIFFS} from "./data.js";
import {drawScene,drawTitle,hotspotPos,relicPos} from "./scene.js";
import {sfx,setMuted,isMuted} from "./audio.js";
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
const SHOT=params.get("shot");const SEED=+params.get("seed")||7;
let S=null,timerInt=null,animT=0;
const roomRelics=r=>RELICS.map((_,i)=>i).filter(i=>i%9===r||(r<6&&i===18+r));
function fresh(diff="Classic",endless=false,level=1){
 return {screen:"title",diff,endless,level,room:0,unlocked:1,solved:new Set(),relics:new Set(),
  upgrades:new Set(),items:[],tokens:endless?6:4,score:0,hints:DIFFS[diff].hints,
  time:DIFFS[diff].time-(endless?Math.min(600,(level-1)*60):0),journal:[],selectedItem:null,
  forgiven:new Set(),started:false,over:false,msg:"",panel:null,puzzle:null};
}
function save(){try{localStorage.setItem("ninth-bell",JSON.stringify({...S,solved:[...S.solved],relics:[...S.relics],upgrades:[...S.upgrades],forgiven:[...S.forgiven]}));}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem("ninth-bell"));if(!d)return null;
 d.solved=new Set(d.solved);d.relics=new Set(d.relics);d.upgrades=new Set(d.upgrades);d.forgiven=new Set(d.forgiven);d.puzzle=null;return d;}catch(e){return null;}}
function journal(txt){if(!S.journal.includes(txt))S.journal.unshift(txt);}
function clueFor(p){
 const R=ROOMS[p.room];
 if(p.type==="code")return `Journal: scratched under the ${R.name} rug — “${p.answer}”.`;
 if(p.type==="sequence")return `Journal: the room breathes in this order — ${p.answer.map(n=>n+1).join(" → ")}.`;
 if(p.type==="dial")return `Journal: three numbers in the dust — ${p.answer.join(" · ")}.`;
 if(p.type==="wiring")return `Journal: ${R.warden} named the colours: ${p.answer.map(n=>["red","gold","teal","violet"][n]).join(", ")}.`;
 if(p.type==="weigh")return `Journal: the counterweight is stamped ${p.answer} kg exactly.`;
 if(p.type==="cipher")return `Journal: shift each letter back ${p.room+1} places. The plain word is a thing you need.`;
 if(p.type==="pattern")return `Journal: the wallpaper repeats — ${p.answer.map(n=>["◆","●","▲","■"][n]).join(" ")}.`;
 if(p.type==="mirror")return `Journal: the crystal catches light at ${p.answer}°.`;
 return `Journal: this lock wants the ${p.answer}. Find it by solving a puzzle in this room, then select it in your inventory.`;
}
function remixForEndless(level){
 // Procedural remix: every endless level re-rolls codes, orders and angles.
 let s=SEED*1000+level*977;
 const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
 const pick=n=>Math.floor(rnd()*n);
 for(const p of PUZZLES){
  if(p.type==="code")p.answer=String(1000+pick(9000));
  else if(p.type==="sequence")p.answer=[0,1,2,3].map(()=>pick(6));
  else if(p.type==="dial")p.answer=[pick(10),pick(10),pick(10)];
  else if(p.type==="wiring")p.answer=[0,1,2,3].map(()=>pick(4));
  else if(p.type==="weigh")p.answer=3+pick(9);
  else if(p.type==="pattern")p.answer=[0,1,2,3,4].map(()=>pick(4));
  else if(p.type==="mirror")p.answer=15+pick(8)*15;
 }
}
function startGame(diff,endless=false,level=1){
 if(endless)remixForEndless(level);
 S=fresh(diff,endless,level);S.screen="room";S.started=true;
 if(endless)S.msg=`♾️ Endless level ${level}: the hotel has rearranged every lock. Less time, same nine bells.`;
 journal(clueFor(PUZZLES[0]));journal(ROOMS[0].line);
 if(!endless)S.msg=`${ROOMS[0].warden}: ${ROOMS[0].line}`;
 sfx.bell();render();tickTimer();
}
function tickTimer(){clearInterval(timerInt);timerInt=setInterval(()=>{
 if(!S||!S.started||S.over||SHOT)return;S.time--;
 if(S.time<=0){S.time=0;S.over=true;S.screen="ending";S.msg="The ninth bell rang without you. The hotel keeps your room — and you.";sfx.bad();}
 renderHUD();if(S.over)render();
},1000);}
function fmt(s){return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;}
function coreDone(r){return PUZZLES.filter(p=>p.room===r&&p.core).every(p=>S.solved.has(p.id));}
function roomDone(r){return PUZZLES.filter(p=>p.room===r).every(p=>S.solved.has(p.id));}
function solvePuzzle(p){
 if(S.solved.has(p.id))return;
 S.solved.add(p.id);const bonus=S.upgrades.has(15)&&p.room===5?2:0;
 S.tokens+=p.tokens+bonus;S.score+=100+p.tokens*10;
 if(!S.items.includes(ITEMS[p.room])){S.items.push(ITEMS[p.room]);journal(`Picked up: ${ITEMS[p.room]}.`);}
 const next=PUZZLES.find(q=>q.room===p.room&&!S.solved.has(q.id));
 if(next)journal(clueFor(next));
 sfx.good();
 if(coreDone(p.room)&&S.unlocked===p.room+1&&p.room<8){
   S.unlocked=p.room+2;S.score+=250;sfx.bell();
   journal(`Unlocked: ${ROOMS[p.room+1].name}.`);
   S.msg=`🔔 ${ROOMS[p.room].warden} bows. The way to ${ROOMS[p.room+1].name} is open! (+250)`;
 } else if(p.room===8&&coreDone(8)){finishEscape();return;}
 else S.msg=`Solved “${p.title}”! +${p.tokens+bonus} clue tokens.`;
 S.puzzle=null;save();render();
}
function finishEscape(){
 S.over=true;S.screen="ending";S.score+=500+Math.floor(S.time/10)+S.relics.size*25;
 sfx.bell();setTimeout(()=>sfx.bell(),400);save();
}
function wrong(p){
 const d=DIFFS[S.diff];
 if(S.upgrades.has(5)&&!S.forgiven.has(p.room)){S.forgiven.add(p.room);S.msg="Second Wind: that mistake is forgiven.";sfx.click();render();return;}
 S.score=Math.max(0,S.score-d.penalty);S.time=Math.max(0,S.time-(S.diff==="Nightmare"?60:20));
 S.msg=`Wrong. The hotel notices. −${d.penalty} score, time slips away.`;sfx.bad();renderHUD();flashMsg();
}
function flashMsg(){$("#msg").textContent=S.msg;}
function useHint(p){
 if(S.hints<=0){S.msg="No hints left. The journal still holds every clue.";flashMsg();return;}
 if(!S.upgrades.has(1)&&S.tokens<1){S.msg="A hint costs 1 clue token.";flashMsg();return;}
 if(!S.upgrades.has(1))S.tokens--;S.hints--;
 if(!S.upgrades.has(7))S.score=Math.max(0,S.score-10);
 journal(clueFor(p));S.msg="💡 "+clueFor(p)+(S.upgrades.has(3)?" The warden nods approvingly.":"");
 sfx.click();render();
}
/* ---------- rendering ---------- */
function renderHUD(){
 if(!S)return;
 if(S.screen==="title"){$("#hud").innerHTML=`
  <span class="pill">🏨 <b>9</b> rooms</span><span class="pill">🧩 <b>27</b> puzzles</span>
  <span class="pill">✉️ <b>24</b> relics</span><span class="pill">⬆️ <b>18</b> upgrades</span>
  <span class="pill">♾️ endless mode</span>`;return;}
 $("#hud").innerHTML=`
  <span class="pill">🏨 Room <b>${S.room+1}/9</b> ${ROOMS[S.room].name}</span>
  <span class="pill">🧩 Puzzles <b>${S.solved.size}/27</b></span>
  <span class="pill">✉️ Relics <b>${S.relics.size}/24</b></span>
  <span class="pill">⬆️ Upgrades <b>${S.upgrades.size}/18</b></span>
  <span class="pill">🪙 Tokens <b>${S.tokens}</b></span>
  <span class="pill">⭐ <b>${S.score}</b></span>
  <span class="pill ${S.time<300?"warn":""}">⏱ <b>${fmt(S.time)}</b></span>
  <span class="pill">${S.endless?`♾️ Endless Lv ${S.level}`:S.diff}</span>`;
}
function inventoryHTML(){
 const slots=6+(S.upgrades.has(2)?4:0);
 let h=`<div class="inv"><span class="invlabel">🎒 Inventory ${S.items.length}/${slots}</span>`;
 for(let i=0;i<slots;i++){const it=S.items[i];
  h+=it?`<button class="item ${S.selectedItem===it?"sel":""}" data-item="${it}" title="${it}">${it}</button>`:`<span class="item empty">·</span>`;}
 return h+"</div>";
}
function render(){
 renderHUD();
 const app=$("#app");
 if(S.screen==="title"){app.innerHTML=titleHTML();bindTitle();return;}
 if(S.screen==="ending"){app.innerHTML=endingHTML();bindEnding();return;}
 app.innerHTML=roomHTML();bindRoom();
}
function countsHTML(){return `<div class="counts">
 <span><b>9</b> rooms</span><span><b>27</b> puzzles</span><span><b>24</b> relics</span>
 <span><b>18</b> upgrades</span><span><b>3</b> difficulties</span><span><b>♾️</b> endless</span></div>`;}
function titleHTML(){
 const has=!!load();
 return `<section class="titlewrap">
  <canvas id="cv" width="1280" height="440"></canvas>
  <div class="titlecard">
   <div class="kicker">A GRAND-HOTEL ESCAPE · EST. 1911 · CHECKOUT NEVER</div>
   <h1>The Ninth Bell Hotel</h1>
   <p class="tag">Nine rooms. Nine wardens. Twenty-seven locks between you and the morning.
   Solve each room's core puzzles to open the next door, gather 24 postmark relics,
   spend clue tokens on 18 upgrades — and ring the Ninth Bell before your time runs out.</p>
   ${countsHTML()}
   <div class="diffrow">${Object.entries(DIFFS).map(([k,v])=>
     `<button class="btn diff" data-diff="${k}">${v.label}</button>`).join("")}
     <button class="btn gold" id="endlessBtn">♾️ Endless Mode</button>
     ${has?`<button class="btn" id="continueBtn">▶ Continue saved escape</button>`:""}
   </div>
   <p class="how">🖱 Click glowing hotspots &amp; relic glints in the scene · 🎒 select an item, then use it on a lock ·
   📓 every clue is written in your journal · ⌨ 1–3 open puzzles, M map, J journal, U upgrades, H hint</p>
  </div></section>`;
}
function bindTitle(){
 document.querySelectorAll("[data-diff]").forEach(b=>b.onclick=()=>startGame(b.dataset.diff));
 $("#endlessBtn").onclick=()=>startGame("Classic",true,1);
 const c=$("#continueBtn");if(c)c.onclick=()=>{S=load();S.screen="room";S.started=true;render();tickTimer();};
}
function roomHTML(){
 const R=ROOMS[S.room],ps=PUZZLES.filter(p=>p.room===S.room);
 return `<section class="roomwrap">
  <div class="scenebox">
   <canvas id="cv" width="960" height="600"></canvas>
   <div class="roomhead"><div><h2>${S.room+1}. ${R.name}</h2><div class="sub">${R.sub} — ${R.lore}</div></div>
    <div class="warden">🛎 <b>${R.warden}</b><span>${R.line}</span></div></div>
  </div>
  <aside class="side">
   <div id="msg" class="msg">${S.msg||""}</div>
   <h3>🧩 Puzzles in this room ${roomDone(S.room)?"— complete ✓":""}</h3>
   ${ps.map(p=>`<button class="puz ${S.solved.has(p.id)?"done":""}" data-puz="${p.id}">
     <span>${S.solved.has(p.id)?"✓":"🔒"} ${p.title}</span>
     <small>${p.type} · ${p.core?"core":"bonus"} · +${p.tokens}🪙</small></button>`).join("")}
   ${inventoryHTML()}
   <div class="navrow">
    <button class="btn" id="prevBtn" ${S.room===0?"disabled":""}>← Prev room</button>
    <button class="btn gold" id="nextBtn" ${S.room+1<S.unlocked&&S.room<8?"":"disabled"}>${S.room<8?"Next room →":"Final room"}</button>
   </div>
   <div class="navrow">
    <button class="btn" data-panel="journal">📓 Journal (J)</button>
    <button class="btn" data-panel="map">🗺 Map (M)</button>
    <button class="btn" data-panel="upgrades">⬆️ Upgrades (U)</button>
    <button class="btn" id="muteBtn">${isMuted()?"🔇 Sound off":"🔊 Sound on"}</button>
   </div>
   ${S.panel?panelHTML():""}
  </aside>
  ${S.puzzle!==null?puzzleHTML(PUZZLES[S.puzzle]):""}
 </section>`;
}
function panelHTML(){
 if(S.panel==="journal")return `<div class="panel"><h3>📓 Journal — every clue, kept</h3>
   ${S.journal.length?S.journal.map(j=>`<p>• ${j}</p>`).join(""):"<p>No entries yet. Solve a puzzle or ask for a hint.</p>"}</div>`;
 if(S.panel==="map")return `<div class="panel"><h3>🗺 Hotel map — ${S.unlocked}/9 rooms open</h3><div class="mapgrid">
   ${ROOMS.map((r,i)=>`<button class="maproom ${i<S.unlocked?"open":"locked"} ${i===S.room?"here":""}" data-room="${i}" ${i<S.unlocked?"":"disabled"}>
     <b>${i+1}. ${r.name}</b><small>${i<S.unlocked?`${PUZZLES.filter(p=>p.room===i&&S.solved.has(p.id)).length}/3 puzzles · ${roomRelics(i).filter(id=>S.relics.has(id)).length}/${roomRelics(i).length} relics`:"🔒 locked"}</small></button>`).join("")}
   </div></div>`;
 if(S.panel==="upgrades")return `<div class="panel"><h3>⬆️ Upgrades — you have 🪙 ${S.tokens} clue tokens (${S.upgrades.size}/18 owned)</h3>
   <div class="upgrid">${UPGRADES.map(u=>`<button class="up ${S.upgrades.has(u.id)?"owned":""}" data-up="${u.id}" ${S.upgrades.has(u.id)||S.tokens<u.cost?"disabled":""}>
     <b>${S.upgrades.has(u.id)?"✓ ":""}${u.name}</b><small>${u.desc}</small><small>${S.upgrades.has(u.id)?"owned":`🪙 ${u.cost}`}</small></button>`).join("")}</div></div>`;
 return "";
}
function puzzleHTML(p){
 const R=ROOMS[p.room];let body="";
 if(p.type==="code")body=`<p>Enter the 4-digit code.</p><input id="pzIn" maxlength="4" inputmode="numeric" aria-label="4-digit code">
   <div class="keypad">${[1,2,3,4,5,6,7,8,9,"C",0,"⌫"].map(k=>`<button data-key="${k}">${k}</button>`).join("")}</div>`;
 else if(p.type==="sequence")body=`<p>Press the six bells in the order the room breathes (4 presses).</p>
   <div class="seqrow">${[0,1,2,3,4,5].map(i=>`<button class="bellbtn" data-seq="${i}">🔔<small>${i+1}</small></button>`).join("")}</div>
   <p class="pzstate" id="pzState">Sequence: —</p>`;
 else if(p.type==="dial")body=`<p>Set the three dials.</p><div class="dialrow">
   ${[0,1,2].map(i=>`<div class="dial"><button data-dial="${i}:1">▲</button><b id="dial${i}">0</b><button data-dial="${i}:-1">▼</button></div>`).join("")}</div>`;
 else if(p.type==="wiring")body=`<p>Click the four wire colours in the order the warden named them.</p>
   <div class="seqrow">${["red","gold","teal","violet"].map((col,i)=>`<button class="wire ${col}" data-wire="${i}">${col}</button>`).join("")}</div>
   <p class="pzstate" id="pzState">Wired: —</p>`;
 else if(p.type==="weigh")body=`<p>Add weights to balance the counterweight exactly. Weights: 1, 2, 3, 5, 8 kg.</p>
   <div class="seqrow">${[1,2,3,5,8].map(w=>`<button class="bellbtn" data-weight="${w}">⚖<small>${w}kg</small></button>`).join("")}
   <button class="bellbtn" data-weight="0">↺<small>clear</small></button></div><p class="pzstate" id="pzState">On scale: 0 kg</p>`;
 else if(p.type==="cipher"){const shift=p.room+1;
   const enc=p.answer.split("").map(ch=>String.fromCharCode(65+(ch.charCodeAt(0)-65+shift)%26)).join("");
   body=`<p>The brass plate reads <b class="cipher">${enc}</b>. Shift each letter back ${shift} place${shift>1?"s":""}${S.upgrades.has(14)?" (Star Ink confirms the shift)":""} and type the word.</p>
   <input id="pzIn" maxlength="8" aria-label="Decoded word" style="text-transform:uppercase">`;}
 else if(p.type==="pattern")body=`<p>Repeat the wallpaper pattern (5 symbols).</p>
   <div class="seqrow">${["◆","●","▲","■"].map((s,i)=>`<button class="bellbtn" data-pat="${i}">${s}</button>`).join("")}</div>
   <p class="pzstate" id="pzState">Pattern: —</p>`;
 else if(p.type==="mirror")body=`<p>Drag the mirror angle until the beam hits the crystal${S.upgrades.has(9)?" (Lantern Oil widens the beam)":""}.</p>
   <input type="range" id="pzRange" min="0" max="180" step="5" value="0">
   <p class="pzstate" id="pzState">Mirror: 0° · beam misses…</p>`;
 else body=`<p>This lock wants a specific item. ${S.selectedItem?`You have selected <b>${S.selectedItem}</b>.`:"Select an item in your inventory first (close this, click the item, reopen), or pick below:"}</p>
   <div class="seqrow">${S.items.map(it=>`<button class="wire gold" data-useitem="${it}">${it}</button>`).join("")||"<span>No items yet — solve another puzzle in this room first.</span>"}</div>`;
 return `<div class="overlay"><div class="pzcard">
   <div class="kicker">${R.name.toUpperCase()} · ${p.core?"CORE PUZZLE":"BONUS PUZZLE"} · +${p.tokens}🪙</div>
   <h2>${p.title}</h2>
   <p class="wardenline">🛎 ${R.warden}: ${R.line}</p>
   ${body}
   <div class="navrow">
    ${["code","cipher","dial","mirror"].includes(p.type)?`<button class="btn gold" id="pzSubmit">Try it</button>`:""}
    <button class="btn" id="pzHint">💡 Hint (${S.hints} left${S.upgrades.has(1)?", free":", 1🪙"})</button>
    <button class="btn" id="pzClose">✕ Close</button>
   </div>
   <p class="clue">📓 ${clueFor(p)}</p>
 </div></div>`;
}
function bindRoom(){
 const cv=$("#cv");
 cv.onclick=e=>{
   const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width,y=(e.clientY-r.top)*cv.height/r.height;
   for(let i=0;i<3;i++){const [hx,hy]=hotspotPos(i,cv.width,cv.height);
     if(Math.hypot(x-hx,y-hy)<44){openPuzzle(S.room*3+i);return;}}
   roomRelics(S.room).forEach((rid,k)=>{const [rx,ry]=relicPos(k,cv.width,cv.height);
     if(!S.relics.has(rid)&&Math.hypot(x-rx,y-ry)<36){
       S.relics.add(rid);S.score+=50;S.tokens+=1;sfx.relic();
       journal(`Relic found: ${RELICS[rid]}.`);
       S.msg=`✉️ Relic ${S.relics.size}/24: “${RELICS[rid]}” (+50, +1🪙)`;save();render();}});
 };
 document.querySelectorAll("[data-puz]").forEach(b=>b.onclick=()=>openPuzzle(+b.dataset.puz));
 document.querySelectorAll("[data-item]").forEach(b=>b.onclick=()=>{
   S.selectedItem=S.selectedItem===b.dataset.item?null:b.dataset.item;sfx.click();
   S.msg=S.selectedItem?`Selected ${S.selectedItem}. Now open an item lock and use it.`:"Item put away.";render();});
 document.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>{
   S.panel=S.panel===b.dataset.panel?null:b.dataset.panel;sfx.click();render();});
 document.querySelectorAll("[data-room]").forEach(b=>b.onclick=()=>gotoRoom(+b.dataset.room));
 document.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>buyUpgrade(+b.dataset.up));
 const prev=$("#prevBtn"),next=$("#nextBtn");
 if(prev)prev.onclick=()=>gotoRoom(S.room-1);
 if(next)next.onclick=()=>gotoRoom(S.room+1);
 $("#muteBtn").onclick=()=>{setMuted(!isMuted());render();};
 if(S.puzzle!==null)bindPuzzle(PUZZLES[S.puzzle]);
}
function gotoRoom(r){
 if(r<0||r>8||r>=S.unlocked)return;
 S.room=r;S.puzzle=null;sfx.click();
 const first=PUZZLES.find(p=>p.room===r&&!S.solved.has(p.id));
 if(first)journal(clueFor(first));
 journal(ROOMS[r].line);
 S.msg=`${ROOMS[r].warden}: ${ROOMS[r].line}`;save();render();
}
function buyUpgrade(id){
 const u=UPGRADES[id];if(S.upgrades.has(id)||S.tokens<u.cost)return;
 S.tokens-=u.cost;S.upgrades.add(id);sfx.good();
 if(id===4)S.time+=300; if(id===1)S.hints=Math.max(S.hints,9);
 S.msg=`⬆️ Upgrade installed: ${u.name} — ${u.desc}.`;save();render();
}
function openPuzzle(id){
 if(S.solved.has(id)){S.msg="Already solved — the lock hangs open, politely.";flashMsg();return;}
 S.puzzle=id;journal(clueFor(PUZZLES[id]));sfx.click();render();
}
function bindPuzzle(p){
 $("#pzClose").onclick=()=>{S.puzzle=null;render();};
 $("#pzHint").onclick=()=>useHint(p);
 const sub=$("#pzSubmit");
 const check=val=>{JSON.stringify(val)===JSON.stringify(p.answer)?solvePuzzle(p):wrong(p);};
 if(p.type==="code"||p.type==="cipher"){
   document.querySelectorAll("[data-key]").forEach(b=>b.onclick=()=>{
     const inp=$("#pzIn");sfx.click();
     if(b.dataset.key==="C")inp.value="";else if(b.dataset.key==="⌫")inp.value=inp.value.slice(0,-1);
     else if(inp.value.length<4)inp.value+=b.dataset.key;});
   sub.onclick=()=>check($("#pzIn").value.trim().toUpperCase());
   $("#pzIn").onkeydown=e=>{if(e.key==="Enter")sub.onclick();};
 }
 if(p.type==="dial"){const vals=[0,0,0];
   document.querySelectorAll("[data-dial]").forEach(b=>b.onclick=()=>{
     const [i,d]=b.dataset.dial.split(":").map(Number);
     vals[i]=(vals[i]+d+10)%10;$("#dial"+i).textContent=vals[i];sfx.click();});
   sub.onclick=()=>check(vals);}
 if(p.type==="mirror"){const rng=$("#pzRange");
   rng.oninput=()=>{const v=+rng.value,tol=S.upgrades.has(9)?15:0;
     $("#pzState").textContent=`Mirror: ${v}° · ${Math.abs(v-p.answer)<=tol?"✨ the crystal glows!":"beam misses…"}`;};
   sub.onclick=()=>{const tol=S.upgrades.has(9)?15:0;
     Math.abs(+rng.value-p.answer)<=tol?solvePuzzle(p):wrong(p);};}
 const seqBind=(attr,label,fmtFn)=>{
   const got=[];document.querySelectorAll(`[data-${attr}]`).forEach(b=>b.onclick=()=>{
     got.push(+b.dataset[attr]);sfx.click();
     $("#pzState").textContent=`${label}: ${got.map(fmtFn).join(" → ")}`;
     if(got.length===p.answer.length)check(got);});};
 if(p.type==="sequence")seqBind("seq","Sequence",n=>n+1);
 if(p.type==="wiring")seqBind("wire","Wired",n=>["red","gold","teal","violet"][n]);
 if(p.type==="pattern")seqBind("pat","Pattern",n=>["◆","●","▲","■"][n]);
 if(p.type==="weigh"){let total=0;
   document.querySelectorAll("[data-weight]").forEach(b=>b.onclick=()=>{
     const w=+b.dataset.weight;total=w===0?0:total+w;sfx.click();
     $("#pzState").textContent=`On scale: ${total} kg${S.upgrades.has(13)?` (target ${p.answer} kg)`:""}`;
     if(total===p.answer)solvePuzzle(p);else if(total>p.answer){wrong(p);total=0;}});}
 if(p.type==="item"){
   document.querySelectorAll("[data-useitem]").forEach(b=>b.onclick=()=>{
     const it=b.dataset.useitem;
     if(it===p.answer)solvePuzzle(p);
     else if(S.upgrades.has(8)&&!S.forgiven.has(100+p.id)){S.forgiven.add(100+p.id);
       S.msg="Master Keyring: that near-miss is forgiven once.";flashMsg();}
     else wrong(p);});}
}
function endingHTML(){
 const won=S.solved.size>=17&&coreDone(8);
 return `<section class="titlewrap"><canvas id="cv" width="1280" height="460"></canvas>
  <div class="titlecard">
   <div class="kicker">${won?"CHECKOUT COMPLETE":"THE HOTEL KEEPS YOU"}</div>
   <h1>${won?"🔔 You rang the Ninth Bell":"🌧 Still checked in…"}</h1>
   <p class="tag">${won?"Dawn, real rain, and a street that exists. In your pocket: a postmark from a hotel that was never built. The concierge moth waves from a window that is already gone."
     :S.msg||"The corridors rearrange themselves, politely, forever."}</p>
   ${countsHTML()}
   <div class="stats">
    <span>⭐ Score <b>${S.score}</b></span><span>🧩 Puzzles <b>${S.solved.size}/27</b></span>
    <span>✉️ Relics <b>${S.relics.size}/24</b></span><span>⬆️ Upgrades <b>${S.upgrades.size}/18</b></span>
    <span>⏱ Time left <b>${fmt(S.time)}</b></span><span>${S.endless?`♾️ Endless level ${S.level}`:S.diff}</span>
   </div>
   <div class="diffrow">
    ${won?`<button class="btn gold" id="againEndless">♾️ Endless — level ${(S.endless?S.level:0)+1}</button>`:""}
    <button class="btn" id="againBtn">↺ New escape</button>
    <button class="btn" id="titleBtn">🏨 Title screen</button>
   </div>
  </div></section>`;
}
function bindEnding(){
 const a=$("#againBtn");if(a)a.onclick=()=>{S=fresh();render();};
 const t=$("#titleBtn");if(t)t.onclick=()=>{S=fresh();render();};
 const e=$("#againEndless");if(e)e.onclick=()=>startGame(S.diff,true,(S.endless?S.level:0)+1);
}
/* ---------- keyboard ---------- */
document.addEventListener("keydown",e=>{
 if(!S||S.screen!=="room")return;
 if(e.key>="1"&&e.key<="3")openPuzzle(S.room*3+(+e.key-1));
 else if(e.key==="m"||e.key==="M"){S.panel=S.panel==="map"?null:"map";render();}
 else if(e.key==="j"||e.key==="J"){S.panel=S.panel==="journal"?null:"journal";render();}
 else if(e.key==="u"||e.key==="U"){S.panel=S.panel==="upgrades"?null:"upgrades";render();}
 else if(e.key==="h"||e.key==="H"){const p=PUZZLES.find(q=>q.room===S.room&&!S.solved.has(q.id));
   if(p){S.puzzle=p.id;useHint(p);}}
 else if(e.key==="Escape"){S.puzzle=null;S.panel=null;render();}
 else if(e.key==="ArrowRight")gotoRoom(S.room+1);
 else if(e.key==="ArrowLeft")gotoRoom(S.room-1);
});
/* ---------- animation loop ---------- */
function loop(ts){
 animT=ts;const cv=$("#cv");
 if(cv){
   if(S.screen==="title"||S.screen==="ending")drawTitle(cv,ts);
   else{const ps=PUZZLES.filter(p=>p.room===S.room);
     drawScene(cv,S.room,ts,ps.map(p=>S.solved.has(p.id)),S.relics,roomRelics(S.room));}
 }
 requestAnimationFrame(loop);
}
/* ---------- shot states (deterministic, for screenshots) ---------- */
function setupShot(kind){
 S=fresh("Classic",kind==="map",kind==="map"?3:1);
 S.started=true;S.time=1937;S.score=2840;S.tokens=14;S.hints=7;
 if(kind==="title"){S.screen="title";render();return;}
 S.screen="room";
 const upto=kind==="room"?11:kind==="puzzle"?24:17;
 for(let i=0;i<upto;i++)S.solved.add(i);
 for(let i=0;i<13;i++)S.relics.add(i);
 [0,1,2,3,4,6,9,12].forEach(i=>S.upgrades.add(i));
 S.items=kind==="puzzle"?[...ITEMS.slice(0,5),"Bell Rope"]:ITEMS.slice(0,6);
 S.selectedItem=kind==="puzzle"?"Bell Rope":"Glass Eel";
 S.unlocked=kind==="puzzle"?9:6;
 S.room=kind==="room"?3:kind==="puzzle"?8:4;
 S.journal=[clueFor(PUZZLES[S.room*3]),ROOMS[S.room].line,
   "Relic found: Drowned Bookmark.","Unlocked: Sunken Archive.",
   "Picked up: Glass Eel.",clueFor(PUZZLES[10])];
 S.msg=`${ROOMS[S.room].warden}: ${ROOMS[S.room].line}`;
 if(kind==="room")S.panel="journal";
 if(kind==="map")S.panel="upgrades";
 if(kind==="puzzle")S.puzzle=26;
 render();
}
/* ---------- boot ---------- */
S=fresh();
if(SHOT&&["title","room","puzzle","map"].includes(SHOT))setupShot(SHOT);
else render();
requestAnimationFrame(loop);
