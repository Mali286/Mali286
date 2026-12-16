/* =====================================================================
   FitSepet – js/app.js   (Ana uygulama mantığı)
   Bu dosyada: durum (state), yardımcılar, fotoğraflar, dil, sekmeler
   ve 5 ekran: Ana sayfa · Tarifler · Liste · Broşür · Feed (+ Profil)
   v5 özellikleri ayrı dosyada: js/features.js
   ===================================================================== */
/* ---------------------------------------------------------------------
   DURUM (STATE)
   store = tarayıcının localStorage'ına kaydet/oku (veri sadece bu tarayıcıda kalır)
   S     = uygulamanın bütün durumu: dil, profil, liste, kayıtlar, arkadaşlar, gönderiler
   save()= S'deki önemli alanları kaydeder
   --------------------------------------------------------------------- */
const store={get(k,d){try{const v=localStorage.getItem('fs2_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('fs2_'+k,JSON.stringify(v));return true}catch(e){return false}}};
const cookingStorage=typeof installCookingStorage==='function'?installCookingStorage(store):null;
const localDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let today=localDay(new Date());
let S={
  lang:store.get('lang','tr'),
  profile:store.get('profile',{name:'Ali',weight:80,factor:1.8}),
  list:store.get('list',[]), checked:store.get('checked',{}), log:store.get('log',[]),
  mode:'cheapest', recFilter:'all', recSort:'protein', mk:'all', protOnly:false, view:'home',
  friends:store.get('friends',['Mehmet','Lena','Jonas']), suggestions:['Sara','Emre','Tom','Ayşe'],
  posts:store.get('posts',SEED_POSTS.map(p=>({...p,liked:false})))
};
// Existing diary entries retain the values used when they were recorded.
let migratedNutrition=false;
S.log.forEach(l=>{if(l.nutrition)return;const r=RECIPES.find(r=>r.id===l.rid);if(!r)return;const m={p:0,c:0,f:0,kcal:0};r.ing.forEach(([k,g])=>{for(const key of Object.keys(m))m[key]+=BASE_NUTRITION[k][key]*g/100});l.nutrition=Object.fromEntries(Object.entries(m).map(([k,v])=>[k,Math.round(v)*l.portions]));migratedNutrition=true});
if(migratedNutrition)store.set('log',S.log);
const save=()=>['lang','profile','list','checked','log','friends','posts'].forEach(k=>store.set(k,S[k]));

/* ---------------------------------------------------------------------
   YARDIMCI FONKSİYONLAR
   $()        = CSS seçiciyle eleman bul
   L()        = seçili dilin metinleri
   eur()      = fiyatı dile göre yaz (€1.50 / 1,50 €)
   cheapest() = bir malzemenin en ucuz olduğu market (kg fiyatına göre)
   macros()   = tarifin protein/karb./yağ/kcal değerleri
   costPortion() = bir porsiyonun en ucuz maliyeti
   --------------------------------------------------------------------- */
const $=s=>document.querySelector(s);
const L=()=>T[S.lang];
const eur=n=>n.toLocaleString(LOCALE[S.lang],{style:'currency',currency:'EUR'});
const num=n=>n.toLocaleString(LOCALE[S.lang]);
const mk=id=>`<span class="mk ${id}">${esc(ALL_MARKETS.find(m=>m.id===id)?.name||id)}</span>`;
function R(id){return RECIPES.find(r=>r.id===id)||(typeof myRecipeById==='function'?myRecipeById(id):undefined)}
const rName=r=>r?r.name[S.lang]:'—';
const cName=k=>S.lang==='de'?CAT[k].de:CAT[k].n[{en:0,tr:1,fr:2}[S.lang]];
const tag=k=>k==='world'?({tr:'Dünya mutfağı',en:'World cuisine',de:'Weltküche',fr:'Cuisine du monde'}[S.lang]):L().tags[k]||k;
/* Görseller: ico(malzeme) / rico(tarif) → img/ing/*.png (3D ikon). Barındırılan sürümde üstüne gerçek fotoğraf yüklenir. */
const ico=(k,cls='ico')=>`<img class="${cls}" src="${PRODUCT_PHOTOS[k]?.path||`img/ing/${k}.png`}" alt="" loading="lazy">`;
const rico=(r,cls='ico')=>`<img class="${cls} recipe-icon" src="${r.wiki.slice(6)}" alt="${esc(rName(r))}" loading="lazy" decoding="async">`;
const cheapest=cat=>OFFERS.filter(o=>o.cat===cat).reduce((a,b)=>(costPerEdibleGram(b)<costPerEdibleGram(a)||(costPerEdibleGram(b)===costPerEdibleGram(a)&&b.verified&&!a.verified))?b:a);
/* macros(): USDA değerleriyle porsiyon başına protein/karb./yağ/kcal (kcal artık tahmini değil, veritabanından) */
function macros(r){if(!r)return {p:0,c:0,f:0,kcal:0};let p=0,c=0,f=0,k=0;r.ing.forEach(([key,g])=>{const x=CAT[key];p+=x.p*g/100;c+=x.c*g/100;f+=x.f*g/100;k+=x.kcal*g/100});return{p:Math.round(p),c:Math.round(c),f:Math.round(f),kcal:Math.round(k)}}
/* One price row per product, so a tie across nine stores cannot fill a shelf. */
function uniqueProductOffers(offers){
  const best=new Map();
  offers.forEach(o=>{const previous=best.get(o.cat);const unit=costPerEdibleGram(o);
    if(!previous||unit<costPerEdibleGram(previous)||(unit===costPerEdibleGram(previous)&&o.verified&&!previous.verified))best.set(o.cat,o);
  });return [...best.values()];
}
const PRODUCT_GROUPS={meat:['chicken','mince','beef'],fish:['tuna','salmon'],dairy:['milk','yogurt','skyr','quark','cottage','eggs'],legumes:['lentils','beans','chickpeas','tofu'],grains:['oats','rice','pasta','wrap','bulgur','quinoa'],produce:['broccoli','spinach','paprika','onion','tomatoes','zucchini','potatoes','mushrooms','peas','banana'],pantry:['pb','oil']};
const productGroup=key=>Object.keys(PRODUCT_GROUPS).find(g=>PRODUCT_GROUPS[g].includes(key))||'pantry';
const productWords={tr:{all:'Tüm ürünler',meat:'Et & tavuk',fish:'Balık',dairy:'Süt ürünleri & yumurta',legumes:'Bakliyat & tofu',grains:'Tahıllar',produce:'Sebze & meyve',pantry:'Diğer',search:'Ürün ara: tavuk, yoğurt, pirinç…',empty:'Bu filtreye uygun ürün bulunamadı.'},en:{all:'All products',meat:'Meat & poultry',fish:'Fish',dairy:'Dairy & eggs',legumes:'Pulses & tofu',grains:'Grains',produce:'Fruit & vegetables',pantry:'Pantry',search:'Search products: chicken, yogurt, rice…',empty:'No products match these filters.'},de:{all:'Alle Produkte',meat:'Fleisch & Geflügel',fish:'Fisch',dairy:'Milchprodukte & Eier',legumes:'Hülsenfrüchte & Tofu',grains:'Getreide',produce:'Obst & Gemüse',pantry:'Vorrat',search:'Produkte suchen: Hähnchen, Joghurt, Reis…',empty:'Keine Produkte für diese Filter gefunden.'},fr:{all:'Tous les produits',meat:'Viande & volaille',fish:'Poisson',dairy:'Laitages & œufs',legumes:'Légumineuses & tofu',grains:'Céréales',produce:'Fruits & légumes',pantry:'Épicerie',search:'Rechercher : poulet, yaourt, riz…',empty:'Aucun produit ne correspond à ces filtres.'}};
function homeProductOffers(){return uniqueProductOffers(OFFERS.filter(o=>CAT[o.cat].prot)).map(o=>({...o,ppe:proteinPerEuro(o)})).sort((a,b)=>b.ppe-a.ppe).slice(0,8)}
function productMatches(o){const c=CAT[o.cat],query=(S.offerSearch||'').trim().toLocaleLowerCase(S.lang);return (!(S.offerCategory&&S.offerCategory!=='all')||productGroup(o.cat)===S.offerCategory)&&(!query||[c.de,...c.n].some(n=>n.toLocaleLowerCase(S.lang).includes(query)))}
const costPortion=r=>r.ing.reduce((s,[k,g])=>{const o=cheapest(k);return s+costPerEdibleGram(o)*g},0);
function mealLog(rid,portions=1){const m=macros(R(rid));return{date:localDay(new Date()),rid,portions,nutrition:Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v*portions])),nutritionVersion:'8.4'}}
const logMacros=l=>l.nutrition||macros(R(l.rid));
const logCalories=l=>l.nutrition?l.nutrition.kcal:macros(R(l.rid)).kcal*l.portions;
const logProtein=l=>l.nutrition?l.nutrition.p:macros(R(l.rid)).p*l.portions;
const goal=()=>Math.round(S.profile.weight*S.profile.factor);
const colors=['#1f9d55','#2b6cb0','#7b4bc4','#c53030','#b7791f','#0f766e','#be185d'];
const avColor=n=>colors[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%colors.length];
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),1900)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* (v5) dietOk   = tarif profildeki diyete uyuyor mu (hepsi / vejetaryen / vegan)
   (v5) saleCount = tarifin kaç malzemesi bu hafta indirimde
   (v5) needFor   = tarif listesinden toplam malzeme miktarı
   (v5) basketCost= o malzemeleri en ucuz marketlerden tam paket almanın tutarı */
