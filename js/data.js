/* =====================================================================
   FitSepet – js/data.js   (Veriler – şimdilik DEMO, gerçek değil)
   MARKETS    : 4 market (Lidl, Aldi, Rewe, Edeka)
   CAT        : malzemeler. n = [en, tr, fr] isim, de = Almanca ürün adı,
                p/c/f = 100 g'daki protein/karbonhidrat/yağ, prot = protein kaynağı mı,
                wiki = fotoğraf için Wikipedia makalesi
   OFFERS_RAW : [malzeme, paket gramı, [Aldi Nord, Lidl] RICHTPREIS (tahmini!)]
   VERIFIED   : internetten kontrol edilmiş gerçek fiyatlar (kaynak + link)
   Besin değerleri: USDA SR28 (src = NDB numarası) – resmi ABD veritabanı
   RECIPES    : 23 tarif. ing = [malzeme, porsiyon başına gram], steps = 4 dilde adımlar,
                wiki = "un:..." ise Unsplash fotoğrafı, src = yemek.com orijinal linki
   SEED_POSTS : feed'deki örnek arkadaş gönderileri
   Gerçek broşür verisi gelince sadece OFFERS_RAW değişecek.
   ===================================================================== */

/* ---------- Almanya'daki büyük süpermarket zincirleri ----------
   osm = OpenStreetMap'teki marka adı (konuma göre en yakın marketi bulmak için, js/nearby.js)
   f   = tahmini fiyat katsayısı (Aldi Nord fiyatına göre; ≈ Eigenmarke seviyesi). Gerçek fiyat VERIFIED'dan gelir. */
