/* =====================================================================
   FitSepet – js/main.js   (Başlangıç)
   Sayfa açılınca: dili uygula, ana sayfayı çiz,
   "Yeni" penceresini daha önce görülmediyse bir kez göster.
   ===================================================================== */
applyLang();


/* PWA: Service Worker'ı sadece gerçek bir web sunucusunda kaydet (GitHub Pages vb.). Claude önizlemesinde atlanır. */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!location.hostname.includes('claude'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

// Activate a repaired cache without requiring the user to clear site data.
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){
  let refreshing=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}});
}