const dietOk=r=>{const d=S.profile.diet||'all';if(d==='vegan')return r.tags.includes('vegan');if(d==='veg')return r.tags.includes('veg')||r.tags.includes('vegan');return true};
const saleCount=r=>r.ing.filter(([k])=>cheapest(k).old).length;
function needFor(arr){const need={};arr.forEach(({rid,portions})=>R(rid).ing.forEach(([k,g])=>need[k]=(need[k]||0)+g*portions));return need}
function basketCost(arr){const need=needFor(arr);return Object.keys(need).reduce((s,c)=>s+Math.min(...MARKETS.map(m=>costAt(m.id,c,need[c]).cost)),0)}
const dayKey=localDay;
/* ---------------------------------------------------------------------
   FOTOĞRAFLAR (v2 + v4)
   HTML'de data-img="..." olan her kutuya fotoğraf yüklenir.
   "un:..." ile başlıyorsa Unsplash, değilse Wikipedia makalesinin resmi.
   Yüklenemezse emoji kalır.
   --------------------------------------------------------------------- */
const imgCache={};
function getImg(title){
  if(title.startsWith('local:')){const src=title.slice(6),photo=Object.values(MEAL_PHOTOS).find(p=>p.path===src)||Object.values(PRODUCT_PHOTOS).find(p=>p.path===src);return Promise.resolve({src,page:photo?.source||'PHOTO-CREDITS.md',title:photo?`${photo.artist} · ${photo.license}`:L().photoBy})}
  if(imgCache[title])return imgCache[title];
  if(title.startsWith('un:')){const [ph,pid]=title.slice(3).split('|');return imgCache[title]=Promise.resolve({src:`https://images.unsplash.com/${ph}?w=640&q=70&auto=format&fit=crop`,page:`https://unsplash.com/photos/${pid}`,title:'Unsplash'})}
  const cached=store.get('img_'+title,null);
  if(cached){imgCache[title]=Promise.resolve(cached);return imgCache[title]}
  imgCache[title]=fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title))
    .then(r=>r.ok?r.json():null)
    .then(j=>{if(!j||!j.thumbnail)return null;let src=j.thumbnail.source;if(j.originalimage&&j.originalimage.width>=640)src=src.replace(/\/\d+px-/,'/640px-');const res={src,page:j.content_urls&&j.content_urls.desktop.page,title:j.title};store.set('img_'+title,res);return res})
    .catch(()=>null);
  return imgCache[title];
}
function hydrate(root=document){
  root.querySelectorAll('[data-img]').forEach(el=>{
    const key=el.dataset.img;
    if(el.dataset.loadedPhoto===key)return;
    getImg(key).then(r=>{
      if(!r||el.dataset.img!==key)return;
      const im=new Image();
      im.className='loaded-photo';im.alt=el.getAttribute?.('aria-label')||'';im.decoding='async';
      im.onload=()=>{
        if(el.dataset.img!==key)return;
        el.querySelectorAll('.loaded-photo').forEach(old=>old.remove());
        el.appendChild(im);el.dataset.loadedPhoto=key;
        el.classList.add('photo','has');
        const cr=el.dataset.credit&&document.getElementById(el.dataset.credit);
        if(cr&&r.page)cr.innerHTML=`${L().photoBy}: <a href="${r.page}" target="_blank" rel="noopener">${esc(r.title)}</a>`;
      };
      im.onerror=()=>{el.dataset.photoError='true'};
      // Native images resolve paths against the document, never against css/.
      im.src=new URL(r.src,document.baseURI).href;
    });
  });
}

/* ---------------------------------------------------------------------
   DİL (v2)
   applyLang() = data-t="..." olan bütün yazıları seçili dile çevirir ve ekranı yeniler
   --------------------------------------------------------------------- */
function applyLang(){
  document.documentElement.lang=S.lang;
  $('#langSel').innerHTML=LANGS.map(([k,l])=>`<button class="${S.lang===k?'on':''}" data-lang="${k}">${l}</button>`).join('');
  document.querySelectorAll('[data-t]').forEach(el=>el.innerHTML=L()[el.dataset.t]);
  $('#friendsBtn').textContent=L().friends;$('#newPostBtn').textContent=L().share;
  render(S.view);
}
$('#langSel').addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b){S.lang=b.dataset.lang;save();closeSheet();applyLang()}});

