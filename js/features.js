/* =====================================================================
   FitSepet – js/features.js   (v5'te eklenen özellikler)
   1. Akıllı haftalık plan  – protein hedefi + bütçe → tarifler
   2. Pişirme modu          – adım adım, zamanlayıcılı
   3. Listeyi kopyala       – WhatsApp vb. için metin
   4. "Yeni" penceresi      – güncellemeden sonra bir kez gösterilir
   (Fırsat tarifleri, 7 günlük ilerleme ve diyet filtresi app.js içinde.)
   ===================================================================== */
/* ---------------------------------------------------------------------
   1. AKILLI HAFTALIK PLAN
   PL = plan ayarları (gün, öğün, bütçe). makePlan() algoritması:
     a) tarifleri "protein / €" oranına göre sırala
     b) öğün sayısı dolana kadar en iyilerden ekle (aynı tarif en fazla maxRep kez)
     c) bütçe aşılıyorsa en pahalı porsiyonu en ucuzla değiştir (en fazla 40 kez)
     d) tarifleri sırayla günlere dağıt
   openPlanner() = panelin ekranı ve butonları
   --------------------------------------------------------------------- */
let PL={days:5,meals:2,budget:40,plan:null,seed:0};
try{Object.assign(PL,store.get('planPrefs',{}));PL.plan=null}catch(e){}
function makePlan(shuffle){
  const pool=RECIPES.filter(dietOk);if(!pool.length)return null;
  const slots=PL.days*PL.meals,maxRep=Math.max(1,Math.ceil(slots/Math.min(5,pool.length)));
  const score=r=>macros(r).p/costPortion(r)*(shuffle?0.75+Math.random()*0.5:1)+(shuffle?Math.random()*2:0);
  const ranked=[...pool].sort((a,b)=>score(b)-score(a));
  const counts={};let filled=0;
  outer:for(let rep=0;rep<maxRep;rep++)for(const r of ranked){if(filled>=slots)break outer;counts[r.id]=(counts[r.id]||0)+1;filled++}
  const toArr=()=>Object.entries(counts).filter(([,n])=>n>0).map(([rid,portions])=>({rid,portions}));
  const byCost=[...pool].sort((a,b)=>costPortion(a)-costPortion(b));
  for(let it=0;it<40&&basketCost(toArr())>PL.budget;it++){
    const ids=Object.keys(counts).filter(k=>counts[k]>0).sort((a,b)=>costPortion(R(b))-costPortion(R(a)));
    const worst=ids[0],cheap=byCost.find(r=>r.id!==worst&&costPortion(r)<costPortion(R(worst)));
    if(!cheap)break;counts[worst]--;counts[cheap.id]=(counts[cheap.id]||0)+1;
  }
  const arr=toArr(),seq=[],left=Object.fromEntries(arr.map(x=>[x.rid,x.portions]));
  while(seq.length<arr.reduce((t,x)=>t+x.portions,0))arr.forEach(({rid})=>{if(left[rid]>0){seq.push(rid);left[rid]--}});
  const daysArr=Array.from({length:PL.days},()=>[]);seq.forEach((rid,i)=>daysArr[Math.min(Math.floor(i/PL.meals),PL.days-1)].push(rid));
  const protein=arr.reduce((s,x)=>s+macros(R(x.rid)).p*x.portions,0);
  return{arr,daysArr,protein,cost:basketCost(arr),target:Math.round(goal()*PL.days*PL.meals/3)};
}
function openPlanner(){
  const t=L(),P=PL.plan;
  const sel=(id,opts,v)=>`<select id="${id}">${opts.map(o=>`<option value="${o}" ${o==v?'selected':''}>${o}</option>`).join('')}</select>`;
  let res='';
  if(P){
    const pp=Math.min(P.protein/P.target,1),cp=Math.min(P.cost/PL.budget,1),over=P.cost-PL.budget;
    res=`<div class="card" style="margin-top:14px">
      <div class="row between"><b>${t.planProtein}</b><b>${P.protein} g</b></div><div class="muted" style="font-size:12px">${t.ofTarget(P.target)}</div>
      <div class="bar" style="margin:8px 0 14px"><i style="width:${pp*100}%;${P.protein>=P.target?'':'background:#e8a33a'}"></i></div>
      <div class="row between"><b>${t.planCost}</b><b>${eur(P.cost)}</b></div><div class="muted" style="font-size:12px;${over>0?'color:var(--warn)':''}">${over>0?t.overBudget(eur(over)):t.withinBudget(eur(PL.budget))}</div>
      <div class="bar" style="margin-top:8px"><i style="width:${cp*100}%;${over>0?'background:var(--warn)':''}"></i></div></div>
    <div class="card" style="margin-top:10px;padding:4px 14px">${P.daysArr.map((d,i)=>`<div class="planday"><b>${t.planDay(i+1)}</b>${d.map(rid=>{const r=R(rid);return`<button class="planitem" data-rid="${rid}">${rico(r,'ico sm')}<span class="pn">${esc(rName(r))}</span><span class="stat p">${macros(r).p} g</span></button>`}).join('')}</div>`).join('')}</div>
    <p class="muted" style="font-size:11.5px;margin:8px 2px">${t.planNote}</p>
    <div class="actions"><button class="btn ghost" id="plShuffle">${t.reshuffle}</button><button class="btn acc" id="plToList">${t.toList}</button></div>`;
  }
  openSheet(`<h2>${t.planTitle}</h2>
  <div class="row" style="gap:10px"><label class="field" style="flex:1"><span>${t.days}</span>${sel('plDays',[3,5,7],PL.days)}</label><label class="field" style="flex:1"><span>${t.mealsPerDay}</span>${sel('plMeals',[1,2,3],PL.meals)}</label></div>
  <label class="field"><span>${t.budget}: <b id="plBv" style="color:var(--ink)">${eur(PL.budget)}</b></span><input type="range" id="plBudget" min="15" max="120" step="5" value="${PL.budget}" style="padding:0"></label>
  <div class="muted" style="font-size:12.5px;margin:-4px 0 10px">${t.goalLine(S.profile.weight,num(S.profile.factor))} · ${goal()} g ${t.dailyGoal}</div>
  <button class="btn pri full" id="plGo">${t.generate}</button>${res}`);
  const read=()=>{PL.days=+$('#plDays').value;PL.meals=+$('#plMeals').value;PL.budget=+$('#plBudget').value;store.set('planPrefs',{days:PL.days,meals:PL.meals,budget:PL.budget})};
  $('#plBudget').addEventListener('input',e=>{$('#plBv').textContent=eur(+e.target.value)});
  $('#plGo').addEventListener('click',()=>{read();PL.plan=makePlan(false);openPlanner()});
  if(P){
    $('#plShuffle').addEventListener('click',()=>{read();PL.plan=makePlan(true);const st=$('#sheet').scrollTop;openPlanner();$('#sheet').scrollTop=st});
    $('#plToList').addEventListener('click',()=>{let n=0;P.arr.forEach(({rid,portions})=>{n+=portions;const ex=S.list.find(x=>x.rid===rid);ex?ex.portions+=portions:S.list.push({rid,portions})});save();updateBadge();closeSheet();toast(t.planAdded(n));go('list')});
  }
}
$('#planBtn').addEventListener('click',openPlanner);

