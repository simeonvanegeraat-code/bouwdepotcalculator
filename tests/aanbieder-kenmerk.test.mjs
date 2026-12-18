/**
 * De zin onder de H1 van elke aanbiederpagina, gemaakt door kenmerk() in
 * scripts/build-voorwaarden.mjs.
 *
 * Die zin verving een regel die op alle dertien pagina's gelijk was op de
 * naam na. Deze test bewaakt twee dingen: dat er per aanbieder werkelijk iets
 * anders staat, en dat elke bewering die de zin doet klopt met
 * data/bouwdepot-voorwaarden.json. De getallen worden hier opnieuw uit de
 * dataset gerekend, niet uit de generator overgenomen.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bouwdepot-voorwaarden.json'), 'utf8'));
const aanbieders = data.aanbieders;

/** De zin onder de H1, met entiteiten terug naar leestekens. */
function zin(a) {
    const html = fs.readFileSync(path.join(ROOT, `bouwdepot-${a.id}.html`), 'utf8');
    const m = html.match(/<h1>[\s\S]*?<\/h1>\s*<p class="wr-lead">([\s\S]*?)<\/p>/);
    assert.ok(m, `${a.id}: geen zin onder de H1 gevonden`);
    return m[1].replace(/&lsquo;|&rsquo;/g, "'").replace(/&amp;/g, '&').trim();
}

/** Uiterste looptijd inclusief verlenging, of null als de bron er een openlaat. */
function uiterste(a, soort) {
    const basis = soort === 'verbouw' ? a.looptijdVerbouwMaanden : a.looptijdNieuwbouwMaanden;
    const extra = a.verlengingMaanden?.[soort];
    if (typeof basis !== 'number' || typeof extra !== 'number') return null;
    return basis + extra;
}

const geenRente = (a) => a.rentevergoeding?.model === 'rente-alleen-over-opgenomen';
const getal = (s, patroon) => Number(s.match(patroon)?.[1]);

test('elke aanbieder heeft een eigen zin onder de kop', () => {
    const zinnen = aanbieders.map(zin);
    for (const [i, s] of zinnen.entries()) {
        assert.ok(s.length > 0, `${aanbieders[i].id}: lege zin`);
    }
    assert.equal(new Set(zinnen).size, zinnen.length, 'twee aanbieders delen dezelfde zin');
});

test('geen enkele aanbieder valt terug op de algemene zin', () => {
    // De terugvaloptie in kenmerk() is precies de zin die er eerst dertien keer
    // stond. Komt hij terug, dan valt er over die aanbieder niets te zeggen uit
    // de data en hoort daar met de hand naar gekeken te worden.
    for (const a of aanbieders) {
        assert.ok(!zin(a).includes('die zelf publiceert'),
            `${a.id} valt terug op de algemene zin; vul de dataset aan of voeg een regel toe aan kenmerk()`);
    }
});

test('"als enige geen rente" staat er alleen bij de enige die dat doet', () => {
    const zonder = aanbieders.filter(geenRente);
    for (const a of aanbieders) {
        if (!zin(a).includes('Als enige')) continue;
        assert.deepEqual(zonder.map((x) => x.id), [a.id],
            `${a.id} claimt als enige geen rente te rekenen, maar dat geldt voor ${zonder.length} aanbieders`);
        assert.ok(zin(a).includes(`de ${aanbieders.length} vergeleken`));
    }
});

test('"langste" en "kortste" looptijd kloppen en zijn strikt uniek', () => {
    for (const a of aanbieders) {
        const s = zin(a);
        if (!/langste|kortste/.test(s)) continue;
        const genoemd = getal(s, /Met (\d+) maanden/);
        const soort = s.includes('voor een verbouwing') ? 'verbouw' : 'nieuwbouw';
        const mij = uiterste(a, soort);
        assert.equal(genoemd, mij, `${a.id}: genoemde looptijd wijkt af van de dataset`);
        const rest = aanbieders.filter((x) => x.id !== a.id).map((x) => uiterste(x, soort)).filter((n) => n != null);
        if (s.includes('langste')) assert.ok(mij > Math.max(...rest), `${a.id} is niet strikt de langste`);
        else assert.ok(mij < Math.min(...rest), `${a.id} is niet strikt de kortste`);
    }
});