const ALL_MARKETS=[
 {id:'aldi',name:'Aldi Nord',osm:/aldi\s*nord/i,f:1},
 {id:'aldis',name:'Aldi Süd',osm:/aldi\s*s(ü|ue)d/i,f:1},
 {id:'lidl',name:'Lidl',osm:/lidl/i,f:null},
 {id:'netto',name:'Netto',osm:/netto/i,f:1},
 {id:'penny',name:'Penny',osm:/penny/i,f:1.02},
 {id:'norma',name:'Norma',osm:/norma/i,f:1},
 {id:'kaufland',name:'Kaufland',osm:/kaufland/i,f:1.03},
 {id:'rewe',name:'Rewe',osm:/rewe/i,f:1.08},
 {id:'edeka',name:'Edeka',osm:/edeka/i,f:1.08}
];
/* MARKETS = şu an karşılaştırılan marketler (konum filtresi açıksa sadece yakındakiler) */
const MARKETS=ALL_MARKETS.slice();
const VALID='17.11.2026';
// n: [en,tr,fr]; de: German product label; per 100 g p/c/f; wiki: English Wikipedia article for the photo
/* ---------- Malzemeler ---------- */
const CAT={
 chicken:{n:["Chicken breast","Tavuk göğsü","Blanc de poulet"],de:"Hähnchenbrustfilet",em:'🍗',kcal:120,p:22.5,c:0,f:2.62,src:"05062",srcName:"Chicken breast, skinless, raw",prot:1,wiki:"Chicken_as_food"},
 mince:{n:["Lean beef mince","Dana kıyma (yağsız)","Bœuf haché maigre"],de:"Rinderhack mager",em:'🥩',kcal:137,p:21.41,c:0,f:5.0,src:"23557",srcName:"Beef, ground, 95% lean, raw",prot:1,wiki:"Ground_beef"},
 tuna:{n:["Tuna","Ton balığı","Thon"],de:"Thunfisch Naturale",em:'🐟',kcal:116,p:25.51,c:0,f:0.82,src:"15184",srcName:"Tuna, light, canned in water, drained",prot:1,wiki:"Canned_tuna"},
 eggs:{n:["Eggs (10)","Yumurta (10'lu)","Œufs (10)"],de:"Eier Freiland, 10 Stk.",em:'🥚',kcal:143,p:12.56,c:0.72,f:9.51,src:"01123",srcName:"Egg, whole, raw",prot:1,wiki:"Egg_as_food"},
 skyr:{n:["Skyr","Skyr","Skyr"],de:"Skyr natur",em:'🥛',kcal:59,p:10.19,c:3.6,f:0.39,src:"01256",srcName:"Yogurt, Greek, plain, nonfat (≈ Skyr)",prot:1,wiki:"Skyr"},
 quark:{n:["Low-fat quark","Yağsız quark","Fromage blanc 0 %"],de:"Magerquark",em:'🥣',kcal:66,p:12.0,c:4.1,f:0.2,src:"LABEL",srcName:"Milbona Magerquark (Nährwerttabelle)",prot:1,wiki:"Quark_(dairy_product)"},
 cottage:{n:["Cottage cheese","Lor peyniri","Cottage cheese"],de:"Hüttenkäse",em:'🧀',kcal:81,p:10.45,c:4.76,f:2.27,src:"01015",srcName:"Cottage cheese, 2% fat",prot:1,wiki:"Cottage_cheese"},
 salmon:{n:["Salmon fillet","Somon","Saumon"],de:"Lachsfilet",em:'🍣',kcal:208,p:20.42,c:0,f:13.42,src:"15236",srcName:"Salmon, Atlantic, farmed, raw",prot:1,wiki:"Salmon_as_food"},
 tofu:{n:["Tofu","Tofu","Tofu"],de:"Tofu natur",em:'🧈',kcal:144,p:17.27,c:2.78,f:8.72,src:"16426",srcName:"Tofu, firm, raw",prot:1,wiki:"Tofu"},
 lentils:{n:["Red lentils","Kırmızı mercimek","Lentilles corail"],de:"Rote Linsen",em:'🫘',kcal:358,p:23.91,c:63.1,f:2.17,src:"16144",srcName:"Lentils, red, raw",prot:1,wiki:"Lentil"},
 oats:{n:["Rolled oats","Yulaf","Flocons d'avoine"],de:"Haferflocken",em:'🌾',kcal:379,p:13.15,c:67.7,f:6.52,src:"08120",srcName:"Oats, regular, dry",wiki:"Rolled_oats"},
 rice:{n:["Basmati rice","Pirinç","Riz basmati"],de:"Basmati Reis",em:'🍚',kcal:365,p:7.13,c:79.95,f:0.66,src:"20444",srcName:"Rice, white, long-grain, raw",wiki:"Basmati"},
 pasta:{n:["Wholegrain penne","Tam buğday makarna","Penne complètes"],de:"Vollkorn-Penne",em:'🍝',kcal:352,p:13.87,c:73.37,f:2.93,src:"20124",srcName:"Pasta, whole-wheat, dry",wiki:"Penne"},
 wrap:{n:["Tortilla wraps","Tortilla wrap","Tortillas"],de:"Tortilla Wraps",em:'🌯',kcal:297,p:8.01,c:49.27,f:7.58,src:"18970",srcName:"Tortillas, flour",wiki:"Flour_tortilla"},
 milk:{n:["Milk 1.5 %","Süt %1,5","Lait 1,5 %"],de:"H-Milch 1,5 %",em:'🥛',kcal:42,p:3.37,c:4.99,f:0.97,src:"01082",srcName:"Milk, low fat 1%",wiki:"Milk"},
 pb:{n:["Peanut butter","Fıstık ezmesi","Beurre de cacahuète"],de:"Erdnussmus",em:'🥜',kcal:598,p:22.21,c:22.31,f:51.36,src:"16398",srcName:"Peanut butter, smooth",wiki:"Peanut_butter"},
 beans:{n:["Kidney beans","Kırmızı fasulye","Haricots rouges"],de:"Kidneybohnen",em:'🫘',kcal:124,p:7.98,c:21.49,f:1.05,src:"16145",srcName:"Kidney beans, canned, drained",wiki:"Kidney_bean"},
 broccoli:{n:["Broccoli","Brokoli","Brocoli"],de:"Brokkoli",em:'🥦',kcal:34,p:2.82,c:6.64,f:0.37,src:"11090",srcName:"Broccoli, raw",wiki:"Broccoli"},
 spinach:{n:["Spinach (frozen)","Ispanak (dondurulmuş)","Épinards (surgelés)"],de:"Blattspinat TK",em:'🥬',kcal:29,p:3.63,c:4.21,f:0.57,src:"11463",srcName:"Spinach, frozen",wiki:"Spinach"},
 paprika:{n:["Bell peppers","Kırmızı biber","Poivrons"],de:"Paprika Mix",em:'🫑',kcal:31,p:0.99,c:6.03,f:0.3,src:"11821",srcName:"Peppers, sweet, red, raw",wiki:"Bell_pepper"},
 onion:{n:["Onions","Soğan","Oignons"],de:"Zwiebeln",em:'🧅',kcal:40,p:1.1,c:9.34,f:0.1,src:"11282",srcName:"Onions, raw",wiki:"Onion"},
 tomatoes:{n:["Tomato passata","Domates püresi","Coulis de tomates"],de:"Passierte Tomaten",em:'🍅',kcal:38,p:1.65,c:8.98,f:0.21,src:"11547",srcName:"Tomato purée, canned",wiki:"Tomato_purée"},
 chickpeas:{n:["Chickpeas (can)","Nohut (konserve)","Pois chiches (boîte)"],de:"Kichererbsen",em:'🫛',kcal:138,p:7.04,c:22.87,f:2.47,src:"16359",srcName:"Chickpeas, canned, drained",prot:1,wiki:"Chickpea"},
 beef:{n:["Beef (stew meat)","Kuşbaşı dana eti","Bœuf à braiser"],de:"Rindergulasch",em:'🥩',kcal:128,p:21.75,c:0.16,f:4.48,src:"23093",srcName:"Beef chuck for stew, raw",prot:1,wiki:"Beef"},
 yogurt:{n:["Yogurt 3.5 %","Yoğurt %3,5","Yaourt 3,5 %"],de:"Joghurt 3,5 %",em:'🥛',kcal:61,p:3.47,c:4.66,f:3.25,src:"01116",srcName:"Yogurt, plain, whole milk",wiki:"Yogurt"},
 bulgur:{n:["Bulgur","Bulgur","Boulgour"],de:"Bulgur",em:'🌾',kcal:342,p:12.29,c:75.87,f:1.33,src:"20012",srcName:"Bulgur, dry",wiki:"Bulgur"},
 quinoa:{n:["Quinoa","Kinoa","Quinoa"],de:"Quinoa",em:'🌾',kcal:368,p:14.12,c:64.16,f:6.07,src:"20035",srcName:"Quinoa, uncooked",wiki:"Quinoa"},
 zucchini:{n:["Zucchini","Kabak","Courgettes"],de:"Zucchini",em:'🥒',kcal:17,p:1.21,c:3.11,f:0.32,src:"11477",srcName:"Zucchini, raw",wiki:"Zucchini"},
 potatoes:{n:["Potatoes","Patates","Pommes de terre"],de:"Kartoffeln festkochend",em:'🥔',kcal:77,p:2.05,c:17.49,f:0.09,src:"11352",srcName:"Potatoes, raw",wiki:"Potato"},
 mushrooms:{n:["Mushrooms","Mantar","Champignons"],de:"Champignons",em:'🍄',kcal:22,p:3.09,c:3.26,f:0.34,src:"11260",srcName:"Mushrooms, white, raw",wiki:"Agaricus_bisporus"},
 peas:{n:["Peas (frozen)","Bezelye (dondurulmuş)","Petits pois (surgelés)"],de:"Erbsen TK",em:'🫛',kcal:77,p:5.22,c:13.62,f:0.4,src:"11312",srcName:"Peas, green, frozen",wiki:"Pea"},
 banana:{n:["Bananas","Muz","Bananes"],de:"Bananen",em:'🍌',kcal:89,p:1.09,c:22.84,f:0.33,src:"09040",srcName:"Bananas, raw",wiki:"Banana"}
};
/* ---------- Richtpreise (TAHMİNİ) [Aldi Nord, Lidl] – gerçek fiyat gelince VERIFIED'a ekle ---------- */
const OFFERS_RAW=[
 ['chicken',1000,[7.49,6.99]],['mince',500,[3.99,4.49]],['tuna',150,[1.19,1.29]],
 ['eggs',600,[2.79,2.79]],['skyr',500,[1.69,1.49]],['quark',500,[1.19,1.19]],
 ['cottage',200,[0.95,0.95]],['salmon',250,[3.49,3.99]],['tofu',400,[1.99,1.99]],
 ['lentils',500,[1.79,1.89]],['oats',500,[0.69,0.69]],['rice',1000,[1.79,1.79]],
 ['pasta',500,[0.95,0.99]],['wrap',370,[1.19,1.29]],['milk',1000,[1.05,1.05]],
 ['pb',350,[2.29,1.99]],['beans',250,[0.55,0.59]],['broccoli',500,[1.19,1.29]],
 ['spinach',450,[1.19,1.29]],['paprika',500,[1.79,1.99]],['onion',1000,[1.09,1.19]],
 ['tomatoes',500,[0.59,0.59]],['banana',1000,[1.29,1.29]],
 ['chickpeas',400,[0.59,0.79]],['beef',500,[5.99,6.49]],['yogurt',500,[0.89,0.89]],
 ['bulgur',500,[1.19,1.29]],['quinoa',400,[1.99,2.49]],['zucchini',500,[1.09,1.19]],
 ['potatoes',2000,[2.29,2.49]],['mushrooms',400,[1.39,1.49]],['peas',750,[1.39,1.49]]
];
/* ---------- GERÇEK, KAYNAKLI FİYATLAR ----------
   Buradaki fiyatlar internetten kontrol edildi (kaynak + tarih).
   Listede OLMAYAN her fiyat "Richtpreis" (tahmini) olarak işaretlenir ve uygulamada öyle gösterilir.
   Yeni gerçek fiyat eklemek için: 'malzeme:market':{price, pack, src, url} */
