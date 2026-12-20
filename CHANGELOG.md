# FitSepet – değişiklikler

## v8.30
**Telefonlar arası senkronizasyon** (`js/sync.js`, `supabase/sync.sql`, `js/backend-config.js`)
- Profil ekranında e-posta koduyla giriş; aynı e-postayla giriş yapılan tüm cihazlarda kayıtlar (öğünler, profil, liste, planlar, kendi tarifler, dolap…) aynı.
- Her veri için en yeni değişiklik kazanır; yalnızca gerçekten değişen veriler gönderilir. Uygulama açılınca ve öne gelince eşitler; internet yoksa değişiklikler cihazda kalır, sonra gönderilir.
- Kendi kayıtları olan bir cihazla ilk girişte hangi verilerin kullanılacağı sorulur; seçilmeyen taraf önce yedek dosyası olarak indirilir. Çıkış yapınca cihazdaki veriler silinmez.
- Eski hesap eşitlemesi (yalnızca 4 veri, girişte cihaz verisini siliyordu) devre dışı. Ortak Feed sunucu tabloları kurulana kadar yerel kalır.
- Kurulum: `supabase/README.md`.

**Yedekleme** (`js/backup.js`): profil ekranından yedek indir / geri yükle.
**iPhone**: ana ekran ikonu, iOS etiketleri ve tek seferlik "Ana Ekrana Ekle" ipucu (`js/install-hint.js`).
**Teklifler** artık her gün kontrol ediliyor.

## v8.29
**30 yeni tarif** (`js/recipes-more.js`)
- 12 Türk mutfağı (biberli tavuk sote, kıymalı ıspanak, etli kırmızı fasulye, tavuk şiş, ezogelin, çılbır, köfte & piyaz, tavuklu bulgur pilavı, fırında mücver, ıspanaklı yumurta, nohutlu kısır, terbiyeli tavuk çorbası) ve 18 dünya mutfağı tarifi. Tamamı 4 dilde, mevcut malzeme kataloğuyla hesaplanıyor.
- Yeni tariflerin çoğunda Wikimedia Commons'tan gerçek yemek fotoğrafı var (yazar ve lisans `js/photos.js` içinde). Uygun fotoğraf bulunamayan birkaç tarif ana malzemenin fotoğrafını gösterir ve tarif ekranında "Malzeme fotoğrafı" diye belirtilir.

**Resimler**
- Ton balıklı makarna (r3): manzaranın öne çıktığı fotoğraf yerine yakın plan "Spaghetti al tonno".
- Kıymalı bezelye (r22) artık kendi "Etli bezelye" fotoğrafını kullanıyor; keema matar (w9) fotoğrafındaki yazı kırpıldı.

## v8.28
**Haftalık market teklifleri** (`scripts/fetch-offers.mjs`, `.github/workflows/weekly-offers.yml`, `js/weekly-offers.js`)
- Her pazartesi 04:17 UTC'de GitHub Actions ALDI Nord ve PENNY'nin herkese açık teklif sayfalarını okur, gıda tekliflerini `data/offers.json` dosyasına yazar ve kaydeder. Elle çalıştırmak için: Actions → "Weekly offers" → "Run workflow".
- Lidl'ın gıda fiyatları yalnızca broşür görsellerinde; uygulama güncel Lidl broşürünün bağlantısını ve tarihlerini gösterir.
- Netto otomatik istekleri engelliyor; bu yüzden listede yok (uygulamada belirtiliyor).
- Market sekmesinde teklifler market fotoğrafı, eski/yeni fiyat, indirim oranı, geçerlilik tarihleri ve market bağlantısıyla gösterilir; kategori, market ve arama filtreleri çalışır.
- Service worker `data/` dosyalarını önce ağdan alır, çevrimdışıyken önbellekten gösterir.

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