test('wat er over de duur van de vergoeding staat, klopt met de dataset', () => {
    for (const a of aanbieders) {
        const s = zin(a);
        const max = uiterste(a, 'verbouw');
        const duur = a.rentevergoeding?.vergoedingMaanden?.verbouw;

        if (s.includes('stopt bij')) {
            assert.equal(getal(s, /na (\d+) maanden/), duur, `${a.id}: verkeerde vergoedingsduur`);
            assert.equal(getal(s, /tot (\d+) maanden open/), max, `${a.id}: verkeerde uiterste looptijd`);
            assert.ok(duur < max, `${a.id}: de vergoeding stopt niet eerder dan het depot`);
            assert.ok(!a.rentevergoeding.vergoedingNaVerlengingOnbekend,
                `${a.id}: de bron laat open of de vergoeding doorloopt, dus "stopt na" is te stellig`);
        }

        if (s.includes('de volle')) {
            assert.equal(getal(s, /de volle (\d+) maanden/), max, `${a.id}: verkeerde looptijd`);
            assert.ok(duur >= max, `${a.id}: de vergoeding haalt het einde van het depot niet`);
            assert.ok(!a.rentevergoeding.vergoedingNaVerlengingOnbekend,
                `${a.id}: de bron laat open of de vergoeding doorloopt`);
        }
    }
});

test('wat de zin over de bron openlaat, laat de bron ook echt open', () => {
    for (const a of aanbieders) {
        const s = zin(a);
        if (s.includes('Of de depotvergoeding doorloopt')) {
            assert.ok(a.rentevergoeding?.vergoedingNaVerlengingOnbekend, `${a.id}: de bron zegt dit wel`);
        }
        if (s.includes('niet met hoeveel maanden')) {
            assert.ok(a.verlengingMaanden?.mogelijkMaarDuurOnbekend, `${a.id}: de bron noemt de duur wel`);
        }
        if (s.includes('publiceert geen verlenging')) {
            assert.ok(a.verlengingMaanden?.geenVerlengingGepubliceerd, `${a.id}: de bron noemt verlenging wel`);
            assert.equal(getal(s, /de (\d+) maanden standaardlooptijd/), a.looptijdVerbouwMaanden);
        }
    }
});

test('"laat zelf weten" en "gaat vanzelf" gelden alleen waar de dataset dat zegt', () => {
    for (const a of aanbieders) {
        const s = zin(a);
        if (s.includes('laat zelf weten')) {
            assert.equal(a.verlengingAanvragen?.soort, 'bericht-van-bank', `${a.id}: bericht niet in de dataset`);
            const zelfde = aanbieders.filter((x) => x.verlengingAanvragen?.soort === 'bericht-van-bank');
            assert.ok(zelfde.length * 2 < aanbieders.length,
                'de zin noemt dit een uitzondering, maar het geldt voor de helft of meer');
        }
        if (s.includes('gaat vanzelf')) {
            assert.equal(a.verlengingAanvragen?.status, 'niet-van-toepassing', `${a.id}: niet in de dataset`);
        }
        if (s.includes('betaal je rekeningen zelf')) {
            assert.equal(a.opnamemethode, 'zelf-betalen', `${a.id}: niet in de dataset`);
            assert.equal(aanbieders.filter((x) => x.opnamemethode === 'zelf-betalen').length, 1,
                'de zin suggereert dat dit uitzonderlijk is, maar meer aanbieders doen het');
        }
    }
});

test('het aantal niet-gepubliceerde voorwaarden klopt', () => {
    const VELDEN = ['maxPerOpname', 'verlengingAanvragen', 'doorlooptijdUitbetaling', 'voorschieten', 'eigenArbeid', 'restant'];
    for (const a of aanbieders) {
        const s = zin(a);
        if (!s.includes('van de voorwaarden in deze vergelijking niet')) continue;
        const leeg = VELDEN.filter((k) => a[k] == null || a[k].status === 'niet-gepubliceerd').length;
        assert.equal(getal(s, /publiceert (\d+) van de voorwaarden/), leeg, `${a.id}: verkeerd aantal`);
        assert.ok(leeg >= 2, `${a.id}: minder dan twee gaten, dan is dit geen kenmerk`);
    }
});