const VERIFIED={
 'quark:lidl':{price:1.19,pack:500,src:'Milbona Speisequark Magerstufe 500 g – supermarktcheck.de, gemeldet 24.08.2026',url:'https://www.supermarktcheck.de/product/41528-milbona-speisequark-'},
 'quark:aldis':{price:1.19,pack:500,src:'Milsani Speisequark Magerstufe 500 g – aldi-sued.de',url:'https://www.aldi-sued.de/produkt/milsani-speisequark-magerstufe-500-g-0-3-000000000000558481'},
 'skyr:aldis':{price:1.19,pack:500,src:'Milsani Skyr 500 g – Preissenkung Aldi Süd, t-online.de',url:'https://www.t-online.de/leben/aktuelles/id_101001544/quark-schlagsahne-und-co-bei-aldi-und-lidl-preise-sinken.html'},
 'skyr:aldi':{price:1.19,pack:500,src:'Milsani Skyr 500 g – Preissenkung Aldi Nord, t-online.de',url:'https://www.t-online.de/leben/aktuelles/id_101001544/quark-schlagsahne-und-co-bei-aldi-und-lidl-preise-sinken.html'},
 'skyr:lidl':{price:1.19,pack:500,src:'Milbona Skyr Natur 500 g – Preissenkung Lidl, t-online.de',url:'https://www.t-online.de/leben/aktuelles/id_101001544/quark-schlagsahne-und-co-bei-aldi-und-lidl-preise-sinken.html'},
 'chicken:aldi':{price:9.99,pack:1000,src:'Hähnchenbrustfilet-Teilstücke XXL 1 kg, Aldi Nord (regulärer Preis, Okt. 2026) – prospektangebote.de',url:'https://www.prospektangebote.de/angebote/hahnchenbrustfilet'}
};
/* OFFERS_RAW + VERIFIED → her market için bir satır: {cat, pack, market, price, verified, src, url, old} */
const ALL_OFFERS=[];
const r9=x=>Math.max(0.09,Math.round(x*10)/10-0.01); /* tahmini fiyatı ,x9 ile bitir */
OFFERS_RAW.forEach(([cat,pack,prices])=>ALL_MARKETS.forEach(m=>{
  const v=VERIFIED[cat+':'+m.id];
  if(v){ALL_OFFERS.push({cat,market:m.id,pack:v.pack,price:v.price,verified:true,src:v.src,url:v.url,old:null});return}
  const price=m.id==='lidl'?prices[1]:m.id==='aldi'?prices[0]:r9(prices[0]*m.f);
  ALL_OFFERS.push({cat,pack,market:m.id,price,verified:false,old:null});
}));
/* OFFERS = aktif marketlerin fiyatları (MARKETS değişince js/nearby.js → applyMarketFilter günceller) */
const OFFERS=ALL_OFFERS.slice();

