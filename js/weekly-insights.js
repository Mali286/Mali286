/* v8.27 – "Son 7 günün" grafiğinin altına haftalık analiz.
   renderProgress (js/app.js) önce grafiği çizer, burada altına yorum eklenir.
   Ortalama yalnızca kayıt yapılan günlerden hesaplanır; değerler tahminidir. */
const WEEK_COPY={
 tr:{title:'Haftalık analiz',logged:n=>`Kayıtlı gün: ${n}/7`,avg:(a,p)=>`Kayıtlı günlerde ortalama ${a} g protein/gün · hedefe göre %${p}`,avg7:a=>`7 gün ort. ${a} g`,goal:g=>`Hedef ${g} g`,gap:g=>`Hedefe günde ortalama ${g} g eksik.`,ok:'Kayıt yaptığın günlerde ortalama olarak hedefini tuttun.',suggest:(n,p)=>`Öneri: günde bir porsiyon ${n} (≈ ${p} g protein) bu açığı kapatır.`,open:'Tarife bak',best:(d,p)=>`En iyi gün: ${d} · ${p} g`,up:d=>`Son 3 gün, önceki günlere göre günde +${d} g: yükselişte.`,down:d=>`Son 3 gün, önceki günlere göre günde −${d} g: düşüşte.`,flat:'Son 3 gün, önceki günlerle aynı seviyede.',missing:n=>`${n} günde kayıt yok; bu günler ortalamaya katılmadı.`,kcal:k=>`Kayıtlı günlerde ortalama ≈ ${k} kcal/gün.`,note:'Kaydettiğin öğünlere dayanır; değerler tahminidir.'},
 de:{title:'Wochenanalyse',logged:n=>`Erfasste Tage: ${n}/7`,avg:(a,p)=>`An erfassten Tagen Ø ${a} g Protein/Tag · ${p} % des Ziels`,avg7:a=>`Ø 7 Tage ${a} g`,goal:g=>`Ziel ${g} g`,gap:g=>`Im Schnitt fehlen dir ${g} g pro Tag bis zum Ziel.`,ok:'An erfassten Tagen hast du dein Ziel im Schnitt erreicht.',suggest:(n,p)=>`Tipp: Eine Portion ${n} (≈ ${p} g Protein) pro Tag schließt die Lücke.`,open:'Rezept ansehen',best:(d,p)=>`Bester Tag: ${d} · ${p} g`,up:d=>`Letzte 3 Tage: +${d} g/Tag gegenüber davor – steigend.`,down:d=>`Letzte 3 Tage: −${d} g/Tag gegenüber davor – fallend.`,flat:'Letzte 3 Tage auf ähnlichem Niveau wie davor.',missing:n=>`An ${n} Tagen nichts erfasst; sie zählen nicht zum Schnitt.`,kcal:k=>`Ø ≈ ${k} kcal/Tag an erfassten Tagen.`,note:'Basiert auf deinen erfassten Mahlzeiten; Schätzwerte.'},
 en:{title:'Weekly analysis',logged:n=>`Days logged: ${n}/7`,avg:(a,p)=>`On logged days, ${a} g protein/day on average · ${p}% of goal`,avg7:a=>`7-day avg ${a} g`,goal:g=>`Goal ${g} g`,gap:g=>`You are ${g} g a day short of your goal on average.`,ok:'On the days you logged, you met your goal on average.',suggest:(n,p)=>`Tip: one serving of ${n} (≈ ${p} g protein) a day closes the gap.`,open:'View recipe',best:(d,p)=>`Best day: ${d} · ${p} g`,up:d=>`Last 3 days: +${d} g/day versus before – going up.`,down:d=>`Last 3 days: −${d} g/day versus before – going down.`,flat:'Last 3 days: about the same as before.',missing:n=>`${n} days without a log; they are left out of the average.`,kcal:k=>`About ${k} kcal/day on logged days.`,note:'Based on the meals you logged; values are estimates.'},
 fr:{title:'Analyse de la semaine',logged:n=>`Jours saisis : ${n}/7`,avg:(a,p)=>`Les jours saisis, ${a} g de protéines/jour en moyenne · ${p} % de l’objectif`,avg7:a=>`Moy. 7 j ${a} g`,goal:g=>`Objectif ${g} g`,gap:g=>`Il te manque en moyenne ${g} g par jour pour l’objectif.`,ok:'Les jours saisis, tu as atteint ton objectif en moyenne.',suggest:(n,p)=>`Astuce : une portion de ${n} (≈ ${p} g de protéines) par jour comble l’écart.`,open:'Voir la recette',best:(d,p)=>`Meilleur jour : ${d} · ${p} g`,up:d=>`3 derniers jours : +${d} g/jour par rapport à avant – en hausse.`,down:d=>`3 derniers jours : −${d} g/jour par rapport à avant – en baisse.`,flat:'3 derniers jours : niveau similaire à avant.',missing:n=>`${n} jours sans saisie ; ils ne comptent pas dans la moyenne.`,kcal:k=>`Environ ${k} kcal/jour les jours saisis.`,note:'Basé sur tes repas saisis ; valeurs estimées.'}
};
const weekCopy=()=>WEEK_COPY[S.lang]||WEEK_COPY.tr;
const logKcal=l=>l.nutrition?(l.nutrition.kcal||0):macros(R(l.rid)).kcal*(l.portions||1);
function weeklyInsights(){
 const t=weekCopy(),g=goal(),days=[];
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dayKey(d),logs=S.log.filter(l=>l.date===k);
  days.push({d,p:logs.reduce((s,l)=>s+logProtein(l),0),kcal:logs.reduce((s,l)=>s+logKcal(l),0),n:logs.length})}
 const logged=days.filter(x=>x.n);if(!logged.length||!g)return '';
 const mean=a=>a.reduce((s,x)=>s+x.p,0)/a.length;
 const avg=Math.round(mean(logged)),pct=Math.round(avg/g*100),gap=g-avg,rows=[];
 rows.push(['',t.logged(logged.length)]);
 rows.push([pct>=100?'good':pct>=80?'':'warn',t.avg(avg,pct)]);
 if(gap>0){
  rows.push(['warn',t.gap(gap)]);
  if(gap>=10){const pick=RECIPES.filter(dietOk).map(r=>({r,p:macros(r).p,c:costPortion(r)})).filter(x=>x.p>0).sort((a,b)=>Math.abs(a.p-gap)-Math.abs(b.p-gap)||a.c-b.c)[0];
   if(pick)rows.push(['tip',`${t.suggest(esc(rName(pick.r)),pick.p)} <button type="button" class="wk-link" data-rid="${pick.r.id}">${t.open} ›</button>`])}
 }else rows.push(['good',t.ok]);
 if(logged.length>1){const best=logged.reduce((a,b)=>b.p>a.p?b:a);rows.push(['',t.best(best.d.toLocaleDateString(LOCALE[S.lang],{weekday:'long'}),best.p)])}
 const recent=days.slice(4).filter(x=>x.n),before=days.slice(0,4).filter(x=>x.n);
 if(recent.length&&before.length){const diff=Math.round(mean(recent)-mean(before)),thr=Math.max(5,Math.round(g*.07));rows.push([diff>=thr?'good':diff<=-thr?'warn':'',diff>=thr?t.up(diff):diff<=-thr?t.down(-diff):t.flat])}
 if(logged.length<7)rows.push(['',t.missing(7-logged.length)]);
 const kc=Math.round(logged.reduce((s,x)=>s+x.kcal,0)/logged.length);if(kc>0)rows.push(['',t.kcal(kc)]);
 return `<div class="wk-ana"><h4>${t.title}</h4><ul>${rows.map(([c,h])=>`<li class="${c}">${h}</li>`).join('')}</ul><p class="wk-note">${t.note}</p></div>`;
}
const baseRenderProgress=renderProgress;
renderProgress=function(){
 baseRenderProgress();const el=$('#progress');if(!el)return;const t=weekCopy(),g=goal();
 /* The goal label inside the chart can sit on top of a bar's value: show it as a badge instead. */
 const svg=el.querySelector('svg'),last=svg&&svg.lastElementChild;if(last&&last.tagName.toLowerCase()==='text'&&last.textContent.trim()===`${g} g`)last.remove();
 const line=svg&&svg.querySelector('line');if(line)svg.insertBefore(line,svg.firstChild); /* draw the goal line behind the bars and their values */
 const stats=el.querySelectorAll('.stat');
 /* That badge averages all 7 days (empty days count as 0); label it so it is not confused with the logged-day average below. */
 if(stats[1]){const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(S.log.filter(l=>l.date===dayKey(d)).reduce((s,l)=>s+logProtein(l),0))}stats[1].textContent=t.avg7(Math.round(days.reduce((a,b)=>a+b,0)/7))}
 if(stats[0])stats[0].parentElement.insertAdjacentHTML('beforeend',`<span class="stat wk-goal">${t.goal(g)}</span>`);
 el.insertAdjacentHTML('beforeend',weeklyInsights());
};
