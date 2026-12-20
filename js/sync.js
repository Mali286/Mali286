/* Cross-device sync through the signed-in Supabase account (table fs_sync, see supabase/sync.sql).
   Everything the app keeps under "fs2_*" in localStorage is synced, except caches and items
   that only make sense on one device. Per key, the newest change wins.
   Changes are found by comparing each value with the last synced one, so a value that is
   only re-saved unchanged never overwrites a newer value from another phone. */
(function(){
const PREFIX='fs2_',META_KEY='fs-sync-meta';
const SKIP=k=>k.startsWith('fs2_img_')||k==='fs2_posts'||k==='fs2_sharedListConnection';
const cfg=window.FITSEPET_BACKEND||{};
const communityOn=!!cfg.community;

const COPY={
 tr:{title:'Telefonlar arası senkronizasyon',intro:'E-postanla giriş yap; kayıtların bu hesaba bağlı tüm cihazlarda aynı olur. Her cihazda aynı e-postayla giriş yapman yeterli.',on:'Senkronizasyon açık',synced:'Son eşitleme',never:'henüz eşitlenmedi',now:'Şimdi eşitle',busy:'Eşitleniyor…',fail:'Eşitlenemedi. İnternet bağlantını kontrol et; değişikliklerin bu cihazda duruyor ve sonra gönderilecek.',updated:'Diğer cihazdaki değişiklikler alındı.',ago:s=>s<60?'az önce':s<3600?Math.floor(s/60)+' dk önce':Math.floor(s/3600)+' sa önce',chooseTitle:'Hangi veriler kullanılsın?',choose:'Bu hesapta başka bir cihazdan kaydedilmiş veriler var, bu cihazda da kayıtlar var.',useRemote:'Hesaptakileri kullan',useLocal:'Bu cihazdakileri kullan',chooseNote:'Seçmediğin taraf, önce bu cihaza yedek dosyası olarak indirilir.',off:'Senkronizasyon henüz kurulmadı.'},
 de:{title:'Sync zwischen Geräten',intro:'Melde dich mit deiner E-Mail an; deine Einträge sind dann auf allen Geräten mit diesem Konto gleich. Melde dich einfach auf jedem Gerät mit derselben E-Mail an.',on:'Sync aktiv',synced:'Zuletzt synchronisiert',never:'noch nicht synchronisiert',now:'Jetzt synchronisieren',busy:'Wird synchronisiert…',fail:'Sync fehlgeschlagen. Prüfe deine Internetverbindung; deine Änderungen bleiben auf diesem Gerät und werden später gesendet.',updated:'Änderungen vom anderen Gerät übernommen.',ago:s=>s<60?'gerade eben':s<3600?'vor '+Math.floor(s/60)+' Min.':'vor '+Math.floor(s/3600)+' Std.',chooseTitle:'Welche Daten verwenden?',choose:'In diesem Konto gibt es schon Daten von einem anderen Gerät, und auf diesem Gerät gibt es ebenfalls Einträge.',useRemote:'Daten aus dem Konto',useLocal:'Daten dieses Geräts',chooseNote:'Die nicht gewählte Seite wird vorher als Sicherungsdatei auf dieses Gerät heruntergeladen.',off:'Sync ist noch nicht eingerichtet.'},
 en:{title:'Sync between phones',intro:'Sign in with your e-mail and your entries stay the same on every device with this account. Just sign in with the same e-mail on each device.',on:'Sync is on',synced:'Last synced',never:'not synced yet',now:'Sync now',busy:'Syncing…',fail:'Sync failed. Check your connection; your changes stay on this device and will be sent later.',updated:'Changes from your other device were loaded.',ago:s=>s<60?'just now':s<3600?Math.floor(s/60)+' min ago':Math.floor(s/3600)+' h ago',chooseTitle:'Which data should be used?',choose:'This account already has data from another device, and this device has entries too.',useRemote:'Use the account’s data',useLocal:'Use this device’s data',chooseNote:'The side you don’t choose is first downloaded to this device as a backup file.',off:'Sync is not set up yet.'},
 fr:{title:'Synchronisation entre téléphones',intro:'Connecte-toi avec ton e-mail : tes entrées sont identiques sur tous les appareils liés à ce compte. Connecte-toi simplement avec le même e-mail sur chaque appareil.',on:'Synchronisation active',synced:'Dernière synchro',never:'pas encore synchronisé',now:'Synchroniser',busy:'Synchronisation…',fail:'Échec de la synchro. Vérifie ta connexion ; tes modifications restent sur cet appareil et seront envoyées plus tard.',updated:'Modifications de l’autre appareil chargées.',ago:s=>s<60?'à l’instant':s<3600?'il y a '+Math.floor(s/60)+' min':'il y a '+Math.floor(s/3600)+' h',chooseTitle:'Quelles données utiliser ?',choose:'Ce compte contient déjà des données d’un autre appareil, et cet appareil a aussi des entrées.',useRemote:'Données du compte',useLocal:'Données de cet appareil',chooseNote:'Le côté non choisi est d’abord téléchargé sur cet appareil comme fichier de sauvegarde.',off:'La synchronisation n’est pas encore configurée.'}};
const t=()=>COPY[(typeof S!=='undefined'&&S.lang)||'tr']||COPY.en;

/* ---------- local bookkeeping ---------- */
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+':'+s.length}
function readMeta(){try{return JSON.parse(localStorage.getItem(META_KEY))||{}}catch(e){return {}}}
function writeMeta(m){try{localStorage.setItem(META_KEY,JSON.stringify(m))}catch(e){}}
function localKeys(){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIX)&&!SKIP(k))out.push(k)}return out}
/* Mark keys whose value changed since the last look with the current time. */
function scan(meta){
  meta.h=meta.h||{};meta.t=meta.t||{};let changed=false;const now=Date.now();
  for(const k of localKeys()){const v=localStorage.getItem(k),h=hash(v);if(meta.h[k]!==h){meta.h[k]=h;meta.t[k]=now;changed=true}}
  return changed;
}
function patchFor(meta,since){const p={};for(const k of localKeys()){const tk=meta.t[k]||0;if(tk>since)p[k]={v:localStorage.getItem(k),t:tk}}return p}
/* Write newer remote values; returns true if anything on this device changed. */
function applyRemote(meta,remote){
  let changed=false;
  for(const [k,e] of Object.entries(remote||{})){
    if(!k.startsWith(PREFIX)||SKIP(k)||!e||typeof e.v!=='string')continue;
    const lt=meta.t[k]||0;
    if(e.t>lt||(lt===0&&localStorage.getItem(k)===null)){
      if(localStorage.getItem(k)!==e.v){try{localStorage.setItem(k,e.v)}catch(err){continue}changed=true}
      meta.t[k]=e.t;meta.h[k]=hash(e.v);
    }
  }
  return changed;
}

