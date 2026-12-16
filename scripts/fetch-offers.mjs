#!/usr/bin/env node
/*
  FitSepet – haftalık market teklifleri
  -------------------------------------
  Marketlerin herkese açık teklif sayfalarını okur ve data/offers.json dosyasını yazar.
  GitHub Actions bunu her pazartesi çalıştırır (.github/workflows/weekly-offers.yml).
  Elle çalıştırma:  node scripts/fetch-offers.mjs

  Kaynaklar
    ALDI Nord  https://www.aldi-nord.de/angebote.html        (sayfadaki ürün verisi)
    PENNY      https://www.penny.de/angebote                  (teklif listesi + ürün sayfası)
    Lidl       https://www.lidl.de/c/online-prospekte/s10005610 (gıda fiyatları yalnızca broşür
               resminde; bu yüzden güncel broşürün linki ve tarihleri kaydedilir)
    Netto      otomatik istekleri engelliyor; dahil değil.

  Bir market okunamazsa o market atlanır, diğerleri yazılır. Hiçbiri okunamazsa eski dosya korunur.
  Yalnızca uygulamayla ilgili gıdalar tutulur (et, balık, süt ürünleri, baklagil, tahıl, sebze-meyve,
  yağ/kuruyemiş); tatlı, içecek ve gıda dışı ürünler elenir.
*/
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'offers.json');
const UA = 'Mozilla/5.0 (compatible; FitSepetWeeklyOffers/1.0; +https://github.com/Mali286/Mali286)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- dates (Europe/Berlin) ---------- */
const berlinToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mondayOf = iso => { const d = new Date(iso + 'T12:00:00Z'); return addDays(iso, -((d.getUTCDay() + 6) % 7)); };

