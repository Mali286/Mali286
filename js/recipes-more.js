/* v8.29: 30 more high-protein recipes (12 Turkish, 18 world).
   Amounts are per serving, raw/dry or drained, like the rest of RECIPES.
   Nutrition is calculated from the ingredients; cookedYield is an estimate. */
(function(){
const BG=['#e9ddcb','#e3ebd8','#f3e3cf','#dfe8ef','#efe1d8'];
const add=(id,min,tags,ing,cookedYield,name,steps)=>RECIPES.push({id,em:'',bg:BG[RECIPES.length%BG.length],min,tags,wiki:'',ing,cookedYield,
  name:{tr:name[0],en:name[1],de:name[2],fr:name[3]},steps});

/* ---------- Turkish ---------- */
add('n1',30,['turkish','main'],[['chicken',180],['paprika',120],['tomatoes',80],['onion',50],['bulgur',60],['oil',8]],560,
 ['Biberli tavuk sote & bulgur','Chicken & pepper sauté with bulgur','Hähnchen-Paprika-Pfanne mit Bulgur','Sauté de poulet aux poivrons et boulgour'],
 {tr:['Bulguru 2 katı sıcak suyla 15 dk demle.','Tavuğu kuşbaşı doğra, yağda yüksek ateşte 6 dk mühürle.','Soğan ve biberi ekleyip 5 dk sotele.','Domates püresini ekle, 5 dk pişir; bulgurla servis et.'],
  en:['Simmer the bulgur in twice its volume of hot water for 15 min.','Dice the chicken and sear in oil over high heat for 6 min.','Add onion and peppers and sauté for 5 min.','Stir in the passata, cook 5 min and serve with the bulgur.'],
  de:['Bulgur mit doppelter Menge heißem Wasser 15 Min. quellen lassen.','Hähnchen würfeln und im Öl 6 Min. scharf anbraten.','Zwiebel und Paprika dazugeben, 5 Min. braten.','Passierte Tomaten einrühren, 5 Min. köcheln, mit Bulgur servieren.'],
  fr:['Cuire le boulgour 15 min dans deux fois son volume d’eau chaude.','Couper le poulet en dés et le saisir 6 min à feu vif.','Ajouter oignon et poivrons, faire sauter 5 min.','Ajouter le coulis, cuire 5 min et servir avec le boulgour.']});

add('n2',30,['turkish','main'],[['mince',120],['spinach',300],['onion',50],['rice',30],['tomatoes',60],['yogurt',100],['oil',5]],620,
 ['Kıymalı ıspanak','Spinach with minced beef','Spinat mit Hackfleisch','Épinards à la viande hachée'],
 {tr:['Soğanı ve kıymayı yağda 8 dk kavur.','Domates püresini ve pirinci ekle, 1 su bardağı sıcak su koy.','Doğranmış ıspanağı ekle, kapağı kapalı 15 dk pişir.','Sarımsaklı yoğurtla servis et.'],
  en:['Brown the onion and mince in the oil for 8 min.','Add passata, rice and one cup of hot water.','Add the chopped spinach and cook covered for 15 min.','Serve with garlic yogurt.'],
  de:['Zwiebel und Hack im Öl 8 Min. anbraten.','Passierte Tomaten, Reis und eine Tasse heißes Wasser dazugeben.','Gehackten Spinat zugeben und zugedeckt 15 Min. garen.','Mit Knoblauchjoghurt servieren.'],
  fr:['Faire revenir l’oignon et la viande 8 min dans l’huile.','Ajouter coulis, riz et une tasse d’eau chaude.','Ajouter les épinards hachés, cuire 15 min à couvert.','Servir avec un yaourt à l’ail.']});

add('n3',45,['turkish','main','prep'],[['beef',100],['beans',200],['tomatoes',100],['onion',50],['rice',60],['oil',8]],640,
 ['Etli kırmızı fasulye & pilav','Beef & kidney bean stew with rice','Rindfleisch-Bohnen-Eintopf mit Reis','Ragoût de bœuf aux haricots rouges et riz'],
 {tr:['Eti kuşbaşı doğra, yağda soğanla 10 dk kavur.','Domates püresi ve 2 su bardağı sıcak su ekle, 20 dk kısık ateşte pişir.','Süzülmüş fasulyeyi ekle, 10 dk daha pişir.','Pirinç pilavıyla servis et.'],
  en:['Dice the beef and brown it with the onion in oil for 10 min.','Add passata and two cups of hot water; simmer for 20 min.','Add the drained beans and cook 10 min more.','Serve with rice.'],
  de:['Rindfleisch würfeln und mit der Zwiebel im Öl 10 Min. anbraten.','Passierte Tomaten und zwei Tassen heißes Wasser zugeben, 20 Min. köcheln.','Abgetropfte Bohnen zugeben, weitere 10 Min. garen.','Mit Reis servieren.'],
  fr:['Couper le bœuf en dés et le dorer avec l’oignon 10 min.','Ajouter coulis et deux tasses d’eau chaude, mijoter 20 min.','Ajouter les haricots égouttés, cuire encore 10 min.','Servir avec du riz.']});

add('n4',35,['turkish','main'],[['chicken',200],['yogurt',50],['paprika',80],['onion',40],['bulgur',70],['oil',8]],620,
 ['Tavuk şiş & bulgur pilavı','Chicken shish with bulgur pilaf','Hähnchenspieße mit Bulgur-Pilaw','Brochettes de poulet et pilaf de boulgour'],
 {tr:['Tavuğu yoğurt, yağ, pul biber ve tuzla 15 dk marine et.','Bulguru soğanla kavurup 2 katı suyla 15 dk pişir.','Tavuğu ve biberleri şişe diz.','Izgarada veya fırında 220 °C’de 15 dk, içi tamamen pişene kadar pişir.'],
  en:['Marinate the chicken in yogurt, oil, chilli flakes and salt for 15 min.','Fry the bulgur with the onion, then cook in twice its volume of water for 15 min.','Thread chicken and peppers onto skewers.','Grill or bake at 220 °C for 15 min until cooked through.'],
  de:['Hähnchen in Joghurt, Öl, Chiliflocken und Salz 15 Min. marinieren.','Bulgur mit Zwiebel anrösten und mit doppelter Menge Wasser 15 Min. garen.','Hähnchen und Paprika auf Spieße stecken.','Grillen oder bei 220 °C 15 Min. backen, bis alles durchgegart ist.'],
  fr:['Mariner le poulet 15 min dans yaourt, huile, piment et sel.','Faire revenir le boulgour avec l’oignon, puis le cuire 15 min dans deux fois son volume d’eau.','Enfiler poulet et poivrons sur des brochettes.','Griller ou cuire au four à 220 °C 15 min, jusqu’à cuisson complète.']});

add('n5',35,['turkish','veg','prep'],[['lentils',70],['bulgur',25],['rice',15],['onion',50],['tomatoes',60],['yogurt',150],['oil',8]],600,
 ['Ezogelin çorbası & yoğurt','Ezogelin soup with yogurt','Ezogelin-Suppe mit Joghurt','Soupe ezogelin au yaourt'],
 {tr:['Soğanı yağda 5 dk kavur, domates püresini ekle.','Yıkanmış mercimek, bulgur, pirinç ve 4 su bardağı su ekle.','Kısık ateşte 25 dk pişir; nane ve pul biberle tatlandır.','Yanında yoğurtla servis et.'],
  en:['Fry the onion in oil for 5 min and stir in the passata.','Add rinsed lentils, bulgur, rice and four cups of water.','Simmer for 25 min and season with dried mint and chilli flakes.','Serve with yogurt on the side.'],
  de:['Zwiebel im Öl 5 Min. anschwitzen, passierte Tomaten einrühren.','Gewaschene Linsen, Bulgur, Reis und vier Tassen Wasser zugeben.','25 Min. köcheln, mit Minze und Chiliflocken würzen.','Mit Joghurt servieren.'],
  fr:['Faire revenir l’oignon 5 min, ajouter le coulis.','Ajouter lentilles rincées, boulgour, riz et quatre tasses d’eau.','Mijoter 25 min, assaisonner de menthe et piment.','Servir avec du yaourt.']});

add('n6',15,['turkish','breakfast','veg','quick'],[['eggs',180],['yogurt',200],['oil',8],['spinach',60]],440,
 ['Çılbır','Çılbır (poached eggs on garlic yogurt)','Çılbır (pochierte Eier auf Knoblauchjoghurt)','Çılbır (œufs pochés sur yaourt à l’ail)'],
 {tr:['Yoğurdu ezilmiş sarımsak ve tuzla karıştırıp tabağa yay.','Ispanağı tavada 2 dk söndür, yoğurdun yanına koy.','Yumurtaları sirkeli kaynar suda 3–4 dk poşe et.','Yumurtaları yoğurda koy, pul biberli yağ gezdir.'],
  en:['Mix the yogurt with crushed garlic and salt and spread on a plate.','Wilt the spinach in a pan for 2 min and add it to the plate.','Poach the eggs in simmering water with a splash of vinegar for 3–4 min.','Place the eggs on the yogurt and drizzle with chilli oil.'],
  de:['Joghurt mit zerdrücktem Knoblauch und Salz verrühren und auf einen Teller streichen.','Spinat 2 Min. in der Pfanne zusammenfallen lassen, dazulegen.','Eier in siedendem Essigwasser 3–4 Min. pochieren.','Eier auf den Joghurt setzen, mit Chiliöl beträufeln.'],
  fr:['Mélanger le yaourt avec l’ail écrasé et le sel, étaler sur l’assiette.','Faire tomber les épinards 2 min à la poêle, les ajouter.','Pocher les œufs 3–4 min dans l’eau frémissante vinaigrée.','Poser les œufs sur le yaourt, arroser d’huile pimentée.']});

add('n7',30,['turkish','main'],[['mince',150],['eggs',30],['onion',60],['beans',150],['paprika',60],['oil',10]],480,
 ['Izgara köfte & fasulye piyazı','Grilled köfte with bean salad (piyaz)','Köfte mit Bohnensalat (Piyaz)','Köfte grillées et salade de haricots (piyaz)'],
 {tr:['Kıymayı rendelenmiş yarım soğan, yumurta, kimyon ve tuzla yoğur.','Köfteleri şekillendirip tavada ya da ızgarada her yüzü 4 dk pişir.','Fasulyeyi süz; ince doğranmış soğan, biber, yağ ve limonla karıştır.','Köfteyi piyazla servis et.'],
  en:['Knead the mince with half a grated onion, the egg, cumin and salt.','Shape into patties and grill or pan-fry for 4 min per side.','Drain the beans and toss with sliced onion, pepper, oil and lemon.','Serve the köfte with the bean salad.'],
  de:['Hack mit einer halben geriebenen Zwiebel, Ei, Kreuzkümmel und Salz verkneten.','Frikadellen formen und pro Seite 4 Min. grillen oder braten.','Bohnen abtropfen, mit Zwiebelringen, Paprika, Öl und Zitrone mischen.','Köfte mit dem Bohnensalat servieren.'],
  fr:['Pétrir la viande avec un demi-oignon râpé, l’œuf, le cumin et le sel.','Former des galettes et les griller 4 min par face.','Égoutter les haricots, mélanger avec oignon, poivron, huile et citron.','Servir les köfte avec la salade.']});

add('n8',35,['turkish','main','prep'],[['chicken',150],['bulgur',80],['chickpeas',60],['paprika',60],['onion',40],['tomatoes',60],['oil',8]],600,
 ['Tavuklu nohutlu bulgur pilavı','Chicken & chickpea bulgur pilaf','Bulgur-Pilaw mit Hähnchen und Kichererbsen','Pilaf de boulgour au poulet et pois chiches'],
 {tr:['Tavuğu küp doğrayıp soğanla yağda 6 dk kavur.','Biberi ve domates püresini ekle, 2 dk çevir.','Bulgur, nohut ve 1,5 katı sıcak suyu ekle.','Kapağı kapalı kısık ateşte 15 dk pişir, 10 dk demlendir.'],
  en:['Dice the chicken and fry with the onion in oil for 6 min.','Add the pepper and passata and stir for 2 min.','Add bulgur, chickpeas and 1.5 times their volume of hot water.','Cook covered on low for 15 min, then rest for 10 min.'],
  de:['Hähnchen würfeln und mit der Zwiebel im Öl 6 Min. braten.','Paprika und passierte Tomaten 2 Min. mitrühren.','Bulgur, Kichererbsen und 1,5-fache Menge heißes Wasser zugeben.','Zugedeckt 15 Min. leise garen, dann 10 Min. ziehen lassen.'],
  fr:['Couper le poulet en dés et le faire revenir 6 min avec l’oignon.','Ajouter poivron et coulis, remuer 2 min.','Ajouter boulgour, pois chiches et 1,5 fois leur volume d’eau chaude.','Cuire 15 min à couvert à feu doux, laisser reposer 10 min.']});

add('n9',40,['turkish','veg','lunch'],[['zucchini',300],['eggs',120],['cottage',80],['oats',30],['onion',30],['yogurt',100],['oil',6]],520,
 ['Fırında mücver & yoğurt','Baked courgette fritters (mücver) with yogurt','Zucchini-Puffer aus dem Ofen (Mücver) mit Joghurt','Galettes de courgette au four (mücver) et yaourt'],
 {tr:['Kabağı rendele, tuzlayıp 10 dk beklet ve suyunu iyice sık.','Yumurta, lor, yulaf, soğan ve dereotuyla karıştır.','Yağlı kâğıda kaşıkla bırak, fırında 200 °C’de 20 dk pişir.','Sarımsaklı yoğurtla servis et.'],
  en:['Grate the courgette, salt it, leave 10 min and squeeze out the water.','Mix with eggs, cottage cheese, oats, onion and dill.','Spoon onto a lined tray and bake at 200 °C for 20 min.','Serve with garlic yogurt.'],
  de:['Zucchini raspeln, salzen, 10 Min. ziehen lassen und gut ausdrücken.','Mit Eiern, Hüttenkäse, Haferflocken, Zwiebel und Dill mischen.','Esslöffelweise aufs Blech setzen und bei 200 °C 20 Min. backen.','Mit Knoblauchjoghurt servieren.'],
  fr:['Râper la courgette, saler, attendre 10 min et bien l’essorer.','Mélanger avec œufs, cottage cheese, flocons d’avoine, oignon et aneth.','Déposer à la cuillère sur une plaque et cuire 20 min à 200 °C.','Servir avec un yaourt à l’ail.']});

add('n10',15,['turkish','breakfast','veg','quick'],[['spinach',250],['eggs',180],['onion',50],['yogurt',100],['oil',8]],480,
 ['Ispanaklı yumurta','Spinach with eggs','Spinat mit Spiegeleiern','Épinards aux œufs'],
 {tr:['Soğanı yağda 4 dk kavur.','Ispanağı ekle, suyunu çekene kadar 4 dk pişir.','Üç çukur açıp yumurtaları kır; kapağı kapalı 5 dk pişir.','Yoğurtla servis et.'],
  en:['Fry the onion in oil for 4 min.','Add the spinach and cook for 4 min until the liquid is gone.','Make three wells, crack in the eggs and cook covered for 5 min.','Serve with yogurt.'],
  de:['Zwiebel im Öl 4 Min. anbraten.','Spinat zugeben und 4 Min. garen, bis die Flüssigkeit verdampft ist.','Drei Mulden machen, Eier hineinschlagen und zugedeckt 5 Min. stocken lassen.','Mit Joghurt servieren.'],
  fr:['Faire revenir l’oignon 4 min dans l’huile.','Ajouter les épinards et cuire 4 min jusqu’à évaporation.','Creuser trois puits, y casser les œufs et cuire 5 min à couvert.','Servir avec du yaourt.']});

add('n11',20,['turkish','vegan','veg','lunch','prep'],[['bulgur',70],['chickpeas',150],['tomatoes',50],['paprika',80],['onion',30],['oil',12]],420,
 ['Nohutlu kısır','Kısır bulgur salad with chickpeas','Kısır-Bulgursalat mit Kichererbsen','Salade de boulgour kısır aux pois chiches'],
 {tr:['İnce bulguru eşit miktar kaynar suyla 10 dk ıslat.','Domates püresi, zeytinyağı ve limonla yoğur.','İnce doğranmış biber, yeşil soğan ve maydanozu ekle.','Süzülmüş nohudu karıştır; soğuk servis et.'],
  en:['Soak fine bulgur in the same volume of boiling water for 10 min.','Knead with passata, oil and lemon juice.','Add finely diced pepper, spring onion and parsley.','Fold in the drained chickpeas and serve cold.'],
  de:['Feinen Bulgur mit gleicher Menge kochendem Wasser 10 Min. quellen lassen.','Mit passierten Tomaten, Öl und Zitronensaft verkneten.','Fein gewürfelte Paprika, Frühlingszwiebel und Petersilie zugeben.','Abgetropfte Kichererbsen unterheben und kalt servieren.'],
  fr:['Faire gonfler le boulgour fin 10 min dans le même volume d’eau bouillante.','Malaxer avec coulis, huile et jus de citron.','Ajouter poivron, oignon nouveau et persil finement hachés.','Incorporer les pois chiches égouttés, servir froid.']});

add('n12',35,['turkish','main','prep'],[['chicken',150],['rice',30],['eggs',30],['yogurt',50],['onion',30]],650,
 ['Terbiyeli tavuk çorbası','Turkish chicken soup with egg-yogurt liaison','Türkische Hühnersuppe mit Ei-Joghurt-Bindung','Soupe de poulet turque liée à l’œuf et au yaourt'],
 {tr:['Tavuğu soğanla 3 su bardağı suda 20 dk haşla, çıkarıp didikle.','Suya pirinci ekle, 12 dk pişir.','Yumurta, yoğurt ve limonu çırp; bir kepçe sıcak suyla ılıt.','Terbiyeyi ve tavuğu tencereye ekle, kaynatmadan 2 dk ısıt.'],
  en:['Simmer the chicken with the onion in three cups of water for 20 min, then shred it.','Add the rice to the broth and cook for 12 min.','Whisk egg, yogurt and lemon; temper with a ladle of hot broth.','Stir the mixture and chicken into the pot and heat 2 min without boiling.'],
  de:['Hähnchen mit Zwiebel in drei Tassen Wasser 20 Min. köcheln, dann zerpflücken.','Reis in die Brühe geben und 12 Min. garen.','Ei, Joghurt und Zitrone verquirlen, mit einer Kelle Brühe temperieren.','Mischung und Hähnchen einrühren, 2 Min. erhitzen, nicht kochen.'],
  fr:['Pocher le poulet avec l’oignon 20 min dans trois tasses d’eau, puis l’effilocher.','Ajouter le riz au bouillon, cuire 12 min.','Battre œuf, yaourt et citron ; tempérer avec une louche de bouillon.','Incorporer la liaison et le poulet, chauffer 2 min sans bouillir.']});

/* ---------- World ---------- */
add('n13',30,['world','main','prep'],[['chicken',150],['rice',70],['beans',100],['paprika',80],['onion',30],['yogurt',50],['oil',6]],560,
 ['Tavuklu burrito kasesi','Chicken burrito bowl','Hähnchen-Burrito-Bowl','Bowl burrito au poulet'],
 {tr:['Pirinci haşla.','Tavuğu kimyon ve paprikayla yağda 8 dk pişir, dilimle.','Biber ve soğanı 4 dk sotele; fasulyeyi ısıt.','Kaseye pirinç, fasulye, sebze ve tavuğu koy; yoğurt ve limonla bitir.'],
  en:['Cook the rice.','Season the chicken with cumin and paprika, pan-fry for 8 min and slice.','Sauté pepper and onion for 4 min; warm the beans.','Build the bowl with rice, beans, vegetables and chicken; top with yogurt and lime.'],
  de:['Reis kochen.','Hähnchen mit Kreuzkümmel und Paprika würzen, 8 Min. braten, in Scheiben schneiden.','Paprika und Zwiebel 4 Min. braten, Bohnen erwärmen.','Bowl aus Reis, Bohnen, Gemüse und Hähnchen anrichten, mit Joghurt und Limette.'],
  fr:['Cuire le riz.','Assaisonner le poulet (cumin, paprika), le poêler 8 min et l’émincer.','Faire sauter poivron et oignon 4 min, réchauffer les haricots.','Dresser riz, haricots, légumes et poulet ; yaourt et citron vert.']});

add('n14',30,['world','main'],[['pasta',90],['mince',130],['tomatoes',200],['onion',50],['oil',5]],560,
 ['Spagetti bolonez','Spaghetti bolognese','Spaghetti Bolognese','Spaghetti bolognaise'],
 {tr:['Soğanı yağda 5 dk kavur, kıymayı ekleyip 6 dk pişir.','Domates püresi, kekik ve tuzu ekle; 15 dk kısık ateşte pişir.','Makarnayı paketteki süre kadar haşla.','Sosla karıştırıp servis et.'],
  en:['Fry the onion in oil for 5 min, add the mince and brown for 6 min.','Add passata, oregano and salt; simmer for 15 min.','Cook the pasta according to the packet.','Toss with the sauce and serve.'],
  de:['Zwiebel im Öl 5 Min. anschwitzen, Hack zugeben und 6 Min. anbraten.','Passierte Tomaten, Oregano und Salz zugeben, 15 Min. köcheln.','Nudeln nach Packungsangabe kochen.','Mit der Sauce mischen und servieren.'],
  fr:['Faire revenir l’oignon 5 min, ajouter la viande et la dorer 6 min.','Ajouter coulis, origan et sel ; mijoter 15 min.','Cuire les pâtes selon le paquet.','Mélanger à la sauce et servir.']});

add('n15',25,['world','main'],[['salmon',125],['quinoa',60],['spinach',80],['paprika',80],['yogurt',50]],440,
 ['Somonlu kinoa kasesi','Salmon quinoa bowl','Lachs-Quinoa-Bowl','Bowl saumon et quinoa'],
 {tr:['Kinoayı yıkayıp 2 katı suda 15 dk pişir.','Somonu fırında 200 °C’de 12 dk pişir.','Biberi dilimle, ıspanağı yıka.','Kaseye kinoa, ıspanak, biber ve somonu koy; limonlu yoğurtla servis et.'],
  en:['Rinse the quinoa and cook in twice its volume of water for 15 min.','Bake the salmon at 200 °C for 12 min.','Slice the pepper and wash the spinach.','Fill the bowl with quinoa, spinach, pepper and salmon; serve with lemon yogurt.'],
  de:['Quinoa waschen und in doppelter Menge Wasser 15 Min. garen.','Lachs bei 200 °C 12 Min. backen.','Paprika in Streifen schneiden, Spinat waschen.','Bowl mit Quinoa, Spinat, Paprika und Lachs füllen, mit Zitronenjoghurt servieren.'],
  fr:['Rincer le quinoa et le cuire 15 min dans deux fois son volume d’eau.','Cuire le saumon au four à 200 °C 12 min.','Émincer le poivron, laver les épinards.','Dresser quinoa, épinards, poivron et saumon ; servir avec un yaourt citronné.']});

add('n16',20,['world','lunch','prep'],[['pasta',80],['tuna',130],['peas',80],['paprika',60],['onion',20],['yogurt',80]],440,
 ['Ton balıklı makarna salatası','Tuna pasta salad','Thunfisch-Nudelsalat','Salade de pâtes au thon'],
 {tr:['Makarnayı haşla, son 2 dakikada bezelyeyi ekle; süzüp soğut.','Biber ve soğanı ince doğra.','Yoğurdu limon, hardal ve karabiberle karıştır.','Hepsini süzülmüş ton balığıyla karıştır; soğuk servis et.'],
  en:['Cook the pasta, adding the peas for the last 2 min; drain and cool.','Finely dice the pepper and onion.','Mix the yogurt with lemon, mustard and black pepper.','Combine everything with the drained tuna and serve cold.'],
  de:['Nudeln kochen, Erbsen in den letzten 2 Min. zugeben; abgießen und abkühlen.','Paprika und Zwiebel fein würfeln.','Joghurt mit Zitrone, Senf und Pfeffer verrühren.','Alles mit dem abgetropften Thunfisch mischen und kalt servieren.'],
  fr:['Cuire les pâtes, ajouter les petits pois 2 min avant la fin ; égoutter et refroidir.','Couper finement poivron et oignon.','Mélanger le yaourt avec citron, moutarde et poivre.','Tout mélanger avec le thon égoutté ; servir froid.']});

add('n17',20,['world','breakfast','veg'],[['oats',60],['eggs',120],['quark',125],['banana',80],['milk',50],['oil',3]],400,
 ['Protein pankek','Protein pancakes','Protein-Pancakes','Pancakes protéinés'],
 {tr:['Yulafı blenderda un hâline getir.','Yumurta, lor/quark, muzun yarısı ve sütle pürüzsüz çek.','Az yağlı tavada her yüzü 2 dk pişir.','Kalan muz dilimleriyle servis et.'],
  en:['Blend the oats into flour.','Blend with eggs, quark, half the banana and the milk until smooth.','Cook small pancakes in a lightly oiled pan, 2 min per side.','Serve with the remaining banana slices.'],
  de:['Haferflocken im Mixer fein mahlen.','Mit Eiern, Quark, halber Banane und Milch glatt mixen.','Kleine Pancakes in leicht geölter Pfanne je Seite 2 Min. backen.','Mit den restlichen Bananenscheiben servieren.'],
  fr:['Mixer les flocons d’avoine en farine.','Mixer avec œufs, fromage blanc, la moitié de la banane et le lait.','Cuire de petits pancakes dans une poêle huilée, 2 min par face.','Servir avec le reste de banane en rondelles.']});

add('n18',10,['world','breakfast','veg','quick'],[['wrap',60],['eggs',120],['cottage',80],['spinach',50],['paprika',50]],330,
 ['Kahvaltı burritosu','Breakfast burrito','Frühstücks-Burrito','Burrito du petit-déjeuner'],
 {tr:['Biberi doğrayıp tavada 2 dk sotele, ıspanağı ekle.','Yumurtaları çırpıp ekle, karıştırarak 2 dk pişir.','Ocaktan alıp lor peynirini karıştır.','Isıtılmış tortillaya sar.'],
  en:['Dice the pepper and sauté for 2 min; add the spinach.','Add the beaten eggs and scramble for 2 min.','Take off the heat and fold in the cottage cheese.','Wrap in a warmed tortilla.'],
  de:['Paprika würfeln, 2 Min. braten, Spinat zugeben.','Verquirlte Eier zugeben und 2 Min. zu Rührei garen.','Vom Herd nehmen und Hüttenkäse unterheben.','In eine erwärmte Tortilla wickeln.'],
  fr:['Couper le poivron, le faire sauter 2 min, ajouter les épinards.','Ajouter les œufs battus et brouiller 2 min.','Hors du feu, incorporer le cottage cheese.','Rouler dans une tortilla chaude.']});

add('n19',15,['world','breakfast','vegan','veg','quick'],[['tofu',200],['spinach',80],['paprika',80],['onion',40],['oil',6]],380,
 ['Tofu scramble','Tofu scramble','Tofu-Rührei','Tofu brouillé'],
 {tr:['Soğan ve biberi yağda 4 dk sotele.','Tofuyu elle ufala, zerdeçal, kimyon ve tuzla tavaya ekle.','5 dk karıştırarak pişir.','Ispanağı ekle, 1 dk söndür.'],
  en:['Sauté the onion and pepper in oil for 4 min.','Crumble the tofu into the pan with turmeric, cumin and salt.','Cook for 5 min, stirring.','Add the spinach and let it wilt for 1 min.'],
  de:['Zwiebel und Paprika im Öl 4 Min. braten.','Tofu hineinbröseln, mit Kurkuma, Kreuzkümmel und Salz würzen.','5 Min. unter Rühren braten.','Spinat zugeben und 1 Min. zusammenfallen lassen.'],
  fr:['Faire sauter oignon et poivron 4 min dans l’huile.','Émietter le tofu dans la poêle avec curcuma, cumin et sel.','Cuire 5 min en remuant.','Ajouter les épinards, laisser tomber 1 min.']});

add('n20',20,['world','vegan','veg','lunch','prep'],[['chickpeas',150],['quinoa',60],['paprika',80],['onion',20],['spinach',40],['oil',10]],440,
 ['Akdeniz usulü nohutlu kinoa salatası','Mediterranean chickpea quinoa salad','Mediterraner Kichererbsen-Quinoa-Salat','Salade méditerranéenne pois chiches et quinoa'],
 {tr:['Kinoayı 2 katı suda 15 dk pişir, soğut.','Biber ve kırmızı soğanı küçük doğra.','Nohut, ıspanak ve kinoayı karıştır.','Zeytinyağı, limon ve kekikle tatlandır.'],
  en:['Cook the quinoa in twice its volume of water for 15 min and let it cool.','Dice the pepper and red onion.','Mix chickpeas, spinach and quinoa.','Dress with olive oil, lemon and oregano.'],
  de:['Quinoa in doppelter Menge Wasser 15 Min. garen und abkühlen lassen.','Paprika und rote Zwiebel würfeln.','Kichererbsen, Spinat und Quinoa mischen.','Mit Olivenöl, Zitrone und Oregano anmachen.'],
  fr:['Cuire le quinoa 15 min dans deux fois son volume d’eau, laisser refroidir.','Couper poivron et oignon rouge en dés.','Mélanger pois chiches, épinards et quinoa.','Assaisonner d’huile d’olive, citron et origan.']});

add('n21',30,['world','main','vegan','veg','prep'],[['lentils',70],['pasta',80],['tomatoes',200],['onion',50],['mushrooms',80],['oil',8]],560,
 ['Mercimekli bolonez','Lentil bolognese','Linsen-Bolognese','Bolognaise aux lentilles'],
 {tr:['Soğan ve mantarı yağda 6 dk kavur.','Mercimek, domates püresi ve 1 su bardağı su ekle.','Kısık ateşte 18 dk, mercimek yumuşayana kadar pişir.','Haşlanmış makarnayla karıştır.'],
  en:['Fry the onion and mushrooms in oil for 6 min.','Add the lentils, passata and one cup of water.','Simmer for 18 min until the lentils are soft.','Toss with the cooked pasta.'],
  de:['Zwiebel und Pilze im Öl 6 Min. braten.','Linsen, passierte Tomaten und eine Tasse Wasser zugeben.','18 Min. köcheln, bis die Linsen weich sind.','Mit den gekochten Nudeln mischen.'],
  fr:['Faire revenir oignon et champignons 6 min.','Ajouter lentilles, coulis et une tasse d’eau.','Mijoter 18 min jusqu’à ce que les lentilles soient tendres.','Mélanger aux pâtes cuites.']});

add('n22',20,['world','main','veg','quick'],[['rice',75],['eggs',120],['peas',100],['onion',30],['oil',8]],420,
 ['Yumurtalı bezelyeli kızarmış pilav','Egg fried rice with peas','Gebratener Eierreis mit Erbsen','Riz sauté aux œufs et petits pois'],
 {tr:['Pirinci önceden haşlayıp soğut (bir gün önceden en iyisi).','Soğan ve bezelyeyi yağda 3 dk çevir.','Pirinci ekle, yüksek ateşte 4 dk kızart.','Yumurtaları kenarda karıştırarak pişir, hepsini birleştir; soya sosuyla tatlandır.'],
  en:['Cook the rice ahead and cool it (day-old rice works best).','Stir-fry the onion and peas in oil for 3 min.','Add the rice and fry over high heat for 4 min.','Scramble the eggs at the side of the pan, combine and season with soy sauce.'],
  de:['Reis vorkochen und abkühlen lassen (am besten vom Vortag).','Zwiebel und Erbsen im Öl 3 Min. pfannenrühren.','Reis zugeben und bei starker Hitze 4 Min. braten.','Eier am Pfannenrand stocken lassen, alles mischen, mit Sojasauce würzen.'],
  fr:['Cuire le riz à l’avance et le refroidir (idéalement la veille).','Faire sauter oignon et petits pois 3 min.','Ajouter le riz et le faire frire 4 min à feu vif.','Brouiller les œufs sur le bord, mélanger et assaisonner de sauce soja.']});

add('n23',25,['world','main'],[['chicken',150],['pasta',80],['spinach',100],['quark',80],['onion',30],['oil',5]],520,
 ['Kremalı tavuklu ıspanaklı makarna','Creamy chicken & spinach pasta','Cremige Hähnchen-Spinat-Pasta','Pâtes crémeuses poulet et épinards'],
 {tr:['Makarnayı haşla, bir kepçe suyunu ayır.','Tavuğu küp doğra, soğanla yağda 7 dk pişir.','Ispanağı ekleyip söndür, ocağı kıs.','Quark/lor ve makarna suyunu ekleyip kremamsı sos yap; makarnayla karıştır.'],
  en:['Cook the pasta and keep a ladle of the water.','Dice the chicken and cook with the onion in oil for 7 min.','Add the spinach, let it wilt and lower the heat.','Stir in the quark and pasta water to make a creamy sauce; toss with the pasta.'],
  de:['Nudeln kochen, eine Kelle Kochwasser aufheben.','Hähnchen würfeln und mit Zwiebel im Öl 7 Min. braten.','Spinat zusammenfallen lassen, Hitze reduzieren.','Quark und Nudelwasser zu einer cremigen Sauce rühren, mit den Nudeln mischen.'],
  fr:['Cuire les pâtes et garder une louche d’eau de cuisson.','Couper le poulet en dés et le cuire 7 min avec l’oignon.','Ajouter les épinards, baisser le feu.','Incorporer fromage blanc et eau de cuisson pour une sauce crémeuse ; mélanger aux pâtes.']});

add('n24',25,['world','main'],[['beef',150],['broccoli',200],['rice',70],['onion',30],['oil',8]],560,
 ['Brokolili dana sote','Beef & broccoli stir-fry','Rindfleisch mit Brokkoli aus dem Wok','Bœuf sauté au brocoli'],
 {tr:['Pirinci haşla.','Eti ince şeritler hâlinde doğra, çok sıcak tavada 3 dk mühürle, çıkar.','Brokoli ve soğanı 4 dk çevir, 2 yemek kaşığı su ekle.','Eti geri koy; soya sosu, sarımsak ve zencefille 1 dk çevir.'],
  en:['Cook the rice.','Slice the beef thinly, sear in a very hot pan for 3 min and remove.','Stir-fry broccoli and onion for 4 min with 2 tbsp water.','Return the beef and toss with soy sauce, garlic and ginger for 1 min.'],
  de:['Reis kochen.','Rindfleisch in dünne Streifen schneiden, 3 Min. scharf anbraten, herausnehmen.','Brokkoli und Zwiebel mit 2 EL Wasser 4 Min. pfannenrühren.','Fleisch zurückgeben, mit Sojasauce, Knoblauch und Ingwer 1 Min. schwenken.'],
  fr:['Cuire le riz.','Émincer le bœuf, le saisir 3 min à feu très vif, réserver.','Faire sauter brocoli et oignon 4 min avec 2 c. à s. d’eau.','Remettre le bœuf avec sauce soja, ail et gingembre, 1 min.']});

add('n25',12,['world','breakfast','veg','quick'],[['eggs',180],['mushrooms',100],['spinach',60],['cottage',60],['oil',5]],380,
 ['Mantarlı ıspanaklı omlet','Mushroom & spinach omelette','Pilz-Spinat-Omelett','Omelette champignons et épinards'],
 {tr:['Mantarı dilimle, yağda 4 dk sotele; ıspanağı ekle.','Yumurtaları tuz ve karabiberle çırp.','Tavaya dök, kısık ateşte 3 dk pişir.','Lor peynirini serpip omleti katla.'],
  en:['Slice the mushrooms and sauté in oil for 4 min; add the spinach.','Beat the eggs with salt and pepper.','Pour into the pan and cook on low for 3 min.','Scatter the cottage cheese over and fold.'],
  de:['Pilze in Scheiben schneiden, im Öl 4 Min. braten, Spinat zugeben.','Eier mit Salz und Pfeffer verquirlen.','In die Pfanne gießen und bei niedriger Hitze 3 Min. stocken lassen.','Hüttenkäse darauf verteilen und zusammenklappen.'],
  fr:['Émincer les champignons, les faire sauter 4 min, ajouter les épinards.','Battre les œufs avec sel et poivre.','Verser dans la poêle, cuire 3 min à feu doux.','Parsemer de cottage cheese et plier.']});

add('n26',40,['world','main','vegan','veg','prep'],[['beans',150],['quinoa',50],['tomatoes',200],['paprika',100],['onion',60],['oil',8]],600,
 ['Kinoalı fasulye chili','Bean & quinoa chili','Bohnen-Quinoa-Chili','Chili haricots et quinoa'],
 {tr:['Soğan ve biberi yağda 6 dk kavur; kimyon, paprika ve pul biber ekle.','Domates püresi, kinoa ve 1 su bardağı su ekle.','Fasulyeyi ekle, kısık ateşte 20 dk pişir.','Limon ve maydanozla servis et.'],
  en:['Fry the onion and pepper in oil for 6 min; add cumin, paprika and chilli.','Add the passata, quinoa and one cup of water.','Add the beans and simmer for 20 min.','Serve with lime and coriander.'],
  de:['Zwiebel und Paprika im Öl 6 Min. braten, Kreuzkümmel, Paprikapulver und Chili zugeben.','Passierte Tomaten, Quinoa und eine Tasse Wasser zugeben.','Bohnen zugeben und 20 Min. köcheln.','Mit Limette und Koriander servieren.'],
  fr:['Faire revenir oignon et poivron 6 min ; ajouter cumin, paprika et piment.','Ajouter coulis, quinoa et une tasse d’eau.','Ajouter les haricots, mijoter 20 min.','Servir avec citron vert et coriandre.']});

add('n27',60,['world','lunch'],[['potatoes',300],['tuna',120],['yogurt',60],['onion',20],['peas',50]],520,
 ['Ton balıklı fırın patates','Tuna jacket potato','Ofenkartoffel mit Thunfisch','Pomme de terre au four au thon'],
 {tr:['Patatesi çatalla del, fırında 200 °C’de 50–60 dk pişir.','Bezelyeyi 3 dk haşla.','Ton balığını yoğurt, ince soğan ve bezelyeyle karıştır.','Patatesi ortadan aç, harcı doldur.'],
  en:['Prick the potato and bake at 200 °C for 50–60 min.','Boil the peas for 3 min.','Mix the tuna with yogurt, finely chopped onion and the peas.','Split the potato and fill it.'],
  de:['Kartoffel einstechen und bei 200 °C 50–60 Min. backen.','Erbsen 3 Min. kochen.','Thunfisch mit Joghurt, fein gehackter Zwiebel und Erbsen mischen.','Kartoffel aufschneiden und füllen.'],
  fr:['Piquer la pomme de terre et la cuire 50–60 min à 200 °C.','Cuire les petits pois 3 min.','Mélanger le thon avec yaourt, oignon haché et petits pois.','Ouvrir la pomme de terre et la garnir.']});

add('n28',30,['world','main'],[['chicken',160],['wrap',80],['yogurt',80],['paprika',60],['onion',30],['oil',6]],440,
 ['Tavuk souvlaki dürüm','Chicken souvlaki wrap','Hähnchen-Souvlaki im Fladen','Souvlaki de poulet en pita'],
 {tr:['Tavuğu limon, kekik, sarımsak ve yağla 15 dk marine et.','Şişe dizip ızgarada ya da tavada 10 dk pişir.','Yoğurdu rendelenmiş salatalık ve sarımsakla cacık yap.','Lavaşa tavuk, biber, soğan ve cacığı koyup sar.'],
  en:['Marinate the chicken in lemon, oregano, garlic and oil for 15 min.','Skewer and grill or pan-fry for 10 min.','Make tzatziki from yogurt, grated cucumber and garlic.','Fill the flatbread with chicken, pepper, onion and tzatziki and roll up.'],
  de:['Hähnchen in Zitrone, Oregano, Knoblauch und Öl 15 Min. marinieren.','Aufspießen und 10 Min. grillen oder braten.','Joghurt mit geriebener Gurke und Knoblauch zu Tzatziki rühren.','Fladen mit Hähnchen, Paprika, Zwiebel und Tzatziki füllen und rollen.'],
  fr:['Mariner le poulet 15 min dans citron, origan, ail et huile.','Embrocher et griller ou poêler 10 min.','Préparer un tzatzíki avec yaourt, concombre râpé et ail.','Garnir la galette de poulet, poivron, oignon et tzatzíki, puis rouler.']});

add('n29',60,['world','main','prep'],[['mince',140],['potatoes',250],['peas',60],['onion',50],['tomatoes',60],['milk',40]],620,
 ['Çoban turtası (patates püreli kıyma)','Cottage pie','Cottage Pie (Hack mit Kartoffelpüree)','Hachis parmentier'],
 {tr:['Patatesi haşla, sütle püre yap.','Soğan ve kıymayı 8 dk kavur; domates püresi ve bezelyeyi ekle, 10 dk pişir.','Kıymayı fırın kabına yay, üstüne püreyi sür.','200 °C’de 20 dk, üstü kızarana kadar pişir.'],
  en:['Boil the potatoes and mash with the milk.','Brown the onion and mince for 8 min; add passata and peas and cook for 10 min.','Spread the mince in a baking dish and top with the mash.','Bake at 200 °C for 20 min until golden.'],
  de:['Kartoffeln kochen und mit Milch zu Püree stampfen.','Zwiebel und Hack 8 Min. anbraten, passierte Tomaten und Erbsen zugeben, 10 Min. köcheln.','Hack in eine Auflaufform geben und mit Püree bedecken.','Bei 200 °C 20 Min. goldbraun backen.'],
  fr:['Cuire les pommes de terre et les écraser avec le lait.','Dorer oignon et viande 8 min ; ajouter coulis et petits pois, cuire 10 min.','Étaler la viande dans un plat et couvrir de purée.','Cuire 20 min à 200 °C jusqu’à ce que ce soit doré.']});

add('n30',20,['world','breakfast','veg'],[['eggs',120],['wrap',60],['beans',100],['tomatoes',120],['onion',30],['paprika',50],['oil',5]],420,
 ['Huevos rancheros','Huevos rancheros','Huevos Rancheros','Huevos rancheros'],
 {tr:['Soğan ve biberi yağda 4 dk kavur, domates püresi ve kimyonu ekleyip 6 dk pişir.','Fasulyeyi ezip ısıt.','Yumurtaları tavada pişir.','Tortillaya fasulye, sos ve yumurtayı koyarak servis et.'],
  en:['Fry the onion and pepper for 4 min, add passata and cumin and cook for 6 min.','Mash and warm the beans.','Fry the eggs.','Layer beans, sauce and eggs on the tortilla and serve.'],
  de:['Zwiebel und Paprika 4 Min. braten, passierte Tomaten und Kreuzkümmel zugeben, 6 Min. köcheln.','Bohnen zerdrücken und erwärmen.','Spiegeleier braten.','Bohnen, Sauce und Eier auf der Tortilla anrichten.'],
  fr:['Faire revenir oignon et poivron 4 min, ajouter coulis et cumin, cuire 6 min.','Écraser et réchauffer les haricots.','Cuire les œufs au plat.','Dresser haricots, sauce et œufs sur la tortilla.']});

/* Photos: a real dish photo where one is available (MEAL_PHOTOS in photos.js),
   otherwise the photo of the main ingredient, labelled as such. */
for(const r of RECIPES){
  if(r.wiki)continue;
  if(!MEAL_PHOTOS[r.id]){
    const main=r.ing.map(x=>x[0]).find(k=>k!=='oil'&&PRODUCT_PHOTOS[k]);
    MEAL_PHOTOS[r.id]={...PRODUCT_PHOTOS[main],ingredientPhoto:true};
  }
  r.wiki='local:'+MEAL_PHOTOS[r.id].path;
}
const NOTE={tr:'Malzeme fotoğrafı · Bu tarif için henüz gerçek yemek fotoğrafı yok.',de:'Zutatenfoto · Für dieses Rezept gibt es noch kein echtes Gerichtfoto.',en:'Ingredient photo · There is no real photo of this dish yet.',fr:'Photo d’ingrédient · Pas encore de vraie photo de ce plat.'};
const baseDraw=drawRecipe;
drawRecipe=function(id){baseDraw(id);if(MEAL_PHOTOS[id]?.ingredientPhoto){const n=document.querySelector('.photo-serving-note');if(n)n.textContent=NOTE[S.lang]||NOTE.en}};
})();
