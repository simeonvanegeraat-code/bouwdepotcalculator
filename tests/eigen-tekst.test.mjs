/**
 * De poort op eigen tekst (scripts/eigen-tekst.mjs).
 *
 * Reden: de site is twee keer door AdSense afgewezen met "content van weinig
 * waarde", en de meting wees naar lopende tekst die op dertien pagina's
 * hetzelfde was. Deze test houdt dat tegen bij de volgende wijziging aan een
 * generator, zodat het niet opnieuw ongemerkt ontstaat.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
    aandeelEigenTekst, aanbiederPaginas, lopendeTekst, ondergrensVoor, paginas,
    ONDERGRENS, ONDERGRENS_AANBIEDER, MINIMUM_REEKSEN,
} from '../scripts/eigen-tekst.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const aanbieders = aanbiederPaginas(ROOT);
const rijen = aandeelEigenTekst(paginas(ROOT));
const gemeten = rijen.filter((r) => r.aandeel != null);

test('de meting kijkt naar lopende tekst, niet naar labels en waarden', () => {
    // Zou de meting ook <dt> en <dd> meenemen, dan telt ze de labels van de
    // voorwaardentabel als herhaling, terwijl die op elke pagina gelijk horen
    // te zijn. Dat was precies de fout in de eerste opzet van deze poort.
    const html = `<main>
        <p>Dit is lopende tekst.</p>
        <dl><dt>Looptijd verbouwing</dt><dd>24 maanden</dd></dl>
        <ul><li>Ook lopende tekst.</li></ul>
    </main>`;
    const woorden = lopendeTekst(html);
    assert.ok(woorden.includes('lopende'), 'tekst uit een <p> hoort mee te tellen');
    assert.ok(woorden.includes('ook'), 'tekst uit een <li> hoort mee te tellen');
    assert.ok(!woorden.includes('looptijd'), 'een label uit <dt> hoort niet mee te tellen');
    assert.ok(!woorden.includes('maanden'), 'een waarde uit <dd> hoort niet mee te tellen');
});

test('kop en voettekst tellen niet mee', () => {
    const html = '<header><p>Rekenhulpen</p></header><p>De inhoud.</p><footer><p>Methodologie</p></footer>';
    const woorden = lopendeTekst(html);
    assert.deepEqual(woorden, ['de', 'inhoud.']);
});

test('elke pagina haalt haar ondergrens', () => {
    const zakkers = gemeten.filter((r) => r.aandeel < ondergrensVoor(r.bestand, aanbieders));
    assert.deepEqual(zakkers.map((r) => `${r.bestand} ${r.aandeel}%`), [],
        'pagina(\'s) onder de ondergrens: draai "npm run check:eigen-tekst" voor de hele tabel');
});

test('de ondergrens zakt niet mee met een pagina die achteruitgaat', () => {
    // Een vloer die ver onder de werkelijkheid ligt bewaakt niets meer. Komt
    // een groep structureel hoger uit, dan hoort de vloer in
    // scripts/eigen-tekst.mjs omhoog, met de datum erbij.
    const SPELING = 15;
    for (const [naam, grens, hoort] of [
        ['aanbieders', ONDERGRENS_AANBIEDER, (r) => aanbieders.has(r.bestand)],
        ['overige pagina\'s', ONDERGRENS, (r) => !aanbieders.has(r.bestand)],
    ]) {
        const groep = gemeten.filter(hoort);
        assert.ok(groep.length, `geen pagina's in de groep ${naam}`);
        const laagste = Math.min(...groep.map((r) => r.aandeel));
        assert.ok(laagste - grens <= SPELING,
            `${naam}: de laagste pagina haalt ${laagste}% terwijl de vloer op ${grens}% staat. Zet de vloer hoger.`);
    }
});

test('elke pagina heeft genoeg lopende tekst om te beoordelen', () => {
    const kort = rijen.filter((r) => r.aandeel == null);
    assert.deepEqual(kort.map((r) => `${r.bestand} (${r.reeksen} reeksen)`), [],
        `pagina's met minder dan ${MINIMUM_REEKSEN} reeksen lopende tekst vallen buiten de poort`);
});