/* ---------- which offers are relevant ---------- */
const EXCLUDE = /schoko|praline|bonbon|gummi|fruchtgummi|lakritz|chips|flips|keks|cookie|waffel|torte|kuchen|lebkuchen|stollen|spekulatius|dominosteine|marzipan|nugat|nougat|eiscreme|ice cream|\beis\b|dessert|pudding|bier|wein|sekt|prosecco|likör|liqueur|vodka|wodka|whisky|rum\b|gin\b|aperitif|glühwein|cola|limo|energy|eistee|saft|nektar|smoothie|kaffee|espresso|tee\b|kakao|katze|hund|tiernahrung|windel|wasch|spül|shampoo|dusch|zahn|deo|kerze|deko|pflanze|blume|hyazinth|amaryllis|tannenbaum|weihnachtsstern|absolut|spirituose|schnitte|riegel|snack|pom-bär|stick|brezel|croissant|brötchen|baguette|wurst|würst|börek|stange|gipfel|ofenfrische|gebrannte|salatcreme|whip|scheuer|reiniger|bade|kosmetik|hausschuh|handschuh|socke|mütze|jacke|pullover|kissen|decke|mineralwasser|gerolsteiner|sprudel|spritz|cocktail|punsch|senf|ketchup|mayonnaise|soße|sauce|dressing|gewürz|würzmischung|fertiggericht|pizza|burger|nuggets|chicken wings|cordon|panade|paniert|frikadelle|würstchen|wiener|salami|schinken|aufschnitt|leberwurst|teewurst|mett\b|speck/i;
const RULES = [
  // [regex, photoKey, group]
  [/hähnchen|haehnchen|hühnchen|huhn|hühner|geflügel|puten|pute\b|truthahn|chicken/i, 'chicken', 'meat'],
  [/hackfleisch|\bhack\b|gehacktes|hackepeter/i, 'mince', 'meat'],
  [/rind|steak|beef|gulasch|roastbeef|kalb/i, 'beef', 'meat'],
  [/champignon|pilz/i, 'mushrooms', 'produce'],
  [/lachs|salmon/i, 'salmon', 'fish'],
  [/thunfisch|tuna/i, 'tuna', 'fish'],
  [/fisch|forelle|garnele|shrimp|hering|seelachs|kabeljau|alaska|dorsch|makrele|sardine|muschel|tilapia|pangasius|zander|scholle|rotbarsch|dorade|wolfsbarsch/i, 'salmon', 'fish'],
  [/schwein|schnitzel|kotelett|nacken|filet|braten|\blamm(fleisch|keule|rücken|lachse)?\b|kassler|\breh|hirsch|wild\b/i, 'beef', 'meat'],
  [/skyr/i, 'skyr', 'dairy'],
  [/quark/i, 'quark', 'dairy'],
  [/hüttenkäse|huettenkaese|körniger frischkäse|cottage/i, 'cottage', 'dairy'],
  [/joghurt|jogurt|kefir|ayran|buttermilch/i, 'yogurt', 'dairy'],
  [/\beier\b|\bei\b|freilandeier|bodenhaltung/i, 'eggs', 'dairy'],
  [/milch\b|vollmilch|h-milch|frischmilch|milch,/i, 'milk', 'dairy'],
  [/käse|kaese|gouda|mozzarella|feta|hirtenkäse|emmentaler|cheddar|frischkäse|parmesan|grana|halloumi|butter\b/i, 'cottage', 'dairy'],
  [/linsen/i, 'lentils', 'legumes'],
  [/kichererbsen/i, 'chickpeas', 'legumes'],
  [/bohnen|kidney/i, 'beans', 'legumes'],
  [/tofu/i, 'tofu', 'legumes'],
  [/haferflocken|hafer\b|porridge|müsli|muesli/i, 'oats', 'grains'],
  [/reis\b|basmati|jasmin/i, 'rice', 'grains'],
  [/nudeln|pasta|spaghetti|penne|fusilli|farfalle|tortellini|gnocchi|lasagne/i, 'pasta', 'grains'],
  [/wrap|tortilla/i, 'wrap', 'grains'],
  [/bulgur/i, 'bulgur', 'grains'],
  [/quinoa/i, 'quinoa', 'grains'],
  [/brokkoli|broccoli/i, 'broccoli', 'produce'],
  [/spinat/i, 'spinach', 'produce'],
  [/paprika/i, 'paprika', 'produce'],
  [/zwiebel/i, 'onion', 'produce'],
  [/tomate/i, 'tomatoes', 'produce'],
  [/zucchini/i, 'zucchini', 'produce'],
  [/kartoffel/i, 'potatoes', 'produce'],
  [/erbsen/i, 'peas', 'produce'],
  [/banane/i, 'banana', 'produce'],
  [/apfel|äpfel|birne|orange|mandarine|clementine|trauben|beere|mango|ananas|kiwi|avocado|melone|zitrone|obst/i, 'banana', 'produce'],
  [/\bsalat\b|eisbergsalat|feldsalat|gurke|möhre|moehre|karotte|\bkohl\b|rotkohl|grünkohl|weißkohl|rosenkohl|blumenkohl|wirsing|lauch|porree|kürbis|sellerie|radieschen|aubergine|gemüse|gemuese/i, 'broccoli', 'produce'],
  [/erdnussbutter|erdnussmus|peanut/i, 'pb', 'pantry'],
  [/nüsse\b|nusskerne|mandeln|walnüsse|walnusskerne|cashew|haselnüsse|haselnusskerne|pistazien|erdnüsse|studentenfutter/i, 'pb', 'pantry'],
  [/öl\b|olivenöl|rapsöl|sonnenblumenöl/i, 'oil', 'pantry'],
];
function classify(text) {
  if (EXCLUDE.test(text)) return null;
  for (const [re, photoKey, group] of RULES) if (re.test(text)) return { photoKey, group };
  return null;
}
const num = v => (v === null || v === undefined || v === '' ? null : Number(String(v).replace(',', '.')));
const clean = s => String(s || '').replace(/\s+/g, ' ').replace(/\*+$/, '').trim();

