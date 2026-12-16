# FitSepet v8.4 — besin değerleri ve yenilebilir miktar

Kontrol: 17 Kasım 2026. Besin değerleri belirli bir ambalaj/barkodla eşleşmedikçe marka etiketinin birebir doğrulaması sayılmaz. Market fiyatlarının çoğu hâlâ tahminidir; Diğer eski kaynaklı fiyatların güncelliği doğrulanmadığından bunların ✓ işareti kaldırılmıştır. Kontrol edilen ALDI Süd örneklerinde Skyr 1,29 €, quark 1,19 €, süt 0,85 € olarak güncellenmiştir; mağaza ve tarih farklılıkları geçerlidir.

## Doğrulanmış etiket referansları

| Referans ürün | Protein | Kalori | Yağ | Karbonhidrat | Temel |
|---|---:|---:|---:|---:|---|
| MILSANI Skyr Natur | 11 g | 64 kcal | 0,2 g | 3,9 g | 100 g |
| MILSANI Speisequark Magerstufe | 12,2 g | 70 kcal | 0,3 g | 3,9 g | 100 g |
| MILSANI H-Milch 1,5 % | 3,4 g | 47 kcal | 1,5 g | 4,9 g | 100 ml |
| KING’S CROWN Kichererbsen | 6,6 g | 120 kcal | 2 g | 16,2 g | 100 g süzülmüş |

Kaynaklar:
- https://www.aldi-sued.de/produkt/milsani-skyr-500-g-000000000000203092
- https://www.aldi-sued.de/produkt/milsani-speisequark-magerstufe-500-g-0-3-000000000000558481
- https://www.aldi-sued.de/produkt/milsani-h-milch-1-5-haltbare-fettarme-milch-1-l-000000000000329344
- https://www.aldi-sued.de/produkt/king-s-crown-kichererbsen-265-g-000000000000276145

Bu etiketler ALDI Süd'ün eşleşen örnek ürün satırlarında ürün etiketi olarak gösterilir. Diğer marketlerin Skyr/quark/süt satırlarında ve tarif hesabında aynı değerler **etiket referansı** olarak kullanılır; bunlar diğer markaların doğrulanmış değerleri değildir. Referans ürünün kendisi de tedarikçi değişimine bağlı olarak farklılaşabilir; satın alınan ürünün etiketi önceliklidir.

## Diğer besinler

Genel USDA SR28 gıda referansları kullanılır. Kaynak NDB kodları js/data.js içinde, resmi veriyle karşılaştırılan protein değerleri tests/fixtures/usda-protein.json içindedir. 32 özgün USDA kaydının protein ve temel makro değerleri resmi indirmeyle eşleştirildi; Skyr ve süt için eski benzer-gıda referansları artık yukarıdaki etiket referanslarıyla değiştirilmiştir.

Resmi kaynak: https://fdc.nal.usda.gov/download-datasets/

## Gramaj ve hesaplama

Tarif miktarları yenilebilir gramdır: et çiğ, tahıllar/mercimek kuru, konserve ürünler süzülmüş olarak hesaplanır. Tarifler pişince alınan/verilen su, toplam proteini aynı tarif içinde değiştirmeden gram başına yoğunluğu değiştirir; fotoğraf hesabında toplam pişmiş ağırlık ayrıca doğrulanır.

- Nohut: 400 g kutu, ALDI Süd örneğinde 265 g süzülmüş ürün içerir. Diğer marketler için 265 g yalnızca açıkça işaretlenmiş referans varsayımıdır. ALDI Süd satırında 265 × 6,6 / 100 = **17,49 g protein/kutu**. 0,59 € tahmini fiyatla ≈29,64 g protein/€; gerçek fiyat doğrulanmış değildir.
- Ton balığı ve fasulye rehber miktarları sırasıyla 150 g ve 250 g **süzülmüş referans miktarlarıdır**. Mağazaya özgü ambalaj doğrulaması bulunmadığından tahmin olarak gösterilir.
- Yumurta: 600 g kabuklu varsayımsal 10'lu paket için USDA'nın %12 kabuk/refüze oranı kullanılarak ≈528 g yenilebilir kısım alınır. Bu paketin kesin gramajı değildir.
- Muz: USDA'nın %36 kabuk/refüze oranıyla 1 kg kabuklu üründen ≈640 g yenilebilir kısım varsayılır.
- Süt: etiket 100 ml temellidir. Tariflerde gram kullanıldığı için yaklaşık 1,03 g/ml yoğunlukla dönüştürülür. Bir litrelik kutuda protein 34 g'dır; gram/ml dönüşümü tariflerde tahmini kabul edilir.

Protein/€ = yenilebilir paket proteini ÷ paket fiyatı. En ucuz ürün, tarif maliyeti ve tam paket sayısı da yenilebilir miktarı kullanır. Örneğin 266 g süzülmüş nohut için 265 g süzülmüş ağırlıklı kutudan iki adet gerekir.

Önceki günlük kayıtları eski hesaplarının anlık görüntüsüyle korunur. Yeni kayıtlar düzeltilmiş referansların anlık görüntüsünü saklar.
