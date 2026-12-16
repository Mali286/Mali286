/* v8.28 – haftalık otomatik market teklifleri.
   data/offers.json her pazartesi GitHub Actions ile yenilenir (scripts/fetch-offers.mjs).
   Dosya yoksa eski /api/offers yolu denenir. Kartlarda marketin kendi ürün fotoğrafı gösterilir;
   yüklenemezse ürün grubunun fotoğrafına düşülür. */
const WEEKLY_OFFER_COPY={
 tr:{head:'Bu haftanın market teklifleri',updated:d=>`Her pazartesi otomatik güncellenir · son kontrol ${d}`,from:d=>`Başlangıç: ${d}`,until:d=>`Son gün: ${d}`,was:'yerine',app:'Sadece market uygulamasıyla',deposit:'depozito',source:'Markette gör',note:'Fotoğraf ve fiyat marketin sitesinden. Şubeye göre değişebilir.',leaflet:'Lidl broşürü',leafletNote:'Lidl gıda fiyatlarını yalnızca broşürde yayınlıyor.',open:'Broşürü aç',none:'Bu filtrelerle bu hafta teklif yok.',missing:'Netto otomatik okumaya izin vermiyor; dahil değil.'},
 de:{head:'Angebote dieser Woche',updated:d=>`Jeden Montag automatisch aktualisiert · zuletzt geprüft ${d}`,from:d=>`ab ${d}`,until:d=>`gültig bis ${d}`,was:'statt',app:'Nur mit Markt-App',deposit:'Pfand',source:'Beim Markt ansehen',note:'Foto und Preis von der Website des Markts. Kann je Filiale abweichen.',leaflet:'Lidl-Prospekt',leafletNote:'Lidl veröffentlicht Lebensmittelpreise nur im Prospekt.',open:'Prospekt öffnen',none:'Mit diesen Filtern diese Woche keine Angebote.',missing:'Netto erlaubt kein automatisches Auslesen; nicht enthalten.'},
 en:{head:'This week’s supermarket offers',updated:d=>`Updated automatically every Monday · last checked ${d}`,from:d=>`from ${d}`,until:d=>`until ${d}`,was:'was',app:'Store app only',deposit:'deposit',source:'View at store',note:'Photo and price from the store’s website. May vary by branch.',leaflet:'Lidl leaflet',leafletNote:'Lidl publishes food prices only in its leaflet.',open:'Open leaflet',none:'No offers this week with these filters.',missing:'Netto blocks automated reading; not included.'},
 fr:{head:'Promos de la semaine',updated:d=>`Mis à jour automatiquement chaque lundi · dernière vérification ${d}`,from:d=>`à partir du ${d}`,until:d=>`jusqu’au ${d}`,was:'au lieu de',app:'Uniquement avec l’appli du magasin',deposit:'consigne',source:'Voir chez le magasin',note:'Photo et prix du site du magasin. Peut varier selon le magasin.',leaflet:'Prospectus Lidl',leafletNote:'Lidl publie les prix alimentaires uniquement dans son prospectus.',open:'Ouvrir le prospectus',none:'Aucune promo cette semaine avec ces filtres.',missing:'Netto bloque la lecture automatique ; non inclus.'}
};
const wo=()=>WEEKLY_OFFER_COPY[S.lang]||WEEKLY_OFFER_COPY.tr;
const woDate=iso=>{const [y,m,d]=String(iso).split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(LOCALE[S.lang],{weekday:'long',day:'numeric',month:'long'})};
const woSafeUrl=u=>/^https:\/\//.test(String(u||''))?u:'';
const woFallback=o=>PRODUCT_PHOTOS[o.photoKey]?.path||currentCardPhoto(o).path;

const apiLoadCurrentOffers=loadCurrentOffers;
loadCurrentOffers=async function(force=false){
 if(currentOffers.busy)return;
 if(!force&&currentOffers.result&&Date.now()-currentOffers.checked<300000){renderCurrentOffers();return}
 const request=++currentOffers.request;currentOffers.busy=true;
 let data=null;
 try{const r=await fetch('data/offers.json',{cache:'no-cache',signal:AbortSignal.timeout(20000)});if(r.ok)data=await r.json()}catch{}
 if(request!==currentOffers.request)return;
 currentOffers.busy=false;
 if(data&&Array.isArray(data.offers)){currentOffers.result=data;currentOffers.checked=Date.now();if(S.view==='offers')renderCurrentOffers();return}
 return apiLoadCurrentOffers(force);
};

