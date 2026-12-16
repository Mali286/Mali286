/* Internal recipe quantities are edible grams. Product labels retain their original basis.
   Retailer label values are exact only for the matching Aldi Süd reference product;
   other stores use an explicitly identified reference, never a claimed barcode match. */
const BASE_NUTRITION=Object.fromEntries(Object.entries(CAT).map(([key,c])=>[key,{p:c.p,c:c.c,f:c.f,kcal:c.kcal}]));
const NUTRITION_CHECKED='2026-11-17';
const LABEL_REFERENCES={
 skyr:{price:1.29,brand:'MILSANI Skyr Natur',p:11,c:3.9,f:.2,kcal:64,unit:'g',url:'https://www.aldi-sued.de/produkt/milsani-skyr-500-g-000000000000203092'},
 quark:{price:1.19,brand:'MILSANI Speisequark Magerstufe 0,3 %',p:12.2,c:3.9,f:.3,kcal:70,unit:'g',url:'https://www.aldi-sued.de/produkt/milsani-speisequark-magerstufe-500-g-0-3-000000000000558481'},
 milk:{price:.85,brand:'MILSANI H-Milch 1,5 %',p:3.4,c:4.9,f:1.5,kcal:47,unit:'ml',density:1.03,url:'https://www.aldi-sued.de/produkt/milsani-h-milch-1-5-haltbare-fettarme-milch-1-l-000000000000329344'},
 chickpeas:{brand:"KING’S CROWN Kichererbsen",p:6.6,c:16.2,f:2,kcal:120,unit:'g',pack:400,edible:265,url:'https://www.aldi-sued.de/produkt/king-s-crown-kichererbsen-265-g-000000000000276145'}
};
for(const key of ['skyr','quark','milk']){
 const l=LABEL_REFERENCES[key],density=l.unit==='ml'?l.density:1;
 for(const k of ['p','c','f','kcal'])CAT[key][k]=l[k]/density;
 Object.assign(CAT[key],{src:'LABEL_REFERENCE',srcName:l.brand,reference:l,density});
}
// Keep the generic, drained USDA chickpea reference for recipes; matching offers
// use the KING’S CROWN label. Do not apply one brand's values to every retailer.
CAT.cottage.n[1]='Taneli taze peynir (cottage)';
CAT.yogurt.n=['Whole-milk yogurt','Tam yağlı yoğurt','Yaourt au lait entier'];CAT.yogurt.de='Joghurt, Vollmilch';
ALL_OFFERS.forEach(o=>{
 o.packUnit=o.cat==='milk'?'ml':'g';o.usableGrams=o.pack*(o.cat==='milk'?1.03:1);
 const l=LABEL_REFERENCES[o.cat];
 if(o.verified){o.historicalPriceSource={src:o.src,url:o.url};o.verified=false;}
 if(o.market==='aldis'&&l?.price!==undefined){o.price=l.price;o.verified=true;o.url=l.url;o.src=l.brand+' · ALDI Süd · '+NUTRITION_CHECKED;o.priceCheckedAt=NUTRITION_CHECKED;}
 if(l){o.nutritionSource=l.url;o.nutritionName=l.brand;o.nutritionStatus=o.market==='aldis'?'store-label':'label-reference';}
 else{o.nutritionStatus='usda-reference';o.nutritionSource='https://fdc.nal.usda.gov/download-datasets/';o.nutritionName='USDA SR28 · '+CAT[o.cat].src;}
 if(o.cat==='chickpeas'){
  o.usableGrams=265;o.weightBasis='drained';o.weightEstimated=o.market!=='aldis';
  if(o.market==='aldis'){o.labelNutrition=l;o.nutritionStatus='store-label';}
  else{o.nutritionStatus='usda-reference';o.nutritionSource='https://fdc.nal.usda.gov/download-datasets/';o.nutritionName='USDA SR28 · '+CAT.chickpeas.src;}
  o.weightSource=LABEL_REFERENCES.chickpeas.url;
 }
 // Existing tuna/bean guide packs already refer to drained contents, not to an
 // inferred 400 g can. Their retailer-specific drained weights remain unverified.
 if(['tuna','beans'].includes(o.cat)){o.weightBasis='drained';o.weightEstimated=true;}
 if(o.cat==='eggs'){o.usableGrams=o.pack*.88;o.weightBasis='edible';o.weightEstimated=true;o.count=10;}
 if(o.cat==='banana'){o.usableGrams=o.pack*.64;o.weightBasis='edible';o.weightEstimated=true;}
});
const usableGrams=o=>o.usableGrams??o.pack;
const offerNutrients=o=>o.labelNutrition||CAT[o.cat];
const proteinPerPack=o=>offerNutrients(o).p*usableGrams(o)/100;
const proteinPerEuro=o=>proteinPerPack(o)/o.price;
const costPerEdibleGram=o=>o.price/usableGrams(o);
