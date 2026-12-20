/* Backup & restore of everything the app keeps in this browser (localStorage keys "fs2_*":
   profile, food log, plans, lists, own recipes, pantry …). Photos/videos of kitchen posts
   (IndexedDB) are not included. Nothing leaves the device unless the user shares the file. */
(function(){
const PREFIX='fs2_',META='fs-last-backup';
const C={
 tr:{title:'Verilerini yedekle',info:'Kayıtların yalnızca bu cihazdaki tarayıcıda duruyor. Telefon değişirse ya da tarayıcı verileri silinirse kaybolur. Ara sıra yedek dosyası indir; yeni cihazda “Yedeği geri yükle” ile geri al.',save:'Yedek indir',load:'Yedeği geri yükle',last:'Son yedek',never:'Henüz yedek yok',days:n=>n===0?'bugün':n+' gün önce',confirm:'Bu cihazdaki kayıtlar yedektekilerle değiştirilecek. Devam edilsin mi?',ok:'Yedek geri yüklendi.',bad:'Bu dosya FitSepet yedeği değil.',media:'Mutfak paylaşımlarındaki fotoğraf ve videolar yedeğe dahil değil.'},
 de:{title:'Daten sichern',info:'Deine Einträge liegen nur in diesem Browser auf diesem Gerät. Bei Gerätewechsel oder gelöschten Browserdaten gehen sie verloren. Lade ab und zu eine Sicherung herunter und stelle sie auf dem neuen Gerät wieder her.',save:'Sicherung herunterladen',load:'Sicherung wiederherstellen',last:'Letzte Sicherung',never:'Noch keine Sicherung',days:n=>n===0?'heute':'vor '+n+' Tagen',confirm:'Die Einträge auf diesem Gerät werden durch die Sicherung ersetzt. Fortfahren?',ok:'Sicherung wiederhergestellt.',bad:'Diese Datei ist keine FitSepet-Sicherung.',media:'Fotos und Videos aus Küchen-Beiträgen sind nicht enthalten.'},
 en:{title:'Back up your data',info:'Your entries are stored only in this browser on this device. They are lost if you change phones or clear browser data. Download a backup now and then, and restore it on a new device.',save:'Download backup',load:'Restore backup',last:'Last backup',never:'No backup yet',days:n=>n===0?'today':n+' days ago',confirm:'Entries on this device will be replaced by the backup. Continue?',ok:'Backup restored.',bad:'This file is not a FitSepet backup.',media:'Photos and videos from kitchen posts are not included.'},
 fr:{title:'Sauvegarder tes données',info:'Tes entrées sont enregistrées uniquement dans ce navigateur sur cet appareil. Elles sont perdues si tu changes de téléphone ou effaces les données du navigateur. Télécharge une sauvegarde de temps en temps et restaure-la sur le nouvel appareil.',save:'Télécharger la sauvegarde',load:'Restaurer une sauvegarde',last:'Dernière sauvegarde',never:'Pas encore de sauvegarde',days:n=>n===0?'aujourd’hui':'il y a '+n+' jours',confirm:'Les entrées de cet appareil seront remplacées par la sauvegarde. Continuer ?',ok:'Sauvegarde restaurée.',bad:'Ce fichier n’est pas une sauvegarde FitSepet.',media:'Les photos et vidéos des publications cuisine ne sont pas incluses.'}};
const bc=()=>C[(typeof S!=='undefined'&&S.lang)||'tr']||C.en;

function collect(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIX))data[k]=localStorage.getItem(k)}return data}
async function download(){
  const day=new Date().toLocaleDateString('sv-SE');
  const json=JSON.stringify({app:'fitsepet',format:1,createdAt:new Date().toISOString(),data:collect()});
  const name='fitsepet-yedek-'+day+'.json',file=new File([json],name,{type:'application/json'});
  try{localStorage.setItem(META,String(Date.now()))}catch(e){}
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/.test(navigator.userAgent)){
    try{await navigator.share({files:[file],title:name});refresh();return}catch(e){if(e&&e.name==='AbortError')return}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);refresh();
}
function restore(file){
  const t=bc();if(!file)return;if(file.size>8*1024*1024){alert(t.bad);return}
  file.text().then(txt=>{
    let b;try{b=JSON.parse(txt)}catch(e){alert(t.bad);return}
    if(!b||b.app!=='fitsepet'||typeof b.data!=='object'||!b.data){alert(t.bad);return}
    const entries=Object.entries(b.data).filter(([k,v])=>typeof k==='string'&&k.startsWith(PREFIX)&&typeof v==='string');
    if(!entries.length){alert(t.bad);return}
    if(!confirm(t.confirm))return;
    Object.keys(collect()).forEach(k=>localStorage.removeItem(k));
    entries.forEach(([k,v])=>localStorage.setItem(k,v));
    alert(t.ok);location.reload();
  });
}
function lastText(){const t=bc();const v=+localStorage.getItem(META)||0;if(!v)return t.never;return t.last+': '+t.days(Math.floor((Date.now()-v)/864e5))}
function refresh(){const el=document.getElementById('backupLast');if(el)el.textContent=lastText()}
function section(){
  const t=bc(),box=document.createElement('section');box.className='backup-box';
  box.innerHTML='<h3></h3><p class="social-meta backup-info"></p><p class="backup-last" id="backupLast"></p><div class="backup-actions"><button type="button" class="btn pri" data-b="save"></button><label class="btn ghost backup-load"><span></span><input type="file" accept="application/json,.json" hidden></label></div><p class="social-meta backup-media"></p>';
  box.querySelector('h3').textContent=t.title;box.querySelector('.backup-info').textContent=t.info;
  box.querySelector('[data-b=save]').textContent=t.save;box.querySelector('.backup-load span').textContent=t.load;
  box.querySelector('.backup-media').textContent=t.media;
  box.querySelector('[data-b=save]').onclick=download;
  box.querySelector('input').onchange=e=>restore(e.target.files[0]);
  return box;
}
const baseOpenAccount=openAccount;
openAccount=function(){baseOpenAccount.apply(this,arguments);const form=document.getElementById('lifeProfile');if(form&&!document.querySelector('.backup-box')){form.after(section());refresh()}};
/* Ask the browser to keep this site's storage even when space runs low. */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()})}catch(e){}
})();