renderCurrentOffers=function(){
 const root=$('#currentOffers');if(root)root.style.display='none';
 for(const id of ['estimateCatalogLabel','estimateCatalogNote'])if($('#'+id))$('#'+id).style.display='none';
 const grid=$('#offerBody .offer');if(!grid)return;
 grid.querySelectorAll('.current-merged').forEach(el=>el.remove());
 const data=currentOffers.result;if(!data)return;
 const t=wo(),today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}),q=(S.offerSearch||'').toLocaleLowerCase('de');
 const group=o=>o.group||productGroup(offerPhotoKeys.find(([re])=>re.test(o.title))?.[1]||'broccoli');
 const rows=(data.offers||[]).filter(o=>o.validTo>=today&&(S.mk==='all'||S.mk===o.market)&&!S.nearOnly)
  .filter(o=>!q||o.title.toLocaleLowerCase('de').includes(q))
  .filter(o=>!S.offerCategory||S.offerCategory==='all'||group(o)===S.offerCategory)
  .sort((a,b)=>(a.validFrom>today)-(b.validFrom>today)||a.price-b.price);
 const leaflets=(data.leaflets||[]).filter(l=>l.validTo>=today&&(S.mk==='all'||S.mk===l.market)&&!S.nearOnly&&!q&&(!S.offerCategory||S.offerCategory==='all'));
 const checked=data.checkedAt?new Date(data.checkedAt).toLocaleDateString(LOCALE[S.lang],{day:'2-digit',month:'2-digit',year:'numeric'}):'';
 const card=o=>{const img=woSafeUrl(o.image),url=woSafeUrl(o.url),upcoming=o.validFrom>today;
  return `<article class="oc current-merged wo-card">${o.regularPrice&&o.regularPrice>o.price?`<span class="sale" style="z-index:2">−${Math.round((1-o.price/o.regularPrice)*100)} %</span>`:''}<div class="em"><img src="${esc(img||woFallback(o))}" data-fallback="${esc(woFallback(o))}" alt="${esc(o.title)}" loading="lazy" referrerpolicy="no-referrer"></div>${mk(o.market)}<b>${esc(o.title)}</b><div class="price">${eur(o.price)}${o.regularPrice&&o.regularPrice>o.price?` <s class="wo-was">${eur(o.regularPrice)}</s>`:''}</div><div class="unit">${esc(o.unit||'')}</div>${o.priceType==='loyalty'?`<div class="wo-app">${t.app}</div>`:''}${o.deposit?`<div class="unit">+ ${eur(o.deposit)} ${t.deposit}</div>`:''}<div class="wo-dates ${upcoming?'soon':''}">${upcoming?t.from(woDate(o.validFrom)):t.until(woDate(o.validTo))}</div>${url?`<a class="btn ghost small" href="${esc(url)}" target="_blank" rel="noopener">${t.source}</a>`:''}</article>`};
 const leafletCard=l=>`<article class="oc current-merged wo-card wo-leaflet">${mk(l.market)}<b>${t.leaflet}</b><div class="wo-dates">${woDate(l.validFrom)} – ${woDate(l.validTo)}</div><p class="unit">${t.leafletNote}</p>${woSafeUrl(l.url)?`<a class="btn pri small" href="${esc(l.url)}" target="_blank" rel="noopener">${t.open} ↗</a>`:''}</article>`;
 const head=`<div class="current-merged wo-head"><b>${t.head}</b><small>${t.updated(checked)} · ${t.note}</small>${(data.sources||[]).some(s=>s.market==='netto'&&!s.ok)&&(S.mk==='all'||S.mk==='netto')?`<small>${t.missing}</small>`:''}${!rows.length&&!leaflets.length?`<small>${t.none}</small>`:''}</div>`;
 grid.insertAdjacentHTML('afterbegin',head+rows.map(card).join('')+leaflets.map(leafletCard).join(''));
 grid.querySelectorAll('.wo-card img[data-fallback]').forEach(img=>img.addEventListener('error',()=>{if(img.src.endsWith(img.dataset.fallback))return;img.src=img.dataset.fallback;img.closest('.em')?.classList.add('wo-fb')},{once:true}));
};
