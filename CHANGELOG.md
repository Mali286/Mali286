# FitSepet – değişiklikler

## v8.27
**Haftalık analiz** (`js/weekly-insights.js`)
- "Son 7 günün" grafiği yeniden ana sayfada (bugün yediklerin altında), "Daha fazla" bölümünden çıkarıldı.
- Grafiğin altında "Haftalık analiz": kayıtlı gün sayısı, kayıtlı günlerde ortalama protein ve hedefe oranı, günlük açık ve açığı kapatacak tarif önerisi (tıklanınca tarif açılır), en iyi gün, son 3 günün eğilimi, kayıtsız günler, ortalama kalori. 4 dilde.
- Grafikteki "Ø" rozeti artık "7 gün ort." diye etiketli (kayıtsız günleri 0 sayar); hedef etiketi grafiğin içinden rozete taşındı, hedef çizgisi çubukların arkasında.

## v8.26
**Dil (TR/DE/EN/FR)**
- Tarifler: "Kochen / Trinken / Rezept erstellen" butonları, mutfak, içecek ve sıralama filtreleri artık seçili dilde (`js/layout-refresh.js`).
- Feed sekmeleri (Keşfet / Arkadaşlar / Paylaşımlarım) seçili dilde (`js/layout-refresh.js`).
- Tarif oluşturma ekranında Türkçe metin "KI" yerine "yapay zekâ" kullanıyor (`js/recipe-create.js`, yeni `aiTag` anahtarı).
- İçecek adımları ve "Tarifini uyarla", "Porsiyonlar", "Proteinini tamamla" ekranlarında "Türkçe / English" karışık etiketler kaldırıldı (`js/lifestyle.js`, `drinkSteps`, `lw`).
- Türkçede süre "dk" olarak gösteriliyor (`L().min`).

**Ana sayfa**
- Sıra: karşılama → bugünkü protein → öğün ekle → bugün ne yesem → bugün yediklerin.
- Haftalık plan, yakındaki marketler, son 7 gün, mutfak araçları ve market teklifleri kapalı başlayan "Daha fazla" bölümünde (`#homeMore`, açık/kapalı durumu hatırlanır).
- Telefonda karşılama alanı kısaldı; masaüstünde öneriler tam genişlikte, 7 günlük grafik en fazla 220 px yüksekliğinde (`css/editorial.css` sonu).

**Hız**
- Fotoğraflar gösterildikleri boyuta küçültüldü ve yeniden sıkıştırıldı (14,2 MB → 5,7 MB; dosya adları aynı).
- Kullanılmayan Leaflet harita kütüphanesi kaldırıldı.
- Supabase yalnızca topluluk sunucusu yapılandırılmışsa yükleniyor (`loadSupabase` in `js/community.js`).
- Service worker ilk ziyarette yalnızca uygulama çekirdeğini önbelleğe alıyor; fotoğraflar görüntülendikçe önbelleğe giriyor.
- İlk açılışta indirilen veri: ~14,8 MB → ~1,1 MB.