/* ---------- Tarifler (r1–r10 ilk tarifler, r11–r23 Türk mutfağı / yemek.com listesi) ---------- */
const RECIPES=[
 {id:'r1',em:'🍗',bg:'#fde68a',min:25,tags:['main'],wiki:"un:photo-1603496987674-79600a000f55|77ItGP98s6g",ing:[['chicken',200],['rice',80],['broccoli',150],['onion',50]],
  name:{en:"Chicken, rice & broccoli",de:"Hähnchen mit Reis & Brokkoli",tr:"Tavuklu pilav & brokoli",fr:"Poulet, riz & brocoli"},
  steps:{en:["Rinse the rice and cook with twice the water for 12 min.","Dice the chicken, season with salt, pepper and paprika, fry for 6–7 min.","Add the onion and sauté for 2 min.","Steam the broccoli for 4 min and combine everything."],
   de:["Reis waschen und mit doppelter Menge Wasser 12 Min. garen.","Hähnchen würfeln, mit Salz, Pfeffer und Paprika würzen, 6–7 Min. braten.","Zwiebel dazugeben und 2 Min. anschwitzen.","Brokkoli 4 Min. dämpfen, alles vermengen."],
   tr:["Pirinci yıka, 1:2 suyla 12 dk pişir.","Tavuğu küp doğra, tuz-biber-paprika ile 6–7 dk kızart.","Soğanı ekle, 2 dk sotele.","Brokoliyi 4 dk buharda pişir, hepsini birleştir."],
   fr:["Rincer le riz et le cuire 12 min dans deux fois son volume d'eau.","Couper le poulet en dés, assaisonner (sel, poivre, paprika), poêler 6–7 min.","Ajouter l'oignon et faire revenir 2 min.","Cuire le brocoli 4 min à la vapeur et tout mélanger."]}},
 {id:'r2',em:'🥣',bg:'#e9d5ff',min:5,tags:['breakfast','veg','quick'],wiki:"un:photo-1490371475955-4cb3bfc72f71|LzrMzmVWhJw",ing:[['oats',70],['skyr',200],['milk',150],['banana',100],['pb',15]],
  name:{en:"Protein overnight oats",de:"Protein Overnight Oats",tr:"Protein overnight oats",fr:"Overnight oats protéinés"},
  steps:{en:["Mix oats, skyr and milk in a jar.","Slice the banana and put it on top.","Add the peanut butter and refrigerate overnight."],
   de:["Haferflocken, Skyr und Milch im Glas verrühren.","Banane in Scheiben schneiden und darauflegen.","Erdnussmus dazugeben und über Nacht kühlen."],
   tr:["Yulaf, skyr ve sütü kavanozda karıştır.","Muzu dilimle, üstüne koy.","Fıstık ezmesini ekle, gece buzdolabında beklet."],
   fr:["Mélanger flocons d'avoine, skyr et lait dans un bocal.","Couper la banane en rondelles et la déposer dessus.","Ajouter le beurre de cacahuète et laisser au frais toute la nuit."]}},
 {id:'r3',em:'🍝',bg:'#fecaca',min:20,tags:['main'],wiki:"un:photo-1570549986390-6bd150ac3515|huE4NUt2gq8",ing:[['pasta',100],['tuna',150],['tomatoes',200],['onion',50],['spinach',100]],
  name:{en:"Tuna tomato pasta",de:"Thunfisch-Tomaten-Pasta",tr:"Ton balıklı domates soslu makarna",fr:"Pâtes thon-tomate"},
  steps:{en:["Cook the pasta.","Sauté the onion, add the passata and simmer for 5 min.","Add spinach and tuna, heat for 3 min.","Toss with the pasta."],
   de:["Pasta kochen.","Zwiebel anbraten, passierte Tomaten dazu, 5 Min. köcheln.","Spinat und Thunfisch dazugeben, 3 Min. erhitzen.","Mit der Pasta vermengen."],
   tr:["Makarnayı haşla.","Soğanı kavur, domates püresini ekle, 5 dk pişir.","Ispanak ve ton balığını ekle, 3 dk ısıt.","Makarnayla karıştır."],
   fr:["Cuire les pâtes.","Faire revenir l'oignon, ajouter le coulis et laisser mijoter 5 min.","Ajouter épinards et thon, chauffer 3 min.","Mélanger avec les pâtes."]}},
 {id:'r4',em:'🌶️',bg:'#fed7aa',min:35,tags:['main','prep'],wiki:"un:photo-1666819632298-fe15dc7d4c34|omP-kDbTc8w",ing:[['mince',150],['beans',120],['tomatoes',200],['paprika',100],['onion',60],['rice',70]],
  name:{en:"Chili con carne",de:"Chili con Carne",tr:"Chili con carne",fr:"Chili con carne"},
  steps:{en:["Brown the onion and mince.","Add the peppers and cook for 3 min.","Add tomatoes and beans, season with cumin and chili, simmer for 20 min.","Serve with rice."],
   de:["Zwiebel und Hackfleisch anbraten.","Paprika dazugeben, 3 Min. braten.","Tomaten und Bohnen dazu, mit Kreuzkümmel und Chili würzen, 20 Min. köcheln.","Mit Reis servieren."],
   tr:["Soğan ve kıymayı kavur.","Biberi ekle, 3 dk pişir.","Domates ve fasulyeyi ekle, kimyon-pul biberle 20 dk kısık ateşte pişir.","Pirinçle servis et."],
   fr:["Faire revenir l'oignon et le bœuf haché.","Ajouter les poivrons, cuire 3 min.","Ajouter tomates et haricots, assaisonner (cumin, piment), mijoter 20 min.","Servir avec du riz."]}},
 {id:'r5',em:'🌯',bg:'#bbf7d0',min:15,tags:['lunch','quick'],wiki:"un:photo-1626700051175-6818013e1d4f|Spp1G283dow",ing:[['wrap',120],['chicken',150],['paprika',80],['cottage',100]],
  name:{en:"Chicken protein wrap",de:"Hähnchen-Protein-Wrap",tr:"Tavuklu protein wrap",fr:"Wrap protéiné au poulet"},
  steps:{en:["Cut the chicken into strips, season and fry.","Slice the peppers thinly.","Fill the wraps with cottage cheese, chicken and peppers, roll up.","Toast each side in a pan for 1 min."],
   de:["Hähnchen in Streifen schneiden, würzen und braten.","Paprika in feine Streifen schneiden.","Wraps mit Hüttenkäse, Hähnchen und Paprika füllen, aufrollen.","In der Pfanne jede Seite 1 Min. rösten."],
   tr:["Tavuğu ince şerit doğra, baharatla kızart.","Biberi ince doğra.","Wrap'lara lor, tavuk ve biber koy, sar.","Tavada her yüzünü 1 dk ısıt."],
   fr:["Couper le poulet en lanières, assaisonner et poêler.","Émincer les poivrons.","Garnir les tortillas de cottage cheese, poulet et poivrons, rouler.","Dorer 1 min de chaque côté à la poêle."]}},
 {id:'r6',em:'🍳',bg:'#fef08a',min:12,tags:['breakfast','veg','quick'],wiki:"un:photo-1590412200988-a436970781fa|422N7Nwq5XY",ing:[['eggs',180],['paprika',100],['tomatoes',100],['cottage',100]],
  name:{en:"Protein menemen (Turkish eggs)",de:"Protein-Menemen (türkische Eier)",tr:"Protein menemen",fr:"Menemen protéiné (œufs à la turque)"},
  steps:{en:["Chop the peppers and sauté for 3 min.","Add the tomatoes and cook for 3 min.","Crack in the eggs and stir.","Fold in the cottage cheese just before serving."],
   de:["Paprika würfeln und 3 Min. anbraten.","Tomaten dazugeben, 3 Min. garen.","Eier hineinschlagen und verrühren.","Kurz vor dem Servieren Hüttenkäse unterheben."],
   tr:["Biberi doğra, 3 dk sotele.","Domatesi ekle, 3 dk pişir.","Yumurtaları kır, karıştır.","Ocaktan alırken loru ekle."],
   fr:["Couper les poivrons et les faire revenir 3 min.","Ajouter les tomates, cuire 3 min.","Casser les œufs et remuer.","Incorporer le cottage cheese juste avant de servir."]}},
 {id:'r7',em:'🍲',bg:'#fdba74',min:30,tags:['veg','prep'],wiki:"un:photo-1476718406336-bb5a9690ee2a|w6ftFbPCs9I",ing:[['lentils',100],['onion',60],['tomatoes',100],['skyr',100]],
  name:{en:"Red lentil soup + skyr",de:"Rote-Linsen-Suppe + Skyr",tr:"Mercimek çorbası + skyr",fr:"Soupe de lentilles corail + skyr"},
  steps:{en:["Sauté the onion, add the passata.","Add lentils and 700 ml water, cook for 20 min.","Blend until smooth.","Serve topped with skyr."],
   de:["Zwiebel anschwitzen, passierte Tomaten dazugeben.","Linsen und 700 ml Wasser dazu, 20 Min. kochen.","Fein pürieren.","Mit Skyr servieren."],
   tr:["Soğanı kavur, domates püresini ekle.","Mercimeği ve 700 ml suyu ekle, 20 dk pişir.","Blenderdan geçir.","Üstüne skyr ekleyerek servis et."],
   fr:["Faire revenir l'oignon, ajouter le coulis.","Ajouter les lentilles et 700 ml d'eau, cuire 20 min.","Mixer finement.","Servir avec du skyr."]}},
 {id:'r8',em:'🍣',bg:'#fbcfe8',min:25,tags:['main'],wiki:"un:photo-1519708227418-c8fd9a32b7a2|bpPTlXWTOvg",ing:[['salmon',125],['rice',75],['broccoli',200]],
  name:{en:"Baked salmon & rice",de:"Ofenlachs mit Reis",tr:"Fırın somon & pilav",fr:"Saumon au four & riz"},
  steps:{en:["Preheat the oven to 200 °C.","Bake the salmon with lemon, salt and dill for 15 min.","Cook the rice and broccoli."],
   de:["Ofen auf 200 °C vorheizen.","Lachs mit Zitrone, Salz und Dill 15 Min. backen.","Reis und Brokkoli garen."],
   tr:["Fırını 200 °C'ye ısıt.","Somonu limon, tuz, dereotu ile 15 dk pişir.","Pirinç ve brokoliyi hazırla."],
   fr:["Préchauffer le four à 200 °C.","Cuire le saumon 15 min avec citron, sel et aneth.","Cuire le riz et le brocoli."]}},
 {id:'r9',em:'🥗',bg:'#d9f99d',min:20,tags:['vegan','veg','main'],wiki:"un:photo-1546069901-ba9599a7e63c|kcA-c3f_3FE",ing:[['tofu',200],['rice',75],['broccoli',150],['paprika',80]],
  name:{en:"Tofu bowl",de:"Tofu-Bowl",tr:"Tofu bowl",fr:"Bol au tofu"},
  steps:{en:["Press and dice the tofu, fry until crispy with soy sauce.","Cook the rice.","Sauté the vegetables and arrange everything in a bowl."],
   de:["Tofu auspressen, würfeln und mit Sojasauce knusprig braten.","Reis kochen.","Gemüse anbraten und alles in einer Schüssel anrichten."],
   tr:["Tofuyu sıkıp küp doğra, soya sosla çıtır kızart.","Pirinci pişir.","Sebzeleri soteleyip kaseye diz."],
   fr:["Presser le tofu, le couper en dés et le dorer avec de la sauce soja.","Cuire le riz.","Faire sauter les légumes et dresser le tout dans un bol."]}},
 {id:'r10',em:'🍌',bg:'#e0f2fe',min:3,tags:['breakfast','snack','quick','veg'],wiki:"un:photo-1684403620650-81dc661a69db|AqlcqCzF3aQ",ing:[['quark',250],['banana',100],['oats',40],['pb',15]],
  name:{en:"Quark bowl",de:"Quark-Bowl",tr:"Quark kasesi",fr:"Bol de fromage blanc"},
  steps:{en:["Stir the quark with a splash of milk until creamy.","Top with banana, oats and peanut butter."],
   de:["Quark mit etwas Milch cremig rühren.","Banane, Haferflocken und Erdnussmus darauf geben."],
   tr:["Quark'ı biraz sütle krema kıvamına getir.","Muz, yulaf ve fıstık ezmesini üstüne ekle."],
   fr:["Fouetter le fromage blanc avec un peu de lait.","Garnir de banane, flocons d'avoine et beurre de cacahuète."]}},
 {id:'r11',em:'🧆',bg:'#fde2c4',min:45,tags:['turkish','veg','prep'],wiki:"un:photo-1708782341917-48a17015194f|Gs6J1QHJon0",src:"https://yemek.com/tarif/mercimek-koftesi/",ing:[['lentils',80],['bulgur',50],['onion',50],['tomatoes',50],['yogurt',150]],
  name:{en:"Lentil patties (mercimek köftesi)",de:"Linsenbällchen (Mercimek Köftesi)",tr:"Mercimek köftesi",fr:"Boulettes de lentilles (mercimek köftesi)"},
  steps:{en:["Cook the lentils in twice their volume of water for 15 min.","Take off the heat, stir in the bulgur, cover and rest for 20 min.","Sauté the onion with the passata and spices, then mix in.","Knead, shape into patties and serve with yogurt."],
   de:["Linsen mit doppelter Menge Wasser 15 Min. kochen.","Vom Herd nehmen, Bulgur unterrühren, abgedeckt 20 Min. quellen lassen.","Zwiebel mit passierten Tomaten und Gewürzen anschwitzen, untermischen.","Kneten, zu Bällchen formen und mit Joghurt servieren."],
   tr:["Mercimeği 2 katı suyla 15 dk pişir.","Ocaktan al, bulguru ekle, kapağı kapalı 20 dk demlendir.","Soğanı domates püresi ve baharatla kavurup ekle.","Yoğur, şekil ver ve yoğurtla servis et."],
   fr:["Cuire les lentilles 15 min dans deux fois leur volume d'eau.","Hors du feu, ajouter le boulgour, couvrir et laisser gonfler 20 min.","Faire revenir l'oignon avec le coulis et les épices, incorporer.","Pétrir, façonner en boulettes et servir avec du yaourt."]}},
 {id:'r12',em:'🍛',bg:'#fef3c7',min:35,tags:['turkish','main','prep'],wiki:"un:photo-1666724405260-48b7a2024809|hp7_lB2OpPo",src:"https://yemek.com/tarif/tavuklu-nohutlu-pilav/",ing:[['chicken',150],['chickpeas',120],['rice',80],['onion',40]],
  name:{en:"Chicken & chickpea pilaf",de:"Hähnchen-Kichererbsen-Pilaw",tr:"Tavuklu nohutlu pilav",fr:"Pilaf au poulet et pois chiches"},
  steps:{en:["Dice the chicken and brown it with the onion.","Add the rinsed rice and chickpeas, stir for 2 min.","Add 1.5× hot water and salt, simmer on low for 15 min.","Let it rest for 10 min."],
   de:["Hähnchen würfeln und mit der Zwiebel anbraten.","Gewaschenen Reis und Kichererbsen dazugeben, 2 Min. rühren.","1,5-fache Menge heißes Wasser und Salz dazu, 15 Min. leise köcheln.","10 Min. ziehen lassen."],
   tr:["Tavuğu küp doğra, soğanla birlikte kavur.","Yıkanmış pirinci ve nohutu ekle, 2 dk karıştır.","1,5 katı sıcak su ve tuz ekle, kısık ateşte 15 dk pişir.","10 dk demlendir."],
   fr:["Couper le poulet en dés et le faire dorer avec l'oignon.","Ajouter le riz rincé et les pois chiches, remuer 2 min.","Ajouter 1,5 fois le volume d'eau chaude et du sel, cuire 15 min à feu doux.","Laisser reposer 10 min."]}},
 {id:'r13',em:'🥗',bg:'#ccfbf1',min:20,tags:['turkish','lunch'],wiki:"un:photo-1623428187969-5da2dcea5ebf|yhc4pSbl01A",src:"https://yemek.com/tarif/ton-balikli-kinoa-salatasi/",ing:[['tuna',150],['quinoa',60],['paprika',100],['onion',30]],
  name:{en:"Tuna quinoa salad",de:"Thunfisch-Quinoa-Salat",tr:"Ton balıklı kinoa salatası",fr:"Salade de quinoa au thon"},
  steps:{en:["Rinse the quinoa, cook in twice the water for 12 min and let cool.","Finely chop the peppers and onion.","Drain the tuna and mix everything.","Dress with lemon, olive oil and salt."],
   de:["Quinoa waschen, mit doppelter Menge Wasser 12 Min. kochen, abkühlen lassen.","Paprika und Zwiebel fein würfeln.","Thunfisch abtropfen lassen und alles vermengen.","Mit Zitrone, Olivenöl und Salz abschmecken."],
   tr:["Kinoayı yıkayıp 2 katı suyla 12 dk haşla, soğut.","Biberi ve soğanı ince doğra.","Ton balığını süz, hepsini karıştır.","Limon, zeytinyağı ve tuzla tatlandır."],
   fr:["Rincer le quinoa, le cuire 12 min dans deux fois son volume d'eau, laisser refroidir.","Émincer finement poivrons et oignon.","Égoutter le thon et tout mélanger.","Assaisonner avec citron, huile d'olive et sel."]}},
 {id:'r14',em:'🍢',bg:'#fee2e2',min:40,tags:['turkish','main'],wiki:"un:photo-1705359573325-f2006d5e459f|FOZbF67e-DE",src:"https://yemek.com/tarif/tavuklu-sebze-kebabi/",ing:[['chicken',200],['zucchini',150],['paprika',100],['potatoes',150],['onion',50]],
  name:{en:"Chicken & vegetable kebab",de:"Hähnchen-Gemüse-Kebab",tr:"Tavuklu sebze kebabı",fr:"Kebab de poulet aux légumes"},
  steps:{en:["Preheat the oven to 200 °C.","Cut chicken and vegetables into chunks, toss with olive oil and spices.","Spread on a tray and roast for 30 min, stirring halfway."],
   de:["Ofen auf 200 °C vorheizen.","Hähnchen und Gemüse grob schneiden, mit Olivenöl und Gewürzen mischen.","Auf einem Blech verteilen und 30 Min. backen, nach der Hälfte wenden."],
   tr:["Fırını 200 °C'ye ısıt.","Tavuğu ve sebzeleri iri doğra, zeytinyağı ve baharatla harmanla.","Tepsiye yayıp 30 dk pişir, yarısında karıştır."],
   fr:["Préchauffer le four à 200 °C.","Couper poulet et légumes en morceaux, mélanger avec huile d'olive et épices.","Étaler sur une plaque et rôtir 30 min en remuant à mi-cuisson."]}},
 {id:'r15',em:'🥒',bg:'#dcfce7',min:50,tags:['turkish','main'],wiki:"un:photo-1649434150059-13fee33e1de4|rrEjq7z0qvE",src:"https://yemek.com/tarif/kiymali-kabak-dolmasi/",ing:[['mince',120],['zucchini',250],['rice',40],['tomatoes',100],['onion',40],['yogurt',100]],
  name:{en:"Stuffed zucchini with mince",de:"Gefüllte Zucchini mit Hack",tr:"Kıymalı kabak dolması",fr:"Courgettes farcies à la viande"},
  steps:{en:["Hollow out the zucchini.","Knead mince, rice, grated onion and spices.","Stuff the zucchini and place them in a pot.","Cook with passata and water on low for 35 min; serve with yogurt."],
   de:["Zucchini aushöhlen.","Hack, Reis, geriebene Zwiebel und Gewürze verkneten.","Zucchini füllen und in einen Topf setzen.","Mit passierten Tomaten und Wasser 35 Min. leise garen, mit Joghurt servieren."],
   tr:["Kabakların içini oy.","Kıyma, pirinç, rendelenmiş soğan ve baharatı yoğur.","Kabakları doldur, tencereye diz.","Domates püresi ve suyla 35 dk kısık ateşte pişir, yoğurtla servis et."],
   fr:["Évider les courgettes.","Mélanger viande hachée, riz, oignon râpé et épices.","Farcir les courgettes et les disposer dans une cocotte.","Cuire 35 min à feu doux avec coulis et eau ; servir avec du yaourt."]}},
 {id:'r16',em:'🥔',bg:'#fef9c3',min:50,tags:['turkish','main'],wiki:"un:photo-1615557960916-5f4791effe9d|YMkX5NjURhk",src:"https://yemek.com/tarif/firinda-patatesli-tavuk/",ing:[['chicken',200],['potatoes',250],['paprika',80],['onion',50]],
  name:{en:"Oven chicken with potatoes",de:"Ofenhähnchen mit Kartoffeln",tr:"Fırında patatesli tavuk",fr:"Poulet rôti aux pommes de terre"},
  steps:{en:["Preheat the oven to 200 °C.","Slice the potatoes and cut the chicken into chunks.","Mix with peppers, onion, olive oil and spices.","Bake on a tray for 40 min."],
   de:["Ofen auf 200 °C vorheizen.","Kartoffeln in Scheiben, Hähnchen in Stücke schneiden.","Mit Paprika, Zwiebel, Olivenöl und Gewürzen mischen.","Auf dem Blech 40 Min. backen."],
   tr:["Fırını 200 °C'ye ısıt.","Patatesleri dilimle, tavuğu iri doğra.","Biber, soğan, zeytinyağı ve baharatla karıştır.","Tepside 40 dk pişir."],
   fr:["Préchauffer le four à 200 °C.","Trancher les pommes de terre et couper le poulet en morceaux.","Mélanger avec poivrons, oignon, huile d'olive et épices.","Cuire 40 min sur une plaque."]}},
 {id:'r17',em:'🧆',bg:'#ffedd5',min:40,tags:['turkish','main'],wiki:"un:photo-1529042410759-befb1204b468|OFismyezPnY",src:"https://yemek.com/tarif/kadinbudu-kofte/",ing:[['mince',150],['rice',30],['eggs',60],['onion',40]],
  name:{en:"Kadınbudu meatballs",de:"Kadınbudu-Frikadellen",tr:"Kadınbudu köfte",fr:"Boulettes kadınbudu"},
  steps:{en:["Boil the rice and drain.","Fry half the mince with the onion and let cool.","Knead with the remaining raw mince, rice and spices; shape patties.","Dip in beaten egg and pan-fry both sides."],
   de:["Reis kochen und abgießen.","Die Hälfte des Hacks mit Zwiebel anbraten, abkühlen lassen.","Mit dem restlichen rohen Hack, Reis und Gewürzen verkneten, Frikadellen formen.","In verquirltem Ei wenden und von beiden Seiten braten."],
   tr:["Pirinci haşla, süz.","Kıymanın yarısını soğanla kavur, soğut.","Kalan çiğ kıyma, pirinç ve baharatla yoğur, köfte yap.","Çırpılmış yumurtaya bulayıp tavada iki yüzünü kızart."],
   fr:["Cuire le riz et l'égoutter.","Faire revenir la moitié du haché avec l'oignon, laisser refroidir.","Pétrir avec le reste du haché cru, le riz et les épices ; former des galettes.","Tremper dans l'œuf battu et dorer des deux côtés."]}},
 {id:'r18',em:'🥚',bg:'#fefce8',min:15,tags:['turkish','breakfast','veg','quick'],wiki:"un:photo-1482049016688-2d3e1b311543|fdlZBWIP0aM",src:"https://yemek.com/tarif/yumurta-salatasi/",ing:[['eggs',180],['yogurt',100],['paprika',60],['onion',20]],
  name:{en:"Egg salad",de:"Eiersalat",tr:"Yumurta salatası",fr:"Salade d'œufs"},
  steps:{en:["Boil the eggs for 9 min and cool in cold water.","Peel and chop them.","Mix with yogurt, finely chopped peppers and onion.","Season with salt, pepper and chili flakes."],
   de:["Eier 9 Min. kochen und kalt abschrecken.","Schälen und hacken.","Mit Joghurt, fein gewürfelter Paprika und Zwiebel mischen.","Mit Salz, Pfeffer und Chiliflocken abschmecken."],
   tr:["Yumurtaları 9 dk haşla, soğuk suya al.","Soyup doğra.","Yoğurt, ince doğranmış biber ve soğanla karıştır.","Tuz, karabiber ve pul biberle tatlandır."],
   fr:["Cuire les œufs 9 min, les refroidir à l'eau froide.","Les écaler et les hacher.","Mélanger avec le yaourt, les poivrons et l'oignon émincés.","Assaisonner de sel, poivre et piment."]}},
 {id:'r19',em:'🍄',bg:'#f5f5f4',min:25,tags:['turkish','main'],wiki:"un:photo-1676471759564-8426f19510c0|sfb1t2-jRPo",src:"https://yemek.com/tarif/mantarli-tavuk-sote/",ing:[['chicken',180],['mushrooms',150],['paprika',80],['onion',40],['rice',70]],
  name:{en:"Chicken & mushroom sauté",de:"Hähnchen-Pilz-Pfanne",tr:"Mantarlı tavuk sote",fr:"Poulet sauté aux champignons"},
  steps:{en:["Cut the chicken into strips and sauté on high heat.","Add onion, mushrooms and peppers, cook for 6 min.","Season and serve with rice."],
   de:["Hähnchen in Streifen schneiden und scharf anbraten.","Zwiebel, Pilze und Paprika dazugeben, 6 Min. braten.","Würzen und mit Reis servieren."],
   tr:["Tavuğu şerit doğra, yüksek ateşte sotele.","Soğan, mantar ve biberi ekle, 6 dk pişir.","Baharatla tatlandır, pilavla servis et."],
   fr:["Couper le poulet en lanières et le saisir à feu vif.","Ajouter oignon, champignons et poivrons, cuire 6 min.","Assaisonner et servir avec du riz."]}},
 {id:'r20',em:'🫛',bg:'#ecfccb',min:25,tags:['turkish','vegan','veg','main'],wiki:"un:photo-1654199903998-e49181b41a95|IA0iyiBPfDM",src:"https://yemek.com/tarif/mantarli-ispanakli-nohut-yemegi/",ing:[['chickpeas',200],['mushrooms',120],['spinach',150],['onion',40],['tomatoes',100]],
  name:{en:"Chickpeas with mushrooms & spinach",de:"Kichererbsen mit Pilzen & Spinat",tr:"Mantarlı ıspanaklı nohut",fr:"Pois chiches aux champignons et épinards"},
  steps:{en:["Sauté the onion and mushrooms.","Add the passata and cook for 3 min.","Add chickpeas and spinach, cook for 10 min."],
   de:["Zwiebel und Pilze anbraten.","Passierte Tomaten dazugeben, 3 Min. kochen.","Kichererbsen und Spinat dazugeben, 10 Min. garen."],
   tr:["Soğan ve mantarı kavur.","Domates püresini ekle, 3 dk pişir.","Nohut ve ıspanağı ekle, 10 dk pişir."],
   fr:["Faire revenir l'oignon et les champignons.","Ajouter le coulis, cuire 3 min.","Ajouter pois chiches et épinards, cuire 10 min."]}},
 {id:'r21',em:'🍲',bg:'#fed7aa',min:60,tags:['turkish','main','prep'],wiki:"un:photo-1664741662725-bd131742b7b7|y_7KLDoPlAc",src:"https://yemek.com/tarif/etli-nohut-yemegi/",ing:[['beef',150],['chickpeas',150],['onion',50],['tomatoes',100],['rice',70]],
  name:{en:"Beef & chickpea stew",de:"Rindfleisch-Kichererbsen-Eintopf",tr:"Etli nohut",fr:"Ragoût de bœuf aux pois chiches"},
  steps:{en:["Brown the beef until its juices evaporate.","Add the onion and the passata, cook for 2 min.","Add hot water and simmer for 40 min until tender.","Add the chickpeas, cook 10 more min; serve with rice."],
   de:["Rindfleisch anbraten, bis der Saft verkocht ist.","Zwiebel und passierte Tomaten dazu, 2 Min. garen.","Heißes Wasser zugeben und 40 Min. schmoren, bis es zart ist.","Kichererbsen dazu, weitere 10 Min. kochen; mit Reis servieren."],
   tr:["Eti suyunu çekene kadar kavur.","Soğanı ve domates püresini ekle, 2 dk pişir.","Sıcak su ekle, et yumuşayana kadar 40 dk pişir.","Nohutu ekle, 10 dk daha pişir; pilavla servis et."],
   fr:["Faire revenir le bœuf jusqu'à évaporation du jus.","Ajouter l'oignon et le coulis, cuire 2 min.","Ajouter de l'eau chaude et mijoter 40 min jusqu'à tendreté.","Ajouter les pois chiches, cuire encore 10 min ; servir avec du riz."]}},
 {id:'r22',em:'🫛',bg:'#d9f99d',min:35,tags:['turkish','main'],wiki:"un:photo-1690023614293-ac2ba2eb0731|T9FZiRp0XKw",src:"https://yemek.com/tarif/kiymali-bezelye-yemegi/",ing:[['mince',120],['peas',200],['potatoes',100],['onion',40],['tomatoes',100]],
  name:{en:"Peas with minced beef",de:"Erbsen mit Hackfleisch",tr:"Kıymalı bezelye",fr:"Petits pois à la viande hachée"},
  steps:{en:["Brown the onion and mince.","Add the passata.","Add peas, diced potatoes and hot water.","Simmer on low for 25 min."],
   de:["Zwiebel und Hack anbraten.","Passierte Tomaten dazugeben.","Erbsen, Kartoffelwürfel und heißes Wasser dazu.","25 Min. leise köcheln."],
   tr:["Soğan ve kıymayı kavur.","Domates püresini ekle.","Bezelye, küp patates ve sıcak su ekle.","25 dk kısık ateşte pişir."],
   fr:["Faire revenir l'oignon et la viande hachée.","Ajouter le coulis.","Ajouter petits pois, pommes de terre en dés et eau chaude.","Mijoter 25 min à feu doux."]}},
 {id:'r23',em:'🥩',bg:'#fde68a',min:40,tags:['turkish','main'],wiki:"un:photo-1708388464912-d4ad82dca990|IXEy5NQcBIY",src:"https://yemek.com/tarif/cokertme-kebabi/",ing:[['beef',150],['potatoes',200],['yogurt',150]],
  name:{en:"Çökertme kebab (beef, potato straws, yogurt)",de:"Çökertme Kebab (Rind, Kartoffelstroh, Joghurt)",tr:"Çökertme kebabı",fr:"Kebab çökertme (bœuf, allumettes, yaourt)"},
  steps:{en:["Cut the potatoes into thin sticks and bake for 25 min until crisp.","Slice the beef thinly and sauté on high heat.","Layer potatoes, garlic yogurt and beef on a plate."],
   de:["Kartoffeln in feine Stifte schneiden und 25 Min. knusprig backen.","Rindfleisch in dünne Streifen schneiden und scharf anbraten.","Kartoffeln, Knoblauchjoghurt und Fleisch auf dem Teller schichten."],
   tr:["Patatesleri kibrit gibi doğra, fırında 25 dk çıtır pişir.","Eti ince şerit doğra, yüksek ateşte sotele.","Tabağa patates, üstüne sarımsaklı yoğurt ve et koy."],
   fr:["Couper les pommes de terre en fines allumettes et les cuire 25 min au four.","Émincer le bœuf et le saisir à feu vif.","Dresser pommes de terre, yaourt à l'ail et bœuf sur l'assiette."]}}
];
/* ---------- Feed için örnek gönderiler ---------- */
const SEED_POSTS=[
 {id:'p1',user:'Mehmet',rid:'r4',likes:12,t:'h2',n:{en:"Prepped 4 boxes of chili for the week 💪 Mince was on sale at Aldi.",de:"4 Boxen Chili für die Woche vorbereitet 💪 Hack war bei Aldi im Angebot.",tr:"Hafta için 4 kutu chili hazırladım 💪 Kıyma Aldi'de indirimdeydi.",fr:"4 boîtes de chili pour la semaine 💪 Le haché était en promo chez Aldi."}},
 {id:'p2',user:'Lena',rid:'r2',likes:8,t:'h5',n:{en:"My favourite pre-workout breakfast. Skyr only €1.49 at Lidl!",de:"Mein Lieblingsfrühstück vorm Training. Skyr nur 1,49 € bei Lidl!",tr:"Antrenman öncesi en sevdiğim kahvaltı. Skyr Lidl'da 1,49 €!",fr:"Mon petit-déj préféré avant l'entraînement. Skyr à 1,49 € chez Lidl !"}},
 {id:'p3',user:'Jonas',rid:'r9',likes:5,t:'yday',n:{en:"Vegan and 40 g+ protein. Tofu is cheap at Edeka this week.",de:"Vegan und über 40 g Protein. Tofu ist diese Woche bei Edeka günstig.",tr:"Vegan ve 40 g+ protein. Tofu bu hafta Edeka'da ucuz.",fr:"Végan et plus de 40 g de protéines. Le tofu est pas cher chez Edeka cette semaine."}},
 {id:'p4',user:'Sara',rid:'r6',likes:3,t:'yday',n:{en:"Sunday menemen 🍳",de:"Sonntags-Menemen 🍳",tr:"Pazar menemeni 🍳",fr:"Menemen du dimanche 🍳"}}
];

/* ---------- Tarif ikonları (img/ing/*.png – Microsoft Fluent Emoji 3D, MIT lisansı) ---------- */
const RICON={r1:'_curry',r2:'_bowl',r3:'pasta',r4:'_stew',r5:'_burrito',r6:'_shallow',r7:'_soup',r8:'salmon',r9:'_salad',r10:'_bowl',r11:'lentils',r12:'_curry',r13:'_salad',r14:'_skewer',r15:'zucchini',r16:'potatoes',r17:'mince',r18:'eggs',r19:'mushrooms',r20:'chickpeas',r21:'_stew',r22:'peas',r23:'beef'};