/* ---------------------------------------------------------------------
   2. PİŞİRME MODU
   stepMinutes() adım metninde "12 dk / 12 min / 12 Min." arar → zamanlayıcı butonu
   openCook(tarif, adımNo) bir adımı gösterir; son adımda protein kaydedilir
   --------------------------------------------------------------------- */
let cookTimer=null,audioCtx=null;
function stepMinutes(txt){const m=txt.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(?:min|Min|dk)/);return m?+(m[2]||m[1]):0}
function openCook(rid,i,portions=1){
  clearInterval(cookTimer);cookTimer=null;
  const t=L(),r=R(rid),steps=r.steps[S.lang],n=steps.length,mins=stepMinutes(steps[i]);
  openSheet(`<div class="cook">
    <div class="row between"><span class="muted row" style="gap:6px">${rico(r,"ico sm")} ${esc(rName(r))}</span><span class="stat">${t.step(i+1,n)}</span></div>
    <div class="cookbar"><i style="width:${(i+1)/n*100}%"></i></div>
    <p class="cookstep">${esc(steps[i])}</p>
    ${mins?`<div class="timerbox"><div id="tmr" class="tmr">${String(mins).padStart(2,'0')}:00</div><button class="btn acc full" id="tmrGo">${t.startTimer(mins)}</button></div>`:''}
    <div class="actions" style="margin-top:18px"><button class="btn ghost" id="ckPrev" ${i===0?'disabled style="opacity:.4"':''}>${t.prev}</button>${i<n-1?`<button class="btn pri" id="ckNext">${t.next}</button>`:`<button class="btn acc" id="ckDone">${t.finish}</button>`}</div>
  </div>`);
  if(i>0)$('#ckPrev').addEventListener('click',()=>openCook(rid,i-1,portions));
  if(i<n-1)$('#ckNext').addEventListener('click',()=>openCook(rid,i+1,portions));
  else $('#ckDone').addEventListener('click',()=>{clearInterval(cookTimer);openCookedMeal(rid,portions)});
  if(mins)$('#tmrGo').addEventListener('click',e=>{
    try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();}catch(err){}
    let left=mins*60;e.target.disabled=true;e.target.style.opacity=.5;clearInterval(cookTimer);
    cookTimer=setInterval(()=>{left--;const el=$('#tmr');if(!el){clearInterval(cookTimer);return}
      el.textContent=`${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;
      if(left<=0){clearInterval(cookTimer);el.classList.add('done');toast(t.timerDone);beep()}},1000);
  });
}
function beep(){try{if(!audioCtx)return;[0,0.35,0.7].forEach(d=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=880;o.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(0.2,audioCtx.currentTime+d);o.start(audioCtx.currentTime+d);o.stop(audioCtx.currentTime+d+0.2)})}catch(e){}}
const _closeSheet=closeSheet;closeSheet=function(){clearInterval(cookTimer);_closeSheet()};

/* ---------------------------------------------------------------------
   3. LİSTEYİ KOPYALA
   Listeyi market market metne çevirip panoya kopyalar; olmazsa metni gösterir
   --------------------------------------------------------------------- */
function listText(){
  const t=L(),need=aggregate(),groups={},cats=Object.keys(need);let total=0;
  const chosen=S.mode==='single'&&cats.length?MARKETS.map(m=>({m,total:cats.reduce((sum,c)=>sum+costAt(m.id,c,need[c]).cost,0)})).sort((a,b)=>a.total-b.total)[0].m:null;
  cats.forEach(c=>{const best=chosen?costAt(chosen.id,c,need[c]):MARKETS.map(m=>costAt(m.id,c,need[c])).sort((a,b)=>a.cost-b.cost)[0];total+=best.cost;(groups[best.o.market]=groups[best.o.market]||[]).push(`• ${cName(c)} – ${best.packs}× ${packText(best.o)} (${eur(best.cost)})`)});
  return `🛒 FitSepet – ${t.shoppingList}\n${S.mode==='single'?t.modeSingle:t.modeCheap}\n\n`+MARKETS.filter(m=>groups[m.id]).map(m=>`${m.name}:\n${groups[m.id].join('\n')}`).join('\n\n')+`\n\n= ${eur(total)}\n${t.priceDataNote}`;
}
function copyListText(){
  const t=L(),txt=listText();
  const fallback=()=>openSheet(`<h2>${t.copyList}</h2><p class="muted" style="margin-bottom:8px">${t.copyFail}</p><textarea style="width:100%;height:280px;padding:12px;border-radius:12px;border:1px solid var(--line);font-size:13px">${esc(txt)}</textarea>`);
  try{navigator.clipboard.writeText(txt).then(()=>toast(t.copied),fallback)}catch(e){fallback()}
}

/* ---------------------------------------------------------------------
   4. "YENİ" PENCERESİ
   --------------------------------------------------------------------- */
function whatsNew(){const t=L();openSheet(`<h2>✨ ${t.whatsNew}</h2><div class="card" style="padding:4px 14px">${t.whatsNewItems.map(x=>`<div class="inlist" style="display:block;line-height:1.45">${x}</div>`).join('')}</div><button class="btn pri full" style="margin-top:14px" id="wnOk">${t.gotIt}</button>`);$('#wnOk').addEventListener('click',closeSheet)}
