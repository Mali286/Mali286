/* iPhone/iPad Safari has no install prompt: show a one-time, dismissible hint
   explaining "Share → Add to Home Screen". Hidden once installed or dismissed. */
(function(){
  var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var standalone=window.navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  var safari=/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  try{if(!ios||standalone||localStorage.getItem('fs-install-hint')==='1')return}catch(e){return}
  var T={
    tr:['FitSepet\u2019i ana ekrana ekle','Alttaki Paylaş düğmesine dokun, sonra “Ana Ekrana Ekle”yi seç. Uygulama gibi açılır ve internetsiz de çalışır.','Safari’de aç, sonra Paylaş → “Ana Ekrana Ekle”.','Tamam'],
    de:['FitSepet zum Home-Bildschirm hinzufügen','Tippe unten auf Teilen und wähle „Zum Home-Bildschirm“. Die App öffnet sich dann wie eine App und funktioniert auch offline.','In Safari öffnen, dann Teilen → „Zum Home-Bildschirm“.','OK'],
    en:['Add FitSepet to your Home Screen','Tap the Share button below, then choose “Add to Home Screen”. It opens like an app and works offline.','Open in Safari, then Share → “Add to Home Screen”.','Got it'],
    fr:['Ajouter FitSepet à l’écran d’accueil','Touche le bouton Partager en bas, puis « Sur l’écran d’accueil ». Elle s’ouvre comme une app et fonctionne hors ligne.','Ouvre dans Safari, puis Partager → « Sur l’écran d’accueil ».','OK']};
  setTimeout(function(){
    var lang=(typeof S!=='undefined'&&S.lang)||'tr',t=T[lang]||T.en,box=document.createElement('div');
    box.className='install-hint';box.setAttribute('role','dialog');box.setAttribute('aria-label',t[0]);
    box.innerHTML='<img src="img/apple-touch-icon.png" alt=""><div><b></b><p></p></div><button type="button"></button>';
    box.querySelector('b').textContent=t[0];box.querySelector('p').textContent=safari?t[1]:t[2];box.querySelector('button').textContent=t[3];
    box.querySelector('button').onclick=function(){try{localStorage.setItem('fs-install-hint','1')}catch(e){}box.remove()};
    document.body.appendChild(box);
  },2500);
})();