async function get(url, as = 'text') {
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': as === 'json' ? 'application/json' : 'text/html,*/*', 'Accept-Language': 'de-DE,de;q=0.9' }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return as === 'json' ? await r.json() : await r.text();
    } catch (e) {
      // keep the underlying network reason (DNS, reset, TLS …) so the job log says what happened
      last = new Error(`${e.message}${e.cause ? ` (${e.cause.code || e.cause.message})` : ''} – ${url}`);
      if (/HTTP 4\d\d/.test(e.message)) break;
      await sleep(3000 * (attempt + 1));
    }
  }
  throw last;
}

/* ---------- ALDI Nord ---------- */
async function aldiNord(today) {
  const html = await get('https://www.aldi-nord.de/angebote.html');
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('ALDI Nord: page data not found');
  const api = JSON.parse(JSON.parse(m[1]).props.pageProps.apiData);
  const products = [];
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === 'object') {
      if (o.algoliaDataMap) products.push(...Object.values(o.algoliaDataMap));
      Object.values(o).forEach(walk);
    }
  })(api);
  const seen = new Set(), out = [];
  for (const p of products) {
    if (!p || seen.has(p.objectID)) continue; seen.add(p.objectID);
    if (p.isAvailable === false) continue;
    const name = clean([p.brandName, p.name].filter(Boolean).join(' '));
    if (EXCLUDE.test(`${p.longDescription || ''} ${p.salesUnit || ''}`)) continue;
    const cls = classify(`${name} ${p.shortDescription || ''}`);
    if (!cls) continue;
    const promo = (p.promotionPrices || []).find(x => x.validUntilLocalDate >= today) || null;
    const price = num(promo?.priceValue ?? p.currentPrice?.priceValue);
    if (!price) continue;
    const from = promo?.validFromLocalDate || null, to = promo?.validUntilLocalDate || null;
    if (!from || !to || to < today) continue;
    const base = (promo?.basePrice || p.currentPrice?.basePrice || [])[0];
    const img = (p.assets || []).find(a => a.type === 'primary')?.url;
    out.push({
      market: 'aldi', chain: 'ALDI Nord', title: name,
      unit: clean([p.salesUnit, base ? `1 ${base.basePriceScale} = ${String(base.basePriceValue).replace('.', ',')} €` : ''].filter(Boolean).join(' · ')),
      price, regularPrice: num(promo?.strikePrice?.strikePriceValue ?? p.currentPrice?.strikePrice?.strikePriceValue),
      deposit: p.isDepositProduct ? num(p.depositValue) : null,
      validFrom: from, validTo: to, priceType: 'regular', scope: 'public_listing',
      image: img ? `${img}?wid=400&hei=400&fit=constrain` : null,
      url: 'https://www.aldi-nord.de/angebote.html', ...cls,
    });
  }
  return out;
}

/* ---------- PENNY ---------- */
const PENNY_DAYS = { montag: 0, dienstag: 1, mittwoch: 2, donnerstag: 3, freitag: 4, samstag: 5 };
async function penny(today) {
  const html = await get('https://www.penny.de/angebote');
  const start = html.indexOf('data-week="current"');
  if (start < 0) throw new Error('PENNY: current week not found');
  const next = html.indexOf('data-week="next"', start);
  const week = html.slice(start, next > 0 ? next : undefined);
  const monday = mondayOf(today), saturday = addDays(monday, 5);
  const sections = [...week.matchAll(/<section\s+id="ab-([a-z]+)--([a-z0-9-]+)"[^>]*?data-category-type="([a-z]+)"/g)];
  const rows = [];
  sections.forEach((s, i) => {
    if (s[3] !== 'food') return;
    const body = week.slice(s.index, i + 1 < sections.length ? sections[i + 1].index : undefined);
    const from = addDays(monday, PENNY_DAYS[s[1]] ?? 0);
    for (const t of body.matchAll(/<a\s+class="offer-tile__link"\s+href="([^"]+)"\s*>\s*<span\s+class="l-visually-hidden"\s*>\s*([^<]+?)\s*<\/span>/g)) {
      const m = t[2].match(/^(.*),\s*([A-Za-zÄÖÜäöü-]*preis)\s+([\d.,]+)\s*€(.*)$/);
      if (!m) continue;
      const title = clean(m[1].replace(/&amp;/g, '&'));
      const cls = classify(title);
      if (!cls) continue;
      rows.push({ href: t[1], title, price: num(m[3]), loyalty: /app/i.test(m[2]) || /app/i.test(m[4]), from, cls });
    }
  });
  const seen = new Set(), out = [];
  for (const r of rows) {
    if (seen.has(r.href)) continue; seen.add(r.href);
    let image = null, unit = '', validFrom = r.from, validTo = saturday, regularPrice = null;
    try { // product page: photo, unit and exact dates
      await sleep(400);
      const d = await get('https://www.penny.de' + r.href);
      image = d.match(/<meta property="og:image" content="([^"]+)"/)?.[1]?.replace(/imwidth=\d+/, 'imwidth=400') || null;
      const offer = d.match(/"price":"([\d.]+)"[\s\S]{0,400}?"validFrom":"(\d{4}-\d\d-\d\d)"[\s\S]{0,200}?"validThrough":"(\d{4}-\d\d-\d\d)"/);
      if (offer) { validFrom = offer[2]; validTo = offer[3]; }
      unit = clean(d.match(/"name":"[^"]*","description":"([^"]{1,80})"/)?.[1] || '');
      const old = d.match(/(?:statt|UVP|vorher)[^0-9]{0,40}([\d]+[.,]\d\d)/i)?.[1];
      regularPrice = old ? num(old) : null;
    } catch { /* keep the list data */ }
    if (validTo < today) continue;
    out.push({
      market: 'penny', chain: 'PENNY', title: r.title, unit, price: r.price,
      regularPrice: regularPrice && regularPrice > r.price ? regularPrice : null, deposit: null,
      validFrom, validTo, priceType: r.loyalty ? 'loyalty' : 'regular', scope: 'public_listing',
      image, url: 'https://www.penny.de' + r.href, ...r.cls,
    });
  }
  return out;
}