/* ---------------------------------------------------------------------
   SEKME GEÇİŞİ
   go("home") gibi çağrılır. render() ilgili ekranın render… fonksiyonunu çalıştırır.
   --------------------------------------------------------------------- */
function go(v){S.view=v;document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));window.scrollTo(0,0);render(v)}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)});
function render(v){({home:renderHome,recipes:renderRecipes,list:renderList,offers:renderOffers,feed:renderFeed})[v]();updateBadge();hydrate($('#v-'+v))}
function updateBadge(){const n=S.list.reduce((a,b)=>a+b.portions,0);const b=$('#listBadge');b.hidden=!n;b.textContent=n}

/* ---------------------------------------------------------------------
   ANA SAYFA
   renderHome()     = protein halkası, en çok protein/€ indirimler, fırsat tarifleri, öneriler, bugün yenenler
   renderProgress() = (v5) son 7 günün protein grafiği, seri ve ortalama
   --------------------------------------------------------------------- */
function renderHome(){
  const t=L();
  const eaten=S.log.filter(l=>l.date===today).reduce((s,l)=>s+logProtein(l),0);
  const g=goal(),pct=Math.min(eaten/g,1),C=2*Math.PI*46;
  $('#ring').innerHTML=`<svg width="110" height="110"><circle cx="55" cy="55" r="46" stroke="rgba(255,255,255,.15)" stroke-width="12" fill="none"/><circle cx="55" cy="55" r="46" stroke="#c6f432" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" style="transition:stroke-dashoffset .6s"/></svg><div class="val"><div>${eaten}<small>/ ${g} g</small></div></div>`;
  const left=Math.max(g-eaten,0);
  $('#heroLeft').textContent=left?t.left(left):t.goalDone;
  $('#heroSub').textContent=t.goalLine(S.profile.weight,num(S.profile.factor))+' · ≈ '+Math.round(S.log.filter(l=>l.date===today).reduce((sum,l)=>sum+logCalories(l),0))+' kcal';
  const deals=homeProductOffers();
  $('#deals').innerHTML=deals.map(o=>`<div class="deal"><div class="em" data-img="${CAT[o.cat].wiki}">${ico(o.cat)}</div><div class="t"><b>${cName(o.cat)}</b><small class="muted">${nutritionPer100(o)}</small><div class="row" style="gap:6px;margin-top:3px">${mk(o.market)}<span class="muted">${eur(o.price)} · ${packText(o)} ${o.verified?'<span class="vf">✓</span>':'<span class="est">≈</span>'}</span></div></div><div class="pe"><b>≈ ${Math.round(o.ppe)} g</b>${t.perEuro}</div></div>`).join('');
  const rec=RECIPES.filter(dietOk).sort((a,b)=>macros(b).p/costPortion(b)-macros(a).p/costPortion(a)).slice(0,6);
  $('#homeRecipes').innerHTML=rec.map(r=>`<button class="mini" data-rid="${r.id}"><div class="thumb" style="background:${r.bg}" data-img="${r.wiki}">${rico(r)}</div><b>${esc(rName(r))}</b><div class="stats"><span class="stat p">${macros(r).p} g</span><span class="stat">${eur(costPortion(r))}</span></div></button>`).join('');
  const dr=RECIPES.filter(r=>dietOk(r)&&saleCount(r)>0).sort((a,b)=>saleCount(b)-saleCount(a)||macros(b).p/costPortion(b)-macros(a).p/costPortion(a)).slice(0,8);
  $('#dealRecipes').innerHTML=dr.map(r=>`<button class="mini" data-rid="${r.id}"><div class="thumb" style="background:${r.bg}" data-img="${r.wiki}">${rico(r)}</div><b>${esc(rName(r))}</b><div class="stats"><span class="stat sale2">${t.onSale(saleCount(r))}</span><span class="stat p">${macros(r).p} g</span></div></button>`).join('');
  $('#dealRecipes').style.display=$('#dealRecipesH').style.display=dr.length?'':'none';
  renderProgress();
  const tl=S.log.filter(l=>l.date===today);
  $('#todayLog').innerHTML=tl.length?tl.map(l=>{const r=R(l.rid);return`<div class="inlist">${r?rico(r,"ico sm"):""}<div style="flex:1">${l.label?esc(l.label):esc(rName(r))}<div class="muted">${l.grams?l.grams+" g · ≈ "+l.nutrition.kcal+" kcal":l.portions} ${l.portions>1?t.portions:t.portion}</div></div><b>${logProtein(l)} g</b><button class=iconbtn data-delete-log="${S.log.indexOf(l)}" aria-label="Kaydı sil">×</button></div>`}).join(''):`<div class="muted" style="text-align:center;padding:8px">${t.emptyToday}</div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rid]');if(b)openRecipe(b.dataset.rid)});
function renderProgress(){
  const t=L(),g=goal(),days=[];
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dayKey(d);days.push({k,d,p:S.log.filter(l=>l.date===k).reduce((s,l)=>s+logProtein(l),0)})}
  const max=Math.max(g*1.25,...days.map(x=>x.p)),W=300,H=120,bw=28,gap=(W-7*bw)/6,y=v=>H-v/max*H;
  const bars=days.map((x,i)=>{const h=H-y(x.p),X=i*(bw+gap);return`<rect x="${X}" y="${y(x.p)}" width="${bw}" height="${Math.max(h,2)}" rx="6" fill="${x.p>=g?'#1f9d55':(x.p?'#9fd8b4':'#e3e7e0')}"/><text x="${X+bw/2}" y="${H+16}" text-anchor="middle" font-size="11" fill="#66706a">${x.d.toLocaleDateString(LOCALE[S.lang],{weekday:'short'}).slice(0,2)}</text>${x.p?`<text x="${X+bw/2}" y="${y(x.p)-5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#15201a">${x.p}</text>`:''}`}).join('');
  let streak=0;for(let i=6;i>=0;i--){if(days[i].p>=g)streak++;else if(i===6)continue;else break}
  const avg=Math.round(days.reduce((s,x)=>s+x.p,0)/7),hit=days.filter(x=>x.p>=g).length,any=days.some(x=>x.p);
  $('#progress').innerHTML=`<div class="row between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px"><span class="stat p">${t.streak(streak)}</span><span class="stat">${t.avg(avg)}</span><span class="stat">${t.daysHit(hit)}</span></div>
  <svg viewBox="0 -14 ${W} ${H+34}" width="100%" role="img" aria-label="${t.progressTitle}">${bars}<line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="#15201a" stroke-dasharray="4 4" stroke-width="1"/><text x="${W}" y="${y(g)-4}" text-anchor="end" font-size="10.5" fill="#15201a">${g} g</text></svg>
  ${any?'':`<p class="muted" style="font-size:12.5px;margin-top:4px">${t.noLogYet}</p>`}`;
}

/* ---------------------------------------------------------------------
   TARİFLER SEKMESİ
   FILTERS = üstteki filtre chip'leri, SORTS = sıralama seçenekleri
   Diyet filtresi (v5) dietOk() ile uygulanır.
   --------------------------------------------------------------------- */
const FILTERS=['all','world','turkish','p40','breakfast','main','veg','quick','prep'];
function renderRecipes(){
  const t=L();
  const SORTS=[['protein',t.sortProtein],['ppe',t.sortPpe],['deals',t.sortDeals],['cost',t.sortCost],['time',t.sortTime]];
  $('#recFilter').innerHTML=FILTERS.map(f=>`<button class="chip ${S.recFilter===f?'on':''}" data-f="${f}">${tag(f)}</button>`).join('');
  $('#recSort').innerHTML=SORTS.map(([k,l])=>`<button class="chip ${S.recSort===k?'on':''}" data-s="${k}" style="font-size:12px;padding:6px 12px">↕ ${l}</button>`).join('');
  let list=RECIPES.filter(r=>!S.search||Object.values(r.name).some(n=>n.toLocaleLowerCase(S.lang).includes(S.search.toLocaleLowerCase(S.lang)))||(r.cuisine||'').toLocaleLowerCase(S.lang).includes(S.search.toLocaleLowerCase(S.lang))).filter(dietOk).filter(r=>{const f=S.recFilter;if(f==='all')return true;if(f==='p40')return macros(r).p>=40;return r.tags.includes(f)});
  const key={deals:r=>-saleCount(r)*1000-macros(r).p/costPortion(r),protein:r=>-macros(r).p,ppe:r=>-macros(r).p/costPortion(r),cost:r=>costPortion(r),time:r=>r.min}[S.recSort];
  list.sort((a,b)=>key(a)-key(b));
  $('#recipeList').innerHTML=list.map(r=>{const m=macros(r);return`<button class="rcard" data-rid="${r.id}"><div class="thumb" style="background:${r.bg}" data-img="${r.wiki}">${rico(r)}</div><div class="t"><div><b>${esc(rName(r))}</b><div class="muted" style="font-size:12px;margin-top:2px">⏱ ${r.min} ${t.min} · ${r.tags.map(tag).join(' · ')}</div></div><div class="stats"><span class="stat p">💪 ${m.p} g</span><span class="stat">${m.kcal} kcal</span><span class="stat">${eur(costPortion(r))}${t.perPortion}</span>${saleCount(r)?`<span class="stat sale2">${t.onSale(saleCount(r))}</span>`:''}</div></div></button>`}).join('')||`<div class="empty"><div>🔍</div>${t.noRecipes}</div>`;
}
$('#recFilter').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){S.recFilter=b.dataset.f;render('recipes')}});
$('#recSort').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){S.recSort=b.dataset.s;render('recipes')}});

/* ---------------------------------------------------------------------
   ALTTAN AÇILAN PANEL + TARİF DETAYI
   openSheet(html) paneli açar, closeSheet() kapatır.
   drawRecipe() = makrolar, malzemeler + en ucuz market, adımlar, butonlar
   (Listeye ekle / Pişirdim / Pişirme modu / Paylaş)
   --------------------------------------------------------------------- */
let sheetRevision=0;
function openSheet(html){sheetRevision++;if(!$('#sheet').classList.contains('on'))sheetReturnFocus=document.activeElement;document.body.classList.add('sheet-open');$('#sheet').setAttribute('aria-hidden','false');$('#sheetBody').innerHTML=`<button class=sheet-close aria-label="${L().closeLabel||'Close'}" onclick=closeSheet()>×</button>`+html;$('#sheet').classList.add('on');$('#scrim').classList.add('on');$('#sheet').scrollTop=0;hydrate($('#sheetBody'));$('#sheet .sheet-close')?.focus({preventScroll:true})}
let sheetReturnFocus=null;
function closeSheet(){sheetRevision++;if(typeof scan==='object')scan.controller?.abort();$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');$('#sheet').setAttribute('aria-hidden','true');document.body.classList.remove('sheet-open');sheetReturnFocus?.focus?.()}
$('#scrim').addEventListener('click',closeSheet);

let curPortions=1,curRid=null;
function openRecipe(id){curPortions=1;drawRecipe(id)}
function drawRecipe(id){
  curRid=id;const t=L(),r=R(id),m=macros(r),n=curPortions;
  openSheet(`<div class="bigthumb" style="background:${r.bg}" data-img="${r.wiki}" data-credit="credit">${rico(r,"ico xl")}</div>
  <div class="credit" id="credit"></div>
  <h2 style="margin:4px 0 2px">${esc(rName(r))}</h2><p class="photo-serving-note notice">${MEAL_PHOTOS[r.id]?.relatedServing?t.photoRelated:t.photoServing}</p>${r.cuisine?`<p class=muted>${esc(r.cuisine)} · ${esc(r.variant||'')}</p><p class=srcnote>${t.recipeBasis}</p>`:''}
  <div class="muted">⏱ ${r.min} ${t.min} · ${r.tags.map(tag).join(' · ')}</div>
  <div class="macro"><div class="p"><b>${m.p*n} g</b><span>${t.protein}</span></div><div><b>${m.kcal*n}</b><span>kcal</span></div><div><b>${m.c*n} g</b><span>${t.carbs}</span></div><div><b>${m.f*n} g</b><span>${t.fat}</span></div></div>
  <div class="row between"><b>${t.ingredients}</b><div class="portions"><button data-pm="-1">−</button><b>${n} ${n>1?t.portions:t.portion}</b><button data-pm="1">+</button></div></div>
  <div class="card" style="margin-top:10px;padding:4px 14px">${r.ing.map(([k,g])=>{const o=cheapest(k),c=CAT[k];return`<div class="ing"><div class="ph" data-img="${c.wiki}">${ico(k)}</div><div class="n">${g*n} g ${cName(k)}${S.lang!=='de'?`<small>${c.de}</small>`:''}</div><div class="pr">${mk(o.market)}<div style="margin-top:3px">${o.verified?'<span class="vf" title="'+esc(o.src)+'">✓</span> ':'<span class="est">≈</span> '}${eur(costPerEdibleGram(o)*g*n)}</div></div></div>`}).join('')}</div>
  <div class="card" style="margin-top:10px;background:var(--accSoft);border-color:#bfe5cd"><div class="row between"><div><b>${t.cheapestTotal}</b><div class="muted" style="font-size:12px">${t.byAmount(VALID)}</div></div><b style="font-size:20px">${eur(costPortion(r)*n)}</b></div></div>
  ${r.src?`<a class="chip" style="display:inline-block;margin-top:12px;text-decoration:none" href="${r.src}" target="_blank" rel="noopener">🔗 ${t.source}</a>`:''}
  <p class="srcnote">${t.nutriSource} · ${t.priceLegend}</p>
  <h3>${t.steps}</h3><ol class="steps">${r.steps[S.lang].map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <button class="btn pri full" style="margin-top:14px" data-act="cook">${t.cookMode}</button>
  <div class="actions"><button class="btn ghost" data-act="list">${t.addList}</button><button class="btn acc" data-act="ate">${t.cooked}</button></div>
  <button class="btn ghost full" style="margin-top:8px" data-act="share">${t.shareMeal}</button>`);
}
$('#sheet').addEventListener('click',e=>{
  const t=L();
  const pm=e.target.closest('[data-pm]');
  if(pm){curPortions=Math.max(1,Math.min(10,curPortions+ +pm.dataset.pm));const st=$('#sheet').scrollTop;drawRecipe(curRid);$('#sheet').scrollTop=st;return}
  const a=e.target.closest('[data-act]');
  if(a){const id=curRid;
    if(a.dataset.act==='list'){const ex=S.list.find(x=>x.rid===id);ex?ex.portions+=curPortions:S.list.push({rid:id,portions:curPortions});save();updateBadge();closeSheet();toast(t.addedList(curPortions))}
    if(a.dataset.act==='ate'){openCookedMeal(id,curPortions)}
    if(a.dataset.act==='share'){closeSheet();setTimeout(()=>openNewPost(id),260)}
    if(a.dataset.act==='cook'){openCook(id,0,curPortions)}
    return}
  const u=e.target.closest('[data-unf]');if(u){S.friends=S.friends.filter(f=>f!==u.dataset.unf);save();toast(t.removed(u.dataset.unf));openFriends();renderFeed();hydrate($('#v-feed'))}
  const af=e.target.closest('[data-addf]');if(af){S.friends.push(af.dataset.addf);save();toast(t.added(af.dataset.addf));openFriends();renderFeed();hydrate($('#v-feed'))}
});

/* ---------------------------------------------------------------------
   ALIŞVERİŞ LİSTESİ
   aggregate() = seçilen tariflerin malzemelerini toplar (gram)
   costAt()    = bir markette o miktar için kaç paket ve kaç € gerekir
   İki mod: "her şey en ucuzdan" (çok market) / "tek market" (karşılaştırma)
   --------------------------------------------------------------------- */
function aggregate(){return needFor(S.list)}
function costAt(market,cat,g){const o=OFFERS.find(x=>x.market===market&&x.cat===cat);const packs=Math.ceil(g/usableGrams(o));return{o,packs,cost:packs*o.price}}
function renderList(){
  const t=L();
  if(!S.list.length){$('#listBody').innerHTML=`<div class="empty"><div>🛒</div><b style="color:var(--ink)">${t.emptyList}</b><p style="margin:6px 0 16px">${t.emptyListTxt}</p><button class="btn pri" onclick="go('recipes')">${t.goRecipes}</button></div>`;return}
  const need=aggregate(),cats=Object.keys(need);
  const totals=MARKETS.map(m=>({m,total:cats.reduce((s,c)=>s+costAt(m.id,c,need[c]).cost,0)})).sort((a,b)=>a.total-b.total);
  const groups={};let cheapTotal=0;
  cats.forEach(c=>{const best=MARKETS.map(m=>costAt(m.id,c,need[c])).sort((a,b)=>a.cost-b.cost)[0];cheapTotal+=best.cost;(groups[best.o.market]=groups[best.o.market]||[]).push({c,g:need[c],...best})});
  const protein=S.list.reduce((s,{rid,portions})=>s+macros(R(rid)).p*portions,0);
  const best=totals[0],worst=totals[totals.length-1];
  let html=`<div class="card" style="margin-bottom:12px"><b>${t.selected}</b>${S.list.map(x=>{const r=R(x.rid);return`<div class="inlist">${rico(r,"ico sm")}<div style="flex:1">${esc(rName(r))}</div><div class="portions" style="padding:2px"><button data-lp="${x.rid}" data-d="-1" style="width:28px;height:28px">−</button><b>${x.portions}</b><button data-lp="${x.rid}" data-d="1" style="width:28px;height:28px">+</button></div></div>`}).join('')}</div>
  <div class="seg"><button class="${S.mode==='cheapest'?'on':''}" data-mode="cheapest">${t.modeCheap}</button><button class="${S.mode==='single'?'on':''}" data-mode="single">${t.modeSingle}</button></div>`;
  if(S.mode==='cheapest'){
    html+=`<div class="total"><div><small>${t.markets(Object.keys(groups).length)} · ${protein} g ${t.protein.toLowerCase()}</small><b>${eur(cheapTotal)}</b></div><div style="text-align:right"><small>${t.vsSingle}</small><b style="font-size:16px;color:var(--acc2)">−${eur(best.total-cheapTotal)}</b></div></div>`;
    MARKETS.filter(m=>groups[m.id]).forEach(m=>{const items=groups[m.id];html+=`<div class="group"><div class="gh"><span class="row" style="gap:6px">${mk(m.id)}${nearTag(m.id)}</span><b>${eur(items.reduce((s,i)=>s+i.cost,0))}</b></div>${items.map(listItem).join('')}</div>`});
  }else{
    html+=`<div class="total"><div><small>${t.cheapestSingle}</small><b>${best.m.name} · ${eur(best.total)}</b></div><div style="text-align:right"><small>${protein} g ${t.protein.toLowerCase()}</small><b style="font-size:16px;color:var(--acc2)">${Math.round(protein/best.total)} g/€</b></div></div>
    <div class="card" style="margin-top:12px"><b>${t.compare}</b>${totals.map(x=>`<div class="cmp"><span class="mkw">${mk(x.m.id)}</span><div class="bar"><i style="width:${worst.total?x.total/worst.total*100:0}%;${x===best?'':'background:#a8b3a4'}"></i></div><b>${eur(x.total)}</b></div>`).join('')}</div>
    <div class="group"><div class="gh"><span class="row" style="gap:6px">${mk(best.m.id)}${nearTag(best.m.id)}</span><span class="muted">${t.priceDataNote}</span></div>${cats.map(c=>listItem({c,g:need[c],...costAt(best.m.id,c,need[c])})).join('')}</div>`;
  }
  html+=`<button class="btn pri full" style="margin-top:14px" id="copyList">${t.copyList}</button><button class="btn ghost full" style="margin-top:8px" id="clearList">${t.clearList}</button>`;
  $('#listBody').innerHTML=html;
}
function listItem(i){const t=L(),c=CAT[i.c],k=i.c+i.o.market,done=S.checked[k];return`<div class="li ${done?'done':''}" data-ck="${k}"><span class="cb">${done?'✓':''}</span><div class="ing" style="padding:0;border:0"><div class="ph" data-img="${c.wiki}">${ico(i.c)}</div></div><div class="n">${c.de}<small>${i.g} g ${t.need} · ${i.packs}× ${packText(i.o)}</small></div><div style="text-align:right;font-weight:700;font-size:13px">${eur(i.cost)}${i.o.old?`<div><span class="sale">${t.sale}</span></div>`:''}</div></div>`}
$('#listBody').addEventListener('click',e=>{
  const m=e.target.closest('[data-mode]');if(m){S.mode=m.dataset.mode;render('list');return}
  const ck=e.target.closest('[data-ck]');if(ck){S.checked[ck.dataset.ck]=!S.checked[ck.dataset.ck];save();render('list');return}
  const lp=e.target.closest('[data-lp]');if(lp){const x=S.list.find(y=>y.rid===lp.dataset.lp);x.portions+= +lp.dataset.d;if(x.portions<1)S.list=S.list.filter(y=>y!==x);save();render('list');return}
  if(e.target.id==='clearList'){S.list=[];S.checked={};save();render('list')}
  if(e.target.id==='copyList')copyListText();
});

/* ---------------------------------------------------------------------
   BROŞÜRLER SEKMESİ
   Tüm indirimler veya tek market; "sadece protein kaynakları" filtresi; protein/€ hesabı
   --------------------------------------------------------------------- */
const NUTRITION_WORDS={
 tr:{protein:'protein',drained:'süzülmüş',edible:'yenilebilir',label:'Ürün etiketi',reference:'Etiket referansı; marka değişebilir',usda:'Genel USDA referansı',estimated:'tahmini',raw:'çiğ / kuru / süzülmüş referans',guide:'Protein/€: besin referansı, yenilebilir miktar ve fiyat üzerinden yaklaşık hesap. Süzülmüş/kabuksuz miktarlar belirtilir; ≈ işaretli miktarlar tahminidir.'},
 en:{protein:'protein',drained:'drained',edible:'edible',label:'Product label',reference:'Reference label; brand may differ',usda:'Generic USDA reference',estimated:'estimated',raw:'raw / dry / drained reference',guide:'Protein/€ is approximate: nutrition reference × edible amount ÷ price. Drained/shell-free amounts are shown; ≈ amounts are estimates.'},
 de:{protein:'Eiweiß',drained:'Abtropfgewicht',edible:'essbar',label:'Produktetikett',reference:'Referenzetikett; Marke kann abweichen',usda:'Allgemeine USDA-Referenz',estimated:'geschätzt',raw:'roh / trocken / abgetropft',guide:'Protein/€ ist ein Näherungswert: Nährwertreferenz × essbare Menge ÷ Preis. Abtropf-/Schalengewicht beachten; ≈ Mengen sind geschätzt.'},
 fr:{protein:'protéines',drained:'égoutté',edible:'comestible',label:'Étiquette produit',reference:'Étiquette de référence ; marque variable',usda:'Référence USDA générique',estimated:'estimé',raw:'référence crue / sèche / égouttée',guide:'Protéines/€ : calcul approximatif selon la référence nutritionnelle, la quantité comestible et le prix. Les quantités ≈ sont estimées.'}
};
const nutritionWords=()=>NUTRITION_WORDS[S.lang];
function packText(o){const w=nutritionWords();let text=o.count?`${o.count} ${{tr:'adet',en:'pcs',de:'Stk.',fr:'pièces'}[S.lang]} · ${o.pack} g`: `${o.pack} ${o.packUnit||'g'}`;
 if(o.weightBasis){const value=Math.round(usableGrams(o));const basis=o.weightBasis==='drained'?w.drained:w.edible;
 text+=` · ${o.weightEstimated?'≈ ':''}${value} g ${basis}`;}
 return text;
}
function nutritionPer100(o){const l=o.labelNutrition||CAT[o.cat].reference;return `100 ${l?.unit||'g'}: ${num(l?l.p:CAT[o.cat].p)} g ${nutritionWords().protein}`}
function nutritionSummary(o){const w=nutritionWords(),c=CAT[o.cat],l=o.labelNutrition||c.reference;
 const value=l?l.p:c.p,unit=l?.unit||'g';
 const source=o.nutritionStatus==='store-label'?w.label:o.nutritionStatus==='label-reference'?w.reference:w.usda;
 return `<div class="nutrition-summary"><b>100 ${unit}: ${num(value)} g ${w.protein}</b><a href="${o.nutritionSource}" target="_blank" rel="noopener" title="${esc(o.nutritionName)}">${source}</a>${o.nutritionStatus==='usda-reference'?`<small>${c.srcName}</small>`:''}</div>`;
}
function renderOffers(){
  const t=L(),words=productWords[S.lang];
  $('#productSearch').placeholder=words.search;$('#productSearch').setAttribute('aria-label',words.search);
  $('#productGroups').innerHTML=['all',...Object.keys(PRODUCT_GROUPS)].map(g=>`<button class="chip ${(S.offerCategory||'all')===g?'on':''}" data-product-group="${g}">${words[g]}</button>`).join('');
  $('#mkTabs').innerHTML=`<button class="chip ${S.mk==='all'?'on':''}" data-mk="all">${t.allDeals}</button>`+MARKETS.map(m=>`<button class="chip ${S.mk===m.id?'on':''}" data-mk="${m.id}">${m.name}</button>`).join('');
  let list,head;
  if(S.mk==='all'){list=OFFERS.filter(o=>o.old);const noDeals=!list.length;if(noDeals)list=[...new Set(OFFERS.map(o=>o.cat))].map(cheapest); /* her ürün için sadece en ucuz market */head=noDeals?`<div class="mhead" style="background:var(--ink)"><b>${t.weeklyBrochures}</b><p>${t.priceLegend} · ${t.sortedPpe}</p></div>`:`<div class="mhead" style="background:var(--ink)"><b>${t.dealsHead}</b><p>${t.items(list.length)} · ${VALID} · ${t.sortedPpe}</p></div>`}
  else{const m=MARKETS.find(x=>x.id===S.mk)||MARKETS[0];S.mk=m.id;list=OFFERS.filter(o=>o.market===S.mk);head=`<div class="mhead" style="background:${m.color}"><b>${t.brochureOf(m.name)}</b><p>${t.priceDataNote}</p></div>`}
  list=uniqueProductOffers(list).filter(productMatches);
  if(S.protOnly)list=list.filter(o=>CAT[o.cat].prot);
  list=list.map(o=>({...o,ppe:proteinPerEuro(o)})).sort((a,b)=>(b.old?1:0)-(a.old?1:0)||b.ppe-a.ppe);
  $('#offerBody').innerHTML=head+`<p class=product-photo-note>${{tr:'Gerçek ürün fotoğrafları · Marka ve ambalaj markete göre değişebilir.',en:'Real product photographs · Brand and packaging may vary by store.',de:'Echte Produktfotos · Marke und Verpackung können je nach Markt abweichen.',fr:'Photos réelles des produits · La marque et l’emballage peuvent varier selon le magasin.'}[S.lang]}</p><p class="nutrition-guide">${nutritionWords().guide}</p><div class="row between" style="margin-bottom:12px"><span class="muted">${t.items(list.length)}</span><button class="chip ${S.protOnly?'on':''}" id="protOnly">${t.protOnly}</button></div>
  <div class="offer">${!list.length?`<p class="empty product-empty">${words.empty}</p>`:""}${list.map(o=>{const c=CAT[o.cat];return`<div class="oc">${o.old?`<span class="sale" style="z-index:2">−${Math.round((1-o.price/o.old)*100)} %</span>`:''}<div class="em" data-img="${c.wiki}">${ico(o.cat,"ico lg")}</div>${S.mk==='all'?mk(o.market):''}<b>${cName(o.cat)}</b>${S.lang!=='de'?`<div class="unit">${c.de}</div>`:''}<div class="price">${eur(o.price)}${o.old?`<span class="old">${eur(o.old)}</span>`:''}</div><div class="unit">${packText(o)} · ${eur(costPerEdibleGram(o)*1000)}/kg ${nutritionWords().edible}</div>${o.verified?`<a class="vfb" href="${o.url}" target="_blank" rel="noopener" title="${esc(o.src)}">✓ ${t.verified} · ${esc(o.priceCheckedAt||'2026-11-17')}</a>`:`<span class="estb">≈ ${t.estimate}</span>`}${nutritionSummary(o)}${c.prot?`<div class="pp">≈ ${Math.round(o.ppe)} g ${t.perEuro}</div>`:''}</div>`}).join('')}</div>`;
}
$('#productGroups').addEventListener('click',e=>{const b=e.target.closest('[data-product-group]');if(b){S.offerCategory=b.dataset.productGroup;render('offers')}});
$('#productSearch').addEventListener('input',e=>{S.offerSearch=e.target.value;render('offers')});
$('#mkTabs').addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(b){S.mk=b.dataset.mk;render('offers')}});
$('#offerBody').addEventListener('click',e=>{if(e.target.id==='protOnly'){S.protOnly=!S.protOnly;render('offers')}});

/* ---------------------------------------------------------------------
   FEED / SOSYAL
   renderFeed() = arkadaşların ve senin gönderilerin
   openFriends() = arkadaş ekle/çıkar, openNewPost() = fotoğraf yükleyip paylaş
   --------------------------------------------------------------------- */
function renderFeed(){
  const t=L();
  const visible=S.posts.filter(p=>p.user==='me'||S.friends.includes(p.user));
  $('#feedBody').innerHTML=visible.length?visible.map(p=>{const r=R(p.rid),m=p.nutrition||macros(r),name=p.user==='me'?S.profile.name:p.user,note=p.n?p.n[S.lang]:p.note;
    return`<div class="post"><div class="ph"><div class="av" style="background:${avColor(name)}">${esc(name[0])}</div><div style="flex:1"><b>${esc(name)}</b><div class="muted" style="font-size:12px">${p.user==='me'?(t.time[p.t]||''):t.demoPost}</div></div><span class="stat p">${m.p} g ${t.protein.toLowerCase()}</span></div>
    <div class="img" style="background:${r.bg}" ${p.img?'':`data-img="${r.wiki}"`}>${p.img?`<img class="shared-meal-photo" src="${p.img}" alt="${esc(rName(r))}">`:rico(r,'ico xl')}</div>
    <div class="pb"><div class="row between"><button class="likebtn ${p.liked?'on':''}" data-like="${p.id}">${p.liked?'❤️':'🤍'} ${p.likes}</button><button class="chip" data-rid="${r.id}" style="padding:6px 12px;font-size:12px">${r.em} ${t.seeRecipe}</button></div><p><b>${esc(name)}</b> ${esc(note)}</p></div></div>`}).join(''):`<div class="empty"><div>📸</div>${t.emptyFeed}</div>`;
}
$('#feedBody').addEventListener('click',e=>{const b=e.target.closest('[data-like]');if(!b)return;const p=S.posts.find(x=>x.id===b.dataset.like);p.liked=!p.liked;p.likes+=p.liked?1:-1;save();render('feed')});
$('#friendsBtn').addEventListener('click',openFriends);
function openFriends(){
  const t=L(),sug=S.suggestions.filter(s=>!S.friends.includes(s));
  openSheet(`<h2>${t.friends}</h2>
  <form id="addFriend" class="row" style="margin-bottom:14px"><input id="friendName" placeholder="${t.addFriendPh}" style="flex:1;padding:12px;border-radius:12px;border:1px solid var(--line)"><button class="btn pri">${t.add}</button></form>
  <div class="card" style="padding:4px 14px">${S.friends.length?S.friends.map(f=>`<div class="friend"><div class="av" style="background:${avColor(f)}">${esc(f[0])}</div><div class="n">${esc(f)}</div><button class="btn ghost small" data-unf="${esc(f)}">${t.remove}</button></div>`).join(''):`<p class="muted" style="padding:12px 0">${t.noFriends}</p>`}</div>
  ${sug.length?`<h3>${t.mayKnow}</h3><div class="card" style="padding:4px 14px">${sug.map(f=>`<div class="friend"><div class="av" style="background:${avColor(f)}">${f[0]}</div><div class="n">${f}</div><button class="btn acc small" data-addf="${f}">＋ ${t.add}</button></div>`).join('')}</div>`:''}`);
  $('#addFriend').addEventListener('submit',e=>{e.preventDefault();const n=$('#friendName').value.trim();if(n&&!S.friends.includes(n)){S.friends.push(n);save();toast(t.added(n));openFriends();render('feed')}});
}
$('#newPostBtn').addEventListener('click',()=>openNewPost());
let newImg=null;
function openNewPost(rid,attachment=null){
  const t=L();newImg=attachment?.image||null;let postNutrition=attachment?.nutrition||null;
  openSheet(`<h2>${t.shareTitle}</h2>
  <p class="notice">${SCAN_FLOW[S.lang].local}</p><label class="upload" id="upl"><input type="file" accept="image/jpeg,image/png,image/webp" id="file" hidden><span id="uplTxt">${t.pickPhoto}</span></label>
  <label class="field"><span>${t.whichRecipe}</span><select id="pRecipe">${RECIPES.map(r=>`<option value="${r.id}" ${r.id===rid?'selected':''}>${r.em} ${esc(rName(r))} · ${macros(r).p} g</option>`).join('')}</select></label>
  <label class="field"><span>${t.note}</span><textarea id="pNote" rows="3" placeholder="${t.notePh}"></textarea></label>
  <button class="btn pri full" id="doPost">${t.post}</button>`);
  const revision=sheetRevision;
  if(newImg){$('#upl').style.setProperty('background-image',`url(${newImg})`,'important');$('#uplTxt').textContent='';}
  $('#pRecipe').addEventListener('change',()=>{postNutrition=null});
  $('#file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>20*1024*1024){toast(t.badPhoto);return}postNutrition=null;const img=new Image();const url=URL.createObjectURL(f);img.onerror=()=>{URL.revokeObjectURL(url);if(revision===sheetRevision)toast(t.badPhoto)};img.onload=()=>{URL.revokeObjectURL(url);if(revision!==sheetRevision||!$('#sheet').classList.contains('on'))return;const s=Math.min(1,700/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=img.width*s;cv.height=img.height*s;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);newImg=cv.toDataURL('image/jpeg',.75);$('#upl').style.setProperty('background-image',`url(${newImg})`,'important');$('#uplTxt').textContent='';};img.src=url});
  $('#doPost').addEventListener('click',()=>{const post={id:'p'+Date.now(),user:'me',rid:$('#pRecipe').value,note:$('#pNote').value||t.defaultNote,img:newImg,nutrition:postNutrition?{...postNutrition}:null,likes:0,liked:false,t:'now'};const next=[post,...S.posts];if(!store.set('posts',next)){toast(t.storageFull);return}S.posts=next;closeSheet();go('feed');toast(t.posted)});
}

/* ---------------------------------------------------------------------
   PROFİL
   İsim, kilo, hedef (g/kg), dil ve (v5) diyet tercihi
   --------------------------------------------------------------------- */
$('#profileBtn').addEventListener('click',()=>{
  const t=L(),p=S.profile;
  openSheet(`<h2>${t.profile}</h2>
  <label class="field"><span>${t.language}</span><select id="fL">${LANGS.map(([k])=>`<option value="${k}" ${S.lang===k?'selected':''}>${{en:'English',de:'Deutsch',tr:'Türkçe',fr:'Français'}[k]}</option>`).join('')}</select></label>
  <label class="field"><span>${t.name}</span><input id="fName" value="${esc(p.name)}"></label>
  <label class="field"><span>${t.weight}</span><input id="fW" type="number" min="20" max="400" step="0.1" value="${p.weight}"></label>
  <label class="field"><span>${t.goal}</span><select id="fF">${[[1.2,'g1'],[1.6,'g2'],[1.8,'g3'],[2.2,'g4']].map(([v,k])=>`<option value="${v}" ${p.factor==v?'selected':''}>${t[k]}</option>`).join('')}</select></label>
  <label class="field"><span>${t.diet}</span><select id="fD">${[['all',t.dietAll],['veg',t.dietVeg],['vegan',t.dietVegan]].map(([v,l])=>`<option value="${v}" ${(p.diet||'all')===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <div class="card" style="background:var(--accSoft);border-color:#bfe5cd;margin-bottom:12px"><b id="fGoal"></b><div class="muted" style="font-size:12px">${t.dailyGoal}</div></div>
  <button class="btn pri full" id="saveP">${t.save}</button>
  <button class="btn ghost full" style="margin-top:8px" id="resetLog">${t.resetToday}</button>
  <button class="btn ghost full" style="margin-top:8px" id="aboutBtn">${t.about}</button>`);
  $('#aboutBtn').addEventListener('click',()=>openSheet(`<h2>${t.aboutTitle}</h2><div class="card about"><p>${t.aboutNutri}</p><p><a href="NUTRITION-SOURCES.md" target="_blank" rel="noopener">${t.nutriSource}</a></p><p>${t.aboutPrices}</p><p>${t.aboutImg}</p><p>${t.imprint}</p></div>`));
  const upd=()=>$('#fGoal').textContent=Math.round((+$('#fW').value||0)*+$('#fF').value)+' g';upd();
  $('#fW').addEventListener('input',()=>{$('#fW').setCustomValidity('');upd()});$('#fF').addEventListener('change',upd);
  $('#saveP').addEventListener('click',()=>{const weight=+$('#fW').value;if(!Number.isFinite(weight)||weight<20||weight>400){$('#fW').setCustomValidity('20–400 kg');$('#fW').reportValidity();return}$('#fW').setCustomValidity('');S.profile={name:$('#fName').value.trim().slice(0,60)||'Me',weight:+$('#fW').value||p.weight,factor:+$('#fF').value,diet:$('#fD').value};S.lang=$('#fL').value;save();closeSheet();S.view='home';applyLang();go('home');toast(L().saved)});
  $('#resetLog').addEventListener('click',()=>{S.log=S.log.filter(l=>l.date!==today);save();closeSheet();go('home')});
});

document.addEventListener("visibilitychange",()=>{const d=localDay(new Date());if(d!==today){today=d;render(S.view)}});

$("#todayLog").addEventListener("click",e=>{const b=e.target.closest("[data-delete-log]");if(!b)return;const i=Number(b.dataset.deleteLog);if(Number.isInteger(i)&&S.log[i]){S.log.splice(i,1);save();render("home")}});

Object.assign(T.tr,{nutriSource:'Besin hesabı: USDA genel gıda değerleri + belirtilen etiket referansları; çiğ/kuru/süzülmüş yenilebilir miktarlar.',aboutNutri:'<b>Besin değerleri:</b> Genel gıdalar USDA SR28 referansıdır. Skyr, quark ve %1,5 süt için MILSANI etiket referansları kullanılır; başka markalara birebir etiket doğrulaması değildir. Ürün kartları kaynak bağlantısını ve 100 g / 100 ml temelini gösterir. Nohut için ALDI Süd satırında KING’S CROWN etiketi ve 265 g süzülmüş ağırlık kullanılır. Diğer marketlerdeki süzülmüş gramajlar ve kabuksuz miktarlar tahmin olarak işaretlenir.',demo:'✓ Fiyat kaynağı · ≈ Tahmini fiyat/hesap · Besinler: genel referanslar ve etiketler'});
Object.assign(T.en,{nutriSource:'Nutrition: generic USDA foods + named label references, using raw/dry/drained edible quantities.',aboutNutri:'<b>Nutrition:</b> Generic USDA SR28 foods and named MILSANI label references for skyr, quark and 1.5% milk. Other brands are not label-verified. Cards show the source and 100 g / 100 ml basis. Aldi Süd chickpeas use the KING’S CROWN label and 265 g drained weight; other drained and shell-free quantities are marked as estimates.',demo:'✓ Price source · ≈ Estimated price/calculation · Nutrition: generic and label references'});
Object.assign(T.de,{nutriSource:'Nährwerte: allgemeine USDA-Lebensmittel + benannte Etikett-Referenzen; rohe/trockene/abgetropfte essbare Mengen.',aboutNutri:'<b>Nährwerte:</b> USDA-SR28-Referenzen und MILSANI-Etiketten für Skyr, Quark und Milch 1,5 %. Andere Marken sind nicht etikettgeprüft. Produktkarten zeigen Quellen und die Basis pro 100 g / 100 ml. Aldi-Süd-Kichererbsen nutzen KING’S CROWN mit 265 g Abtropfgewicht; andere Mengen sind als Schätzungen markiert.',demo:'✓ Preisquelle · ≈ Geschätzter Preis/Berechnung · Nährwerte: Referenzen und Etiketten'});
Object.assign(T.fr,{nutriSource:'Nutrition : aliments USDA génériques + étiquettes de référence ; quantités comestibles crues/sèches/égouttées.',aboutNutri:'<b>Nutrition :</b> références USDA SR28 et étiquettes MILSANI pour skyr, fromage blanc et lait 1,5 %. Les autres marques ne sont pas vérifiées individuellement. Les cartes indiquent les sources et la base pour 100 g / 100 ml. Les pois chiches Aldi Süd utilisent l’étiquette KING’S CROWN et 265 g égouttés ; les autres quantités sont signalées comme estimations.',demo:'✓ Source du prix · ≈ Prix/calcul estimé · Nutrition : références et étiquettes'});
