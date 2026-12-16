/* Three explainable choices using the same pantry and reference prices as the basket. */
const TODAY_PICK_COPY={
 tr:{title:'Bugün ne yesem?',intro:'Hedefin, zamanın ve evdekilere göre üç seçenek.',budget:'Öğün malzeme bütçesi · €/porsiyon',minutes:'En fazla hazırlama süresi',any:'Sınır yok',preferences:'Tercihlerim',save:'Önerileri güncelle',reset:'Gizlediklerimi geri getir',left:'Bugünkü protein hedefine kalan',pantry:'malzemen evde var',quick:'dakikada hazır',fits:'Bütçene uygun',protein:'Protein hedefine katkı',noStock:'Evdeki stokları girersen önerileri ona göre sıralarız.',cost:'Tahmini kullanılan malzeme tutarı',costNote:'Paketlerin kasada ödenecek toplamı alışveriş planında ayrı hesaplanır.',open:'Tarifi aç',hide:'Bana tekrar önerme',empty:'Bu diyet, süre ve bütçeye uyan tarif bulunamadı. Tercihlerini değiştirebilirsin.',local:'Tercihlerin bu cihazda saklanır.',invalid:'Bütçe ve süreyi kontrol et.',saved:'Öneri tercihlerin kaydedildi.',failed:'Tercihler kaydedilemedi; eski ayarlar korundu.',ready:'Hazır yemeklerim',traditional:'Ölçülü geleneksel tarifler',quickAdd:'Öğün ekle',tools:'Mutfağımdaki araçlar'},
 de:{title:'Was esse ich heute?',intro:'Drei Ideen für dein Ziel, deine Zeit und deinen Vorrat.',budget:'Zutatenbudget · €/Portion',minutes:'Maximale Zubereitungszeit',any:'Kein Limit',preferences:'Meine Wünsche',save:'Ideen aktualisieren',reset:'Ausgeblendete wieder zeigen',left:'Heute noch bis zu deinem Proteinziel',pantry:'Zutaten vorrätig',quick:'Minuten fertig',fits:'In deinem Budget',protein:'Für dein Proteinziel',noStock:'Trage deinen Vorrat ein, um passende Ideen zuerst zu sehen.',cost:'Geschätzte Kosten der verwendeten Zutaten',costNote:'Den Kassenpreis ganzer Packungen berechnet der Einkaufsplan separat.',open:'Rezept öffnen',hide:'Nicht mehr vorschlagen',empty:'Kein Rezept passt zu Ernährung, Zeit und Budget. Du kannst deine Wünsche ändern.',local:'Wünsche bleiben auf diesem Gerät.',invalid:'Budget und Zeit prüfen.',saved:'Deine Wünsche wurden gespeichert.',failed:'Speichern fehlgeschlagen; bisherige Wünsche bleiben erhalten.',ready:'Fertige Mahlzeiten',traditional:'Traditionell & abgewogen',quickAdd:'Mahlzeit eintragen',tools:'Meine Küchenhelfer'},
 en:{title:'What should I eat today?',intro:'Three ideas for your goal, time and pantry.',budget:'Ingredient budget · €/portion',minutes:'Maximum preparation time',any:'No limit',preferences:'My preferences',save:'Update suggestions',reset:'Restore hidden recipes',left:'Protein remaining towards today’s goal',pantry:'ingredients at home',quick:'minutes to prepare',fits:'Within your budget',protein:'Towards your protein goal',noStock:'Add pantry quantities to prioritise meals using what you have.',cost:'Estimated cost of ingredients used',costNote:'The shopping planner calculates the checkout cost of whole packs separately.',open:'Open recipe',hide:'Do not suggest again',empty:'No recipes match your diet, time and budget. Try changing your preferences.',local:'Preferences stay on this device.',invalid:'Check budget and time.',saved:'Preferences saved.',failed:'Could not save; previous preferences are unchanged.',ready:'Ready meals',traditional:'Traditional & weighed',quickAdd:'Add meal',tools:'My kitchen tools'},
 fr:{title:'Que manger aujourd’hui ?',intro:'Trois idées pour ton objectif, ton temps et tes réserves.',budget:'Budget ingrédients · €/portion',minutes:'Temps de préparation maximal',any:'Sans limite',preferences:'Mes préférences',save:'Actualiser les idées',reset:'Réafficher les recettes masquées',left:'Protéines restantes pour ton objectif du jour',pantry:'ingrédients à la maison',quick:'minutes de préparation',fits:'Dans ton budget',protein:'Pour ton objectif protéiné',noStock:'Ajoute tes réserves pour privilégier les ingrédients disponibles.',cost:'Coût estimé des ingrédients utilisés',costNote:'Le plan de courses calcule séparément le prix des paquets entiers à la caisse.',open:'Ouvrir la recette',hide:'Ne plus proposer',empty:'Aucune recette ne correspond au régime, au temps et au budget. Modifie tes préférences.',local:'Préférences sur cet appareil.',invalid:'Vérifie budget et durée.',saved:'Préférences enregistrées.',failed:'Échec ; les préférences précédentes sont conservées.',ready:'Plats préparés',traditional:'Tradition & pesée',quickAdd:'Noter un repas',tools:'Mes outils de cuisine'}
};
const tp=()=>TODAY_PICK_COPY[S.lang]||TODAY_PICK_COPY.de;
function validateTodayPreferences(value){
 if(!value||typeof value!=='object')throw Error('INVALID_PREFERENCES');
 const budget=Number(value.budget),minutes=Number(value.minutes),hidden=value.hidden||[];
 if(!Number.isFinite(budget)||budget<.5||budget>100||![0,15,20,30,45,60,120].includes(minutes)||!Array.isArray(hidden)||hidden.length>500||hidden.some(id=>typeof id!=='string'||id.length>100))throw Error('INVALID_PREFERENCES');
 return {budget,minutes,hidden:[...new Set(hidden)]};
}
let todayPreferences;try{todayPreferences=validateTodayPreferences(store.get('todayPreferences',{budget:4,minutes:30,hidden:[]}))}catch{todayPreferences={budget:4,minutes:30,hidden:[]}}
function rankTodayRecipes(recipes,{preferences,remaining,available={},recentIds=[],macrosOf,costOf,dietAllows}){
 const recent=new Set(recentIds),hidden=new Set(preferences.hidden),rows=[];
 for(const r of recipes){
  if(!r||hidden.has(r.id)||!dietAllows(r)||!Number.isFinite(r.min)||preferences.minutes&&r.min>preferences.minutes)continue;
  const cost=costOf(r),nutrition=macrosOf(r);if(!Number.isFinite(cost)||cost<0||cost>preferences.budget||!Number.isFinite(nutrition.p))continue;
  const needed=new Map();for(const [k,g] of r.ing)needed.set(k,(needed.get(k)||0)+g);
  let total=0,used=0,covered=0;for(const [k,g] of needed){total+=g;used+=Math.min(g,available[k]||0);if((available[k]||0)>=g)covered++}
  const coverage=total?used/total:0,target=Math.max(15,Math.min(60,remaining||30));
  const fit=1-Math.min(1,Math.abs(nutrition.p-target)/target),score=fit*35+coverage*30+Math.min(nutrition.p,60)/3-cost*2-r.min/12-(recent.has(r.id)?35:0);
  rows.push({r,cost,nutrition,covered,coverage,score});
 }
 rows.sort((a,b)=>b.score-a.score||a.cost-b.cost||a.r.id.localeCompare(b.r.id));
 const result=[],seen=new Set();for(const row of rows){if(seen.has(row.r.id))continue;result.push(row);seen.add(row.r.id);if(result.length===3)break}return result;
}
function todaySuggestions(){
 const day=localDay(new Date()),eaten=S.log.filter(x=>x.date===day).reduce((sum,x)=>sum+logProtein(x),0),remaining=Math.max(0,goal()-eaten);
 const recipes=[...RECIPES,...(typeof myRecipeChoices==='function'?myRecipeChoices():[])];
 const available=typeof pantryAvailable==='function'?pantryAvailable():{};
 return {remaining,available,rows:rankTodayRecipes(recipes,{preferences:todayPreferences,remaining,available,recentIds:S.log.filter(x=>x.date===day).map(x=>x.rid),macrosOf:macros,costOf:costPortion,dietAllows:dietOk})};
}
const todayPreviousRecommendations=recommendedRecipes;recommendedRecipes=function(){return todaySuggestions().rows.map(x=>x.r)};
function openTodayPreferences(){
 const t=tp();openSheet(`<div class="tp-preferences"><h2>${t.preferences}</h2><form id="todayPreferencesForm"><label class="field"><span>${t.budget}</span><input name="budget" type="number" min="0.5" max="100" step="0.1" required value="${todayPreferences.budget}"></label><label class="field"><span>${t.minutes}</span><select name="minutes">${[15,20,30,45,60,120,0].map(n=>`<option value="${n}" ${n===todayPreferences.minutes?'selected':''}>${n?`${n} ${S.lang==="tr"?"dk":"min"}`:t.any}</option>`).join('')}</select></label><p class="tp-note">${t.costNote} ${t.local}</p><button class="btn pri full">${t.save}</button><p role="status" id="todayPreferencesStatus"></p></form><button class="btn ghost full" data-today-reset>${t.reset} (${todayPreferences.hidden.length})</button></div>`);
 const form=$('#todayPreferencesForm');form.onsubmit=e=>{e.preventDefault();try{const next=validateTodayPreferences({budget:form.elements.budget.value,minutes:form.elements.minutes.value,hidden:todayPreferences.hidden});if(!store.set('todayPreferences',next)){$('#todayPreferencesStatus').textContent=t.failed;return}todayPreferences=next;closeSheet();go('home');toast(t.saved)}catch{$('#todayPreferencesStatus').textContent=t.invalid}};
}
function renderTodayPicks(){
 const root=$('#homeRecipes');if(!root)return;const t=tp(),result=todaySuggestions();$('#todayPickSettings')?.remove();if(root.previousElementSibling?.tagName==='H3')root.previousElementSibling.textContent=t.title;
 root.insertAdjacentHTML('beforebegin',`<div id="todayPickSettings" class="tp-summary"><div><p>${t.intro}</p><span>${t.left}: <b>${Math.round(result.remaining)} g</b> · ≈ ${eur(todayPreferences.budget)}/${pk().one} · ${todayPreferences.minutes?todayPreferences.minutes+' min':t.any}</span></div><button class="btn ghost small" data-today-preferences>${t.preferences}</button></div>`);
 root.className='home-recommendations today-picks';
 root.innerHTML=result.rows.map(x=>{const r=x.r,photo=MEAL_PHOTOS[r.id];return `<article class="tp-card"><button class="tp-card-open" data-rid="${r.id}">${photo?`<div class="recommendation-image"><img src="${photo.path}" alt="${esc(rName(r))}" loading="lazy"><span>${r.min} ${S.lang==="tr"?"dk":"min"}</span></div>`:''}<div class="recommendation-body"><small>${t.protein}</small><h4>${esc(rName(r))}</h4><div class="recommendation-stats"><b>≈ ${x.nutrition.p} g protein</b><span>≈ ${eur(x.cost)}</span></div><ul class="tp-reasons"><li>${r.min} ${t.quick}</li><li>${t.fits}</li>${x.covered?`<li>${x.covered} ${t.pantry}</li>`:''}</ul>${r.personal?`<p>${pk().ingredientPhoto}</p>`:''}</div></button><button class="tp-hide" data-today-hide="${r.id}">${t.hide}</button></article>`}).join('')||`<p class="tp-empty">${t.empty}</p>`;
 root.insertAdjacentHTML('beforeend',`<p class="tp-price-basis">${t.cost}. ${t.costNote}</p>`);
}
const todayRenderHome=renderHome;renderHome=function(){todayRenderHome();renderTodayPicks()};
function renderKitchenDestinations(){
 const root=$('#personalKitchenTools');if(!root)return;$('#kitchenDestinations')?.remove();root.insertAdjacentHTML('afterend',`<div id="kitchenDestinations" class="tp-destinations" role="group" aria-label="${tp().tools}"><button class="btn ghost" data-today-ready>${tp().ready}</button><button class="btn ghost" data-today-traditional>${tp().traditional}</button><button class="btn pri" data-today-quick>${tp().quickAdd}</button></div>`);
}
const todayRenderRecipes=renderRecipes;renderRecipes=function(){todayRenderRecipes();renderKitchenDestinations()};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-today-preferences],[data-today-reset],[data-today-hide],[data-today-ready],[data-today-traditional],[data-today-quick]');if(!b)return;
 if('todayPreferences'in b.dataset)openTodayPreferences();
 else if('todayReset'in b.dataset){const next={...todayPreferences,hidden:[]};if(!store.set('todayPreferences',next)){toast(tp().failed);return}todayPreferences=next;openTodayPreferences();if(S.view==='home')renderHome()}
 else if('todayHide'in b.dataset){if(todayPreferences.hidden.length>=500)return;const next={...todayPreferences,hidden:[...new Set([...todayPreferences.hidden,b.dataset.todayHide])]};if(!store.set('todayPreferences',next)){toast(tp().failed);return}todayPreferences=next;renderHome()}
 else if('todayReady'in b.dataset)openReadyMeals();else if('todayTraditional'in b.dataset)openTraditionalRecipes();else if('todayQuick'in b.dataset)openQuickLog();
});

for(const lang of ['tr','de','en','fr'])Object.assign(T[lang],{quickHomeTitle:TODAY_PICK_COPY[lang].quickAdd,quickHomeSub:{tr:'Fotoğraf, barkod, kayıtlı yemek veya elle giriş.',de:'Foto, Barcode, gespeichertes Essen oder manuelle Eingabe.',en:'Photo, barcode, saved food or manual entry.',fr:'Photo, code-barres, plat enregistré ou saisie manuelle.'}[lang]});