/* ---------- Lidl: current leaflet link ---------- */
async function lidlLeaflet(today) {
  const html = await get('https://www.lidl.de/c/online-prospekte/s10005610');
  const ids = [...new Set([...html.matchAll(/\/l\/prospekte\/(aktionsprospekt-(\d\d)-(\d\d)-(\d{4})-(\d\d)-(\d\d)-(\d{4})-[a-z0-9]+)\//g)]
    .map(m => JSON.stringify({ id: m[1], from: `${m[4]}-${m[3]}-${m[2]}`, to: `${m[7]}-${m[6]}-${m[5]}` })))].map(s => JSON.parse(s));
  const cur = ids.filter(x => x.to >= today).sort((a, b) => a.from.localeCompare(b.from))[0];
  if (!cur) throw new Error('Lidl: no current leaflet');
  let thumbnail = null, summary = [];
  try {
    const f = (await get(`https://endpoints.leaflets.schwarz/v4/flyer?flyer_identifier=${cur.id}&region_id=0`, 'json')).flyer;
    thumbnail = f.thumbnailUrl || null;
    summary = (f.pages || []).map(p => (p.altText || '').replace(/^Prospektseite mit Angeboten für\s*/i, '').replace(/\.$/, '')).filter(Boolean).slice(0, 6);
  } catch (e) { console.warn('Lidl leaflet details:', e.message); }
  return [{ market: 'lidl', chain: 'Lidl', title: 'Aktionsprospekt', validFrom: cur.from, validTo: cur.to,
    url: `https://www.lidl.de/l/prospekte/${cur.id}/ar/0`, thumbnail, summary }];
}

/* ---------- run ---------- */
const today = berlinToday();
const sources = [], offers = [], leaflets = [];
for (const [market, fn, into] of [['aldi', aldiNord, offers], ['penny', penny, offers], ['lidl', lidlLeaflet, leaflets]]) {
  try { const rows = await fn(today); into.push(...rows); sources.push({ market, ok: true, count: rows.length }); }
  catch (e) { sources.push({ market, ok: false, count: 0, error: String(e.message || e).slice(0, 200) }); }
  console.log(sources.at(-1));
}
sources.push({ market: 'netto', ok: false, count: 0, error: 'not supported: the site blocks automated requests' });

if (!sources.some(s => s.ok && s.count)) {
  console.error('No source returned data; keeping the previous data/offers.json');
  process.exit(1);
}
{ const keys = new Set(); for (let i = offers.length - 1; i >= 0; i--) { const o = offers[i], k = [o.market, o.title.toLowerCase(), o.price, o.validFrom, o.validTo].join('|'); if (keys.has(k)) offers.splice(i, 1); else keys.add(k); } }
offers.sort((a, b) => a.group.localeCompare(b.group) || a.price - b.price);
const data = {
  state: offers.length ? 'available' : 'empty', mode: 'weekly_auto', automatic: true,
  provider: 'ALDI Nord · PENNY – öffentliche Angebotsseiten (wöchentlich automatisch); Lidl – Prospekt-Link',
  checkedAt: new Date().toISOString(), week: { from: mondayOf(today), to: addDays(mondayOf(today), 5) },
  sources, leaflets, offers,
};
await mkdir(dirname(OUT), { recursive: true });
let previous = null; try { previous = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
await writeFile(OUT, JSON.stringify(data, null, 1) + '\n');
console.log(`wrote ${offers.length} offers, ${leaflets.length} leaflet(s) → data/offers.json` + (previous ? ` (was ${previous.offers?.length ?? 0})` : ''));