/* ---------- server ---------- */
const client=()=>typeof social!=='undefined'&&social.client;
const uid=()=>typeof social!=='undefined'&&social.user?social.user.id:null;
let busy=false,again=false,timer=null,needsReload=false,status={state:'idle',at:0};
async function fetchRemote(){const r=await client().from('fs_sync').select('data').eq('user_id',uid()).maybeSingle();if(r.error)throw r.error;return r.data?r.data.data:null}
async function merge(patch){const r=await client().rpc('fs_sync_merge',{patch});if(r.error)throw r.error;return r.data||{}}

function downloadBackup(data,label){
  const json=JSON.stringify({app:'fitsepet',format:1,createdAt:new Date().toISOString(),note:label,data});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  a.download='fitsepet-yedek-'+label+'-'+new Date().toLocaleDateString('sv-SE')+'.json';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
function chooseSide(){
  return new Promise(resolve=>{
    const c=t();openSheet(`<div class="sync-choose"><h2>${esc(c.chooseTitle)}</h2><p>${esc(c.choose)}</p><div class="backup-actions"><button class="btn pri" data-sync-side="remote">${esc(c.useRemote)}</button><button class="btn ghost" data-sync-side="local">${esc(c.useLocal)}</button></div><p class="social-meta">${esc(c.chooseNote)}</p></div>`);
    document.querySelectorAll('[data-sync-side]').forEach(b=>b.onclick=()=>{closeSheet();resolve(b.dataset.syncSide)});
  });
}
function localSnapshot(){const d={};for(const k of localKeys())d[k]=localStorage.getItem(k);return d}
function meaningful(snapshot){return Object.entries(snapshot).some(([k,v])=>k!=='fs2_lang'&&k!=='fs2_nearOnly'&&!['[]','{}','null','""','false'].includes(v))}

function done(meta,at){meta.pushed=at;meta.last=Date.now();writeMeta(meta)}
/* First sync of this account on this device. */
async function firstSync(meta){
  const id=uid(),remote=await fetchRemote();
  const remoteHas=remote&&Object.keys(remote).length>0,local=localSnapshot();
  meta.h={};meta.t={};meta.user=id;
  if(remoteHas&&meaningful(local)){
    const side=await chooseSide();
    if(side==='remote'){downloadBackup(local,'bu-cihaz');for(const k of localKeys())localStorage.removeItem(k);applyRemote(meta,remote);scan(meta);done(meta,Date.now());return true}
    downloadBackup(Object.fromEntries(Object.entries(remote).map(([k,e])=>[k,e.v])),'hesap');
  }else if(remoteHas){
    const changed=applyRemote(meta,remote),at=Date.now();scan(meta);writeMeta(meta);
    await merge(patchFor(meta,0));done(meta,at);return changed;
  }
  const at=Date.now();scan(meta);for(const k of localKeys())meta.t[k]=at;writeMeta(meta);
  const merged=await merge(patchFor(meta,0));const changed=applyRemote(meta,merged);done(meta,at);return changed;
}

/* Normal sync: send local changes, take newer remote ones. reloadOk: may reload the page to show them. */
async function syncNow(reloadOk){
  if(!client()||!uid())return;
  if(busy){again=true;return}
  busy=true;status={state:'busy',at:status.at};paint();
  try{
    let meta=readMeta(),changed;
    if(meta.user!==uid())changed=await firstSync(meta);
    else{
      const at=Date.now();scan(meta);writeMeta(meta);
      const remote=await merge(patchFor(meta,meta.pushed||0));
      meta=readMeta();scan(meta);
      changed=applyRemote(meta,remote);
      done(meta,at);
    }
    status={state:'ok',at:Date.now()};
    if(changed){try{sessionStorage.setItem('fs-sync-updated','1')}catch(e){}if(reloadOk!==false){location.reload();return}needsReload=true}
  }catch(e){status={state:'fail',at:status.at};console.warn('sync',e&&e.message)}
  finally{busy=false;paint();if(again){again=false;schedule(2000)}}
}
function schedule(ms){clearTimeout(timer);timer=setTimeout(()=>syncNow(true),ms)}

/* ---------- hooks ---------- */
/* Any save goes through store.set: sync a moment after the last one. */
const innerSet=store.set;
store.set=function(k,v){const ok=innerSet.apply(this,arguments);if(uid())schedule(1500);return ok};
/* Some writes bypass the outer store.set (cooking state); a periodic scan catches them. */
setInterval(()=>{if(!uid()||busy)return;const m=readMeta();if(m.user===uid()&&scan(m)){writeMeta(m);schedule(500)}},15000);
document.addEventListener('visibilitychange',()=>{if(!uid())return;if(document.visibilityState==='visible'){if(needsReload){location.reload();return}syncNow(true)}else{const m=readMeta();if(m.user===uid()&&scan(m)){writeMeta(m);syncNow(false)}}});
window.addEventListener('online',()=>{if(uid())syncNow(true)});

/* The old account sync (lifestyle.js) replaced local data on sign-in and synced only four
   items; this module takes over. */
loadPersonalAccount=async function(){if(uid())syncNow(true)};

/* Keep the shared feed local until its server tables exist. */
if(!communityOn){
  socialLoad=async function(){};
  const baseRenderFeed=renderFeed;
  renderFeed=function(){
    const c=social.client,u=social.user;social.client=null;social.user=null;
    try{baseRenderFeed.apply(this,arguments)}finally{social.client=c;social.user=u}
    document.querySelectorAll('#feedBody .social-auth,#feedBody [data-social="refresh"]').forEach(el=>el.remove());
  };
}

/* ---------- profile sheet ---------- */
function paint(){
  const el=document.getElementById('syncStatus');if(!el)return;const c=t();
  const last=readMeta().last||status.at;
  el.textContent=status.state==='busy'?c.busy:status.state==='fail'?c.fail:c.on+' · '+c.synced+': '+(last?c.ago(Math.round((Date.now()-last)/1000)):c.never);
  el.classList.toggle('sync-fail',status.state==='fail');
}
/* layout-refresh.js removed the sign-in block from the profile sheet; sync needs it back. */
function ensureAuthBox(){
  if(document.getElementById('accountAuth'))return;
  const form=document.getElementById('lifeProfile');if(!form)return;
  const box=document.createElement('div');box.id='accountAuth';
  if(social.user){
    box.innerHTML='<p class="sync-email"></p><button type="button" class="btn ghost small" data-sync-logout></button>';
    box.querySelector('.sync-email').textContent=social.user.email||'';box.querySelector('[data-sync-logout]').textContent=sc().logout;
    box.querySelector('[data-sync-logout]').onclick=async()=>{try{await social.client.auth.signOut()}catch(e){}openAccount()};
  }else box.innerHTML=socialAuthMarkup();
  form.before(box);if(!social.user)bindSocialAuth();
}
function decorate(){
  ensureAuthBox();
  const box=document.getElementById('accountAuth');if(!box||box.querySelector('.sync-head'))return;const c=t();
  const head=document.createElement('div');head.className='sync-head';
  head.innerHTML='<h3></h3><p class="social-meta"></p>';head.querySelector('h3').textContent=c.title;
  head.querySelector('p').textContent=client()?c.intro:c.off;box.prepend(head);
  const authTitle=box.querySelector('.social-auth h4');if(authTitle)authTitle.remove();
  const authIntro=box.querySelector('.social-auth > p');if(authIntro)authIntro.remove();
  if(uid()){
    const s=document.createElement('div');s.className='sync-state';
    s.innerHTML='<p id="syncStatus" role="status"></p><button type="button" class="btn ghost small" data-sync-now></button>';
    s.querySelector('[data-sync-now]').textContent=c.now;s.querySelector('[data-sync-now]').onclick=()=>syncNow(true);
    box.appendChild(s);paint();
  }
}
const baseOpenAccount=openAccount;
openAccount=function(){baseOpenAccount.apply(this,arguments);decorate()};
const baseRefreshAuth=refreshSocialAuth;
refreshSocialAuth=function(){baseRefreshAuth.apply(this,arguments);decorate()};
setInterval(paint,30000);

/* After a reload caused by sync, say so once. */
try{if(sessionStorage.getItem('fs-sync-updated')){sessionStorage.removeItem('fs-sync-updated');setTimeout(()=>toast(t().updated),800)}}catch(e){}
window.fitsepetSync={now:()=>syncNow(true),status:()=>({...status,meta:readMeta()})};
})();
