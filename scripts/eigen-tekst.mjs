/**
 * Hoeveel van de lopende tekst op een pagina nergens anders op de site staat.
 *
 * Aanleiding: AdSense wees de site twee keer af met "content van weinig
 * waarde". De meting op 8 november 2026 liet zien waar dat vandaan kwam: de
 * dertien aanbiederpagina's bestonden voor meer dan de helft uit zinnen die op
 * de twaalf andere ook stonden. Dit bestand maakt dat meetbaar, zodat het niet
 * ongemerkt terugkruipt bij de volgende wijziging aan een generator.
 *
 * WAT ER GEMETEN WORDT. Alleen lopende tekst: wat in een <p> of <li> staat.
 * Niet de labels in een definitielijst (<dt>) en niet de waarden erachter
 * (<dd>). Dat is een bewuste keuze. Een vergelijking van dertien aanbieders
 * heeft op elke pagina dezelfde labels nodig — "Looptijd verbouwing" dertien
 * keer anders noemen maakt de vergelijking juist onbruikbaar — en de waarden
 * komen uit de bron en zijn al voor 85% uniek. Wat wij zelf schrijven is de
 * lopende tekst, en dat is dus ook waar een ondergrens iets over zegt.
 *
 * Kop en voettekst gaan eruit: die zijn op elke pagina gelijk en zeggen niets
 * over de inhoud van de pagina.
 *
 * HOE. Elke reeks van vijf opeenvolgende woorden telt mee. Een reeks is
 * "eigen" als hij op precies één pagina van de site voorkomt. Het aandeel is
 * het aantal eigen reeksen gedeeld door het totaal op die pagina. Vijf woorden
 * is lang genoeg dat een toevallige overlap ("van het depot staat nog") geen
 * ruis geeft, en kort genoeg om een hergebruikte zin te vangen ook als er een
 * bedrag of een naam in is ingevuld.
 *
 * De ondergrens staat in ONDERGRENS en wordt bewaakt door
 * tests/eigen-tekst.test.mjs.
 */

import fs from 'node:fs';
import path from 'node:path';

/**
 * Twee ondergrenzen, want de site bestaat uit twee soorten pagina's.
 *
 * Dit zijn vloeren die niet mogen zakken, geen streefwaarden. Elke vloer staat
 * een paar punten onder de laagste pagina van zijn groep op het moment dat hij
 * is gezet: nieuwe sjabloontekst valt dan meteen op, terwijl de bestaande
 * situatie niet rood staat. Gaat een groep omhoog doordat er echte eigen tekst
 * bij komt, dan hoort de vloer mee omhoog.
 *
 * Eén gezamenlijke vloer zou niet werken. De aanbiederpagina's zitten rond de
 * 26 tot 55%, alle andere pagina's op 85% of hoger. Een vloer die de eerste
 * groep laat passeren, laat de tweede ongemerkt verslechteren.
 *
 * Stand op 18 december 2026, na B.1 en B.2 van VERBETERPLAN.md:
 *   aanbieders    laagste 26% (ASN Bank), hoogste 55% (ING)  -> vloer 22
 *   overige       laagste 85% (bouwdepot berekenen)          -> vloer 80
 *
 * De 22 is de openstaande schuld uit B.3: meer eigen waarnemingen per
 * aanbieder. Die hoort te stijgen, niet te blijven staan.
 */
export const ONDERGRENS = 80;
export const ONDERGRENS_AANBIEDER = 22;

/** De bestandsnamen van de dertien gegenereerde aanbiederpagina's. */
export function aanbiederPaginas(root) {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'data/bouwdepot-voorwaarden.json'), 'utf8'));
  return new Set(data.aanbieders.map((a) => `bouwdepot-${a.id}.html`));
}

/** Te weinig tekst om een uitspraak over te doen. */
export const MINIMUM_REEKSEN = 40;

const REEKSLENGTE = 5;

const WEG = [
  /<script[\s\S]*?<\/script>/gi,
  /<style[\s\S]*?<\/style>/gi,
  /<svg[\s\S]*?<\/svg>/gi,
  /<!--[\s\S]*?-->/g,
  /<head[\s\S]*?<\/head>/gi,
  /<header[\s\S]*?<\/header>/gi,
  /<footer[\s\S]*?<\/footer>/gi,
];

/** De lopende tekst van een pagina als rij woorden. */
export function lopendeTekst(html) {
  let h = html;
  for (const r of WEG) h = h.replace(r, ' ');
  const stukken = [...h.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => m[2]).join(' ');
  return stukken
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .toLowerCase()
    .split(/[^a-z0-9à-ÿ%.,-]+/)
    .filter(Boolean);
}

const reeksen = (woorden) => {
  const uit = new Set();
  for (let i = 0; i + REEKSLENGTE <= woorden.length; i++) uit.add(woorden.slice(i, i + REEKSLENGTE).join(' '));
  return uit;
};

/**
 * Het aandeel eigen lopende tekst per pagina.
 *
 * @param {string[]} bestanden absolute paden naar de HTML-pagina's
 * @returns {{bestand:string, reeksen:number, eigen:number, aandeel:number|null}[]}
 *          aandeel is null bij te weinig tekst; verder een percentage, afgerond.
 */
export function aandeelEigenTekst(bestanden) {
  const per = new Map(bestanden.map((f) => [f, reeksen(lopendeTekst(fs.readFileSync(f, 'utf8')))]));
  const telling = new Map();
  for (const set of per.values()) for (const r of set) telling.set(r, (telling.get(r) || 0) + 1);

  return [...per].map(([bestand, set]) => {
    let eigen = 0;
    for (const r of set) if (telling.get(r) === 1) eigen++;
    return {
      bestand: path.basename(bestand),
      reeksen: set.size,
      eigen,
      aandeel: set.size < MINIMUM_REEKSEN ? null : Math.round((eigen / set.size) * 100),
    };
  }).sort((a, b) => (a.aandeel ?? 999) - (b.aandeel ?? 999));
}

/** Alle pagina's in de hoofdmap van het project. */
export function paginas(root) {
  return fs.readdirSync(root).filter((f) => f.endsWith('.html')).map((f) => path.join(root, f));
}

/** De vloer die voor deze pagina geldt. */
export const ondergrensVoor = (bestand, aanbieders) =>
  (aanbieders.has(bestand) ? ONDERGRENS_AANBIEDER : ONDERGRENS);

// Rechtstreeks aangeroepen: de tabel tonen en falen onder de ondergrens.
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const root = path.resolve(import.meta.dirname, '..');
  const aanbieders = aanbiederPaginas(root);
  const rijen = aandeelEigenTekst(paginas(root));
  console.log(`Eigen lopende tekst per pagina (vloer ${ONDERGRENS_AANBIEDER}% voor aanbieders, ${ONDERGRENS}% voor de rest):\n`);
  const zakkers = [];
  for (const r of rijen) {
    const grens = ondergrensVoor(r.bestand, aanbieders);
    const onder = r.aandeel != null && r.aandeel < grens;
    if (onder) zakkers.push(r);
    const waarde = r.aandeel == null ? '  te kort' : `${String(r.aandeel).padStart(6)}%`;
    console.log(`${waarde}  ${String(r.reeksen).padStart(5)} reeksen  ${r.bestand}${onder ? `  <-- onder de vloer van ${grens}%` : ''}`);
  }
  if (zakkers.length) {
    console.error(`\n${zakkers.length} pagina('s) onder de vloer.`);
    process.exit(1);
  }
  console.log(`\nAlle pagina's halen hun vloer.`);
}
