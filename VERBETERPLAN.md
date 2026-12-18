# Verbeterplan BouwdepotCalculator.nl — op weg naar AdSense-goedkeuring

**Datum:** 8 november 2026, bijgewerkt op 18 december 2026
**Status:** voorstel, nog niet goedgekeurd door de eigenaar
**Doel van dit document:** één plan met een enkel doel — de site zo ver krijgen dat een AdSense-beoordelaar hem niet opnieuw afwijst met "content van weinig waarde", zonder de onafhankelijkheid en de rekenkwaliteit op te geven.
**Vervangt:** de vorige versie van dit bestand (11 oktober, bijgewerkt 21 oktober), een groeiplan met AdSense als fase 7. Die versie staat in de git-geschiedenis. Werk daaruit dat niet over AdSense gaat is overgenomen in sectie 10 en niet geschrapt.

**Geen belofte.** Google licht "weinig waarde" niet toe, noemt geen minimum aantal pagina's en geen minimum aan bezoekers. Niemand kan goedkeuring garanderen, dit plan ook niet. Wat het wel doet: het enige signaal wegnemen dat op deze site meetbaar en aantoonbaar zwak is.

---

## 1. Wat we zeker weten

| Gegeven | Stand | Bron |
|---|---|---|
| AdSense-status | Afgewezen, laatst bekende afwijzing 10 september 2026, reden "Content van weinig waarde". Er zijn er minstens twee geweest | vorige versie van dit document, sectie 1 |
| Uitgever-ID | `ca-pub-9252617114074571`, geautoriseerd in `ads.txt` | live gecontroleerd 8 november 2026 |
| Zoekverkeer | 949 klikken in drie maanden, ongeveer tien per dag, geen stijgende of dalende lijn | Search Console 9 juli t/m 8 oktober 2026 |
| Indexering | 32 geïndexeerd, 14 niet: 6 omleidingen, 4 alternatief met canonical, 4 gevonden maar niet geïndexeerd | Search Console, afgelezen 11 oktober 2026 |
| Eigen bezoekstatistieken | Geen. Vercel Web Analytics is betaald en staat uit | besluit 11 oktober 2026 |

**Verouderd.** De Search Console-cijfers zijn van 8 oktober en dus een maand oud. Ze zeggen niets over wat de nieuwe homepage sinds 9 oktober doet. Een verse export is het eerste werk in fase A.

**Wat we niet weten en niet moeten verzinnen:** of er na 10 september nog een afwijzing is geweest, of er een wachttermijn loopt, welke pagina's de beoordelaar heeft bekeken, en wat Google intern onder "weinig waarde" verstaat.

## 2. Wat al in orde is

Gecontroleerd op 8 november 2026 op de live site en in de broncode. Dit hoeft niet opnieuw; het kost alleen tijd en levert geen punten op.

| Onderdeel | Stand | Hoe gecontroleerd |
|---|---|---|
| Verplichte pagina's | Privacy, cookies, gebruiksvoorwaarden, over ons, contact. Met naam, plaats en e-mailadres | tekst van alle 33 pagina's doorgelezen |
| Kloppen die met de site? | Ja. Elke vorm van lokale opslag staat erin, met bewaartermijn; geen statistieken genoemd die niet bestaan | vergeleken met het `localStorage`-gebruik in `src/` |
| `ads.txt` | Live op `/ads.txt`, één `DIRECT`-regel, juiste uitgever-ID | `curl`, HTTP 200 |
| Advertentiecode | Op alle 32 indexeerbare pagina's, niet op de 404 | `grep` over alle HTML |
| Toestemmingsdialoog | Werkt. `__tcfapi` aanwezig, Funding Choices laadt, dialoog opent voor een Nederlandse bezoeker, leveranciersschakelaars staan standaard uit, weigeren kan via "Opties beheren" en "Keuzes bevestigen" | browser, 1100 px en 375 px |
| Titels en beschrijvingen | 32 unieke titels, 32 unieke beschrijvingen, geen enkele dubbel | `grep` en `uniq -d` |
| Canonical | Op elke indexeerbare pagina, naar zichzelf | `grep` over alle HTML |
| 404 | Eigen pagina, `noindex`, geen advertentiecode. Onbekende adressen geven echt 404 | `curl` op drie niet-bestaande adressen |
| Sitemap | Dekt precies de 32 indexeerbare pagina's, geen gat en geen dood adres | lijst vergeleken met de bestanden |
| Interne links | Geen dode link tussen pagina's | elke `href` nagelopen tegen de bestanden |
| Prototypes en demo's | Niet bereikbaar op productie; staan niet in de Vite-ingangen | `curl`, HTTP 404 |
| Omleidingen | `http` naar `https` en zonder `www` naar met `www` werken | `curl -I` |
| Tests | 322 van 322 geslaagd | `npm test` |
| Consolefouten | Geen op de homepage | browser |

**Eén kleinigheid:** zonder `www` geeft een 307 (tijdelijk) in plaats van een 308. Geen AdSense-punt, wel netter om recht te zetten.

## 3. De diagnose: waar "weinig waarde" vandaan komt

Op 21 oktober is dit al vastgesteld. Op 8 november heb ik het opnieuw en scherper gemeten, met reeksen van vijf woorden, **met kop en voettekst eruit**, zodat het geen meetfout van de navigatie kan zijn.

### 3.1 Het aandeel eigen tekst per pagina

| Groep | Pagina's | Eigen tekst |
|---|---|---|
| Aanbiederpagina's | 13 | **17–37%** (ASN 17%, Florius 22%, ABN AMRO 22%, Rabobank 29%, ING 37%) |
| Voorwaardenvergelijking | 1 | 36% |
| Declaratiegids | 1 | 45% |
| Rekenpagina's en uitleg | 17 | **83–92%** |

Veertien van de 32 indexeerbare pagina's — 44% van de site — bestaat voor meer dan de helft uit tekst die ergens anders op de site ook staat. Elke rekenpagina springt naar 83% of hoger. De breuk ligt dus niet bij het sjabloon van de site, maar bij de generator van de aanbieders.

### 3.2 Waar het in de aanbiederpagina's zit

Gemiddeld per aanbiederpagina, gemeten over alle dertien. Dit is de stand **vóór** B.1; wat B.1 heeft opgeleverd staat in sectie 5.

| Sectie | Woorden | Eigen tekst | Oordeel |
|---|---|---|---|
| Alle gepubliceerde voorwaarden | 331 | 81% | **Houden.** Dit is het eigen onderzoek |
| Bijzonderheden | 103 | 95% | **Houden.** Per bank echt anders |
| Waar een declaratie bij X aan moet voldoen | 141 | 65% | **Houden**, maar de inleiding is sjabloon |
| Bron en controle | 49 | 39% | Houden; korter kan |
| Kop en inleiding | 56 | 52% en 11% | Inleiding herschrijven per bank |
| Een depot bij X, maand voor maand | 259 | **23%** | Inkorten tot de tijdlijnrij van die bank |
| Wat stilstaand geld kost bij X | 127 | **17%** | Vervangen door een bedrag uit de rekenkern |
| Hoe dit zich verhoudt tot de andere aanbieders | 115 | **6%** | Schrappen; de vergelijking doet dit al |
| Wat je bij X zelf moet navragen | 89 | **16%** | Terugbrengen tot de vragenlijst zelf |
| Rekenen met deze voorwaarden | 47 | **0%** | Schrappen; drie linkkaarten die ook elders in de tekst staan |
| Onafhankelijkheidsverklaring | 50 | **0%** | **Houden.** Dertien keer identiek, maar dit is de verklaring dat wij niet met de genoemde banken samenwerken. Die schrappen om een meetgetal op te poetsen is precies verkeerd |

Samen 712 van de 1.367 woorden — **52% van de pagina** — in secties met 25% eigen tekst of minder. Dat is wat een beoordelaar ziet als hij drie aanbiederpagina's achter elkaar opent.

### 3.3 Wat dit níét is

- **Geen tekort aan pagina's.** 32 geïndexeerde pagina's is ruim; Google noemt geen minimum.
- **Geen gekopieerde tekst van derden.** De bankgegevens zijn samengevat en elke pagina noemt bron en controledatum.
- **Geen techniekprobleem.** Zie sectie 2.
- **Geen ontbrekende rechtspagina's.** Die zijn er en ze kloppen.
- **Waarschijnlijk niet het bezoekersaantal.** Tien klikken per dag is dun, maar Google noemt geen drempel en wijst niet af op verkeer alleen.

## 4. Fase A — Meten voordat we bouwen (deze week, eigenaar)

Zonder deze vier dingen bouwen we blind.

| # | Wat | Wie |
|---|---|---|
| A.1 | Search Console-export over 9 oktober t/m 8 november: per pagina en per zoekvraag. Het eerste zicht op de nieuwe homepage | eigenaar levert, Claude analyseert |
| A.2 | In AdSense nakijken: is er na 10 september nog een afwijzing geweest, staat er een wachttermijn, en wat zegt het beoordelingsvenster precies | eigenaar |
| A.3 | De 4 pagina's "gevonden, niet geïndexeerd" en de 4 "alternatief met canonical" opzoeken. Wat Google niet heeft opgehaald, kan een beoordelaar ook niet meewegen | eigenaar levert de lijst |
| A.4 | Positie van de homepage op "bouwdepot berekenen" (was 3,4) | eigenaar |

**Poort:** A.1 en A.2 zijn er voordat fase B begint. Blijkt uit A.2 dat er een wachttermijn loopt, dan verandert dat de planning, niet het werk.

## 5. Fase B — Het sjabloon uit de aanbiederpagina's (het hoofdwerk)

Dit is de enige wijziging die het gemeten probleem uit sectie 3 rechtstreeks aanpakt. Werk in `scripts/build-voorwaarden.mjs`; de pagina's zijn gegenereerd, dus de bron wordt aangepast, niet de uitvoer.

### B.1 Schrappen — **gedaan op 8 november 2026**

| Sectie | Waarom |
|---|---|
| "Rekenen met deze voorwaarden" | 0% eigen tekst. Drie linkkaarten naar de vergelijking, de depotplanner en de declaratiegids |
| "Hoe dit zich verhoudt tot de andere aanbieders" | 6% eigen tekst. Drie zinnen met andere getallen. De vergelijkingspagina doet dit beter en bestaat al |

De onafhankelijkheidsverklaring onderaan blijft staan. Die is óók dertien keer identiek, maar het is een verklaring, geen vulling.

**Wat het opleverde.** Beide secties zijn uit `scripts/build-voorwaarden.mjs` verwijderd, inclusief de functie `vergelijkendeContext`. De dertien pagina's zijn opnieuw gegenereerd: 30 regels korter elk, 162 woorden minder, geen andere wijziging in de diff.

| | Vóór | Na |
|---|---|---|
| Eigen tekst, laagste (ASN) | 17% | 21% |
| Eigen tekst, hoogste (ING) | 37% | 38% |
| ABN AMRO / Florius | 22% | 26% |
| Rabobank | 29% | 33% |

Ongeveer vier procentpunt winst, en 322 van de 322 tests blijven groen. **De toen voorgestelde ondergrens van 60% is hiermee niet gehaald en was ook niet te halen**: de resterende sjabloontekst zit in B.2. Dat zijn "maand voor maand" (259 woorden, 23% eigen), "wat stilstaand geld kost" (127, 17%), "wat je zelf moet navragen" (89, 16%) en de inleiding (25, 11%) — samen 500 woorden die nog steeds grotendeels hetzelfde zijn.

**Vervolglinks gecontroleerd.** Door het schrappen van de linkkaarten verliest de pagina geen enkele uitgaande route: de vergelijking staat in het kruimelpad, de depotplanner in de tijdlijnsectie, de renteverliesberekening in de kostensectie en de declaratiegids bij elke declaratie-eis. Nagelopen op `bouwdepot-ing.html` in de browser.

### B.2 Inkorten en per bank maken

| Sectie | Nu | Straks |
|---|---|---|
| "Een depot bij X, maand voor maand" | 259 woorden, 23% eigen. Twee tijdlijnen (verbouwing en nieuwbouw) met dezelfde inleiding en dezelfde vaste regels | Eén tijdlijn, alleen de rijen die bij deze bank afwijken, zonder inleidende alinea |
| "Wat stilstaand geld kost bij X" | 127 woorden, 17% eigen. Een algemene uitleg met de naam ingevuld | Eén doorgerekend bedrag uit `src/domain/`, met het tarief van déze bank, plus één zin. Bewaakt door een test |
| "Wat je bij X zelf moet navragen" | 89 woorden, 16% eigen | Alleen de vragenlijst, zonder de vaste inleiding van drie zinnen |
| Inleiding onder de H1 | 25 woorden, 11% eigen | Eén zin die zegt wat déze bank anders doet, afgeleid uit de dataset |

**Gedaan op 8 november 2026.** De tijdlijn staat nu één keer zodra verbouwing en nieuwbouw op dezelfde maand vallen, met per regel alleen de uitleg die voor beide geldt; lopen ze uiteen, dan blijven twee kolommen staan. De kostensectie begint met een bedrag in plaats van een alinea. De inleidingen van de tijdlijn- en navraagsectie zijn weg of ingekort. Onder elke H1 staat `kenmerk()`: dertien verschillende zinnen, uit de dataset gerekend, bewaakt door `tests/aanbieder-kenmerk.test.mjs` (8 tests, onder meer dat "als enige" en "de langste" strikt uniek zijn en dat niets beweerd wordt wat de bron openlaat). 330 van de 330 tests groen.

| Sectie | Woorden vóór | Na |
|---|---|---|
| Maand voor maand | 259 | 173 |
| Wat stilstaand geld kost | 127 | 105 |
| Wat je zelf moet navragen | 89 | 74 |
| Hele pagina | 1.367 | 1.088 |

Eigen tekst per pagina: 17–37% bij de start, 21–38% na B.1, **23–39% nu**.

### B.5 De poort — **verlegd en gebouwd op 18 december 2026**

De 60% is niet gehaald, en de meting laat zien waarom. De pagina uitgesplitst naar wat voor soort tekst het is, gemiddeld over de dertien:

| Soort | Woorden per pagina | Eigen tekst |
|---|---|---|
| Labels in de tabel (`dt`) | 62 | **9%** |
| Waarden uit de bron (`dd`) | 421 | **85%** |
| Lopende tekst (`p`, `li`) | 510 | **39%** |

De gegevens zelf zijn voor 85% uniek — dat deel was het probleem nooit. De labels zijn per definitie overal gelijk: een vergelijking die "Looptijd verbouwing" dertien keer anders noemt, is geen vergelijking meer. Een ondergrens van 60% over de hele pagina kan een datavergelijking dus niet halen, hoe goed de inhoud ook is.

**Besloten op 18 december 2026:** de poort meet de lopende tekst — wat in een `<p>` of `<li>` staat, met kop en voettekst eruit. Dat is wat wij zelf schrijven en wat een beoordelaar als tekst leest. Labels en waarden tellen niet mee.

Gemeten per pagina viel de site in twee scherp gescheiden groepen uiteen:

| Groep | Pagina's | Eigen lopende tekst |
|---|---|---|
| Aanbieders | 13 | 26% (ASN) tot 55% (ING) |
| Alle overige | 20 | 85% (bouwdepot berekenen) tot 100% |

De voorwaardenvergelijking komt er met 86% heel anders uit dan de 36% van de oude meting. Dat bevestigt de diagnose: die pagina is één grote tabel, en de oude meting rekende haar labels als herhaling aan.

**Daarom twee vloeren, geen streefwaarde.** Eén gezamenlijke grens die de aanbieders laat passeren, zou de twintig andere pagina's ongemerkt laten verslechteren.

- Aanbieders: **22%**
- Overige pagina's: **80%**

Elke vloer staat een paar punten onder de laagste pagina van zijn groep. Nieuwe sjabloontekst valt zo meteen op, terwijl de huidige stand niet rood staat.

**Gebouwd.** `scripts/eigen-tekst.mjs` doet de meting, `npm run check:eigen-tekst` toont de hele tabel, en `tests/eigen-tekst.test.mjs` laat `npm test` falen zodra een pagina onder haar vloer zakt. Vijf tests: twee controleren dat de meting zelf naar het juiste kijkt (labels en waarden tellen niet mee, kop en voettekst evenmin), één bewaakt de vloeren, één eist dat een vloer omhoog gaat zodra een groep er meer dan 15 punten boven uitkomt, en één vangt pagina's met te weinig tekst om te beoordelen.

Daarbij viel op dat `npm run build` de tests vóór de generatoren draaide: wie een generator aanpaste en de build draaide, testte de HTML van de vorige keer. De volgorde is omgedraaid, zodat de poort ook werkelijk de nieuwe pagina's ziet.

**De 22% is geen eindpunt maar de openstaande schuld uit B.3.** Die hefboom is geen generatorwerk: meer eigen waarnemingen per aanbieder in "Bijzonderheden" (nu 103 woorden, 95% eigen). Dat is bronwerk. Wat in de lopende tekst van de aanbieders nog zwaar meeweegt is de vragenlijst bij "zelf navragen", uit één gedeelde set van twaalf vragen. Korter kan, maar per bank anders formuleren zou variëren om het variëren zijn — precies wat we niet doen.

### B.3 Uitbreiden waar het eigen is

Niet alleen snijden. De 331 woorden van "Alle gepubliceerde voorwaarden" (81% eigen) en de 103 van "Bijzonderheden" (95% eigen) zijn wat de pagina waard maakt. Waar een aanbieder opvallend afwijkt, hoort dat in "Bijzonderheden" te staan — dat is per bank handwerk in de dataset, niet in de generator.

### B.4 Verwachte uitkomst

Rekensom, geen belofte: 1.367 min 712 geschrapte of ingekorte woorden, plus wat B.2 en B.3 teruggeven, komt uit rond **700 à 800 woorden per aanbieder met naar schatting 70 tot 85% eigen tekst**. Korter en scherper. Dat is de bedoeling: een korte pagina die iets zegt telt zwaarder dan een lange die zichzelf herhaalt.

*(De poort zelf staat hierboven, onder B.5. Hij is op 18 december 2026 verlegd naar de lopende tekst en gebouwd.)*

**Klaar wanneer:** elke aanbiederpagina haalt de ondergrens, `npm test` is groen, en drie aanbiederpagina's achter elkaar lezen niet meer als dezelfde pagina met andere getallen.

## 6. Fase C — Wat al gebouwd is, live zetten

Deze staan op `redesign/nieuwbouw-voorbeeld` en zijn op 8 november níét op productie; ik heb de live pagina's ermee vergeleken.

| # | Wat | Stand |
|---|---|---|
| C.1 | Doorgerekend voorbeeld op `nieuwbouw.html`: grafiek, één uitgewerkte maand, maandtabel. Bewaakt door `tests/nieuwbouw-voorbeeld.test.mjs` | gebouwd, niet live |
| C.2 | Antwoord met bedragen bovenaan `bouwrente-nieuwbouw.html` en `dubbele-lasten-nieuwbouw.html`; de drie voorbeelden van dubbele lasten in één tabel. Bewaakt door twee tests | gebouwd, niet live |
| C.3 | Voettekst uit `data/navigatie.json`, overal gelijk, met de gebruiksvoorwaarden | gebouwd, niet live |
| C.4 | Verbouwroute "tijdens de verbouwing": wat de extra lening per maand kost terwijl er verbouwd wordt | klaar om live te gaan |

Waarom dit meetelt voor AdSense: 447 van de 2.469 nieuwbouwvertoningen vragen letterlijk om een voorbeeld. Een pagina die bij binnenkomst een leeg formulier toont is voor een beoordelaar lastiger te waarderen dan een pagina die meteen een doorgerekend antwoord laat zien. Het is bovendien werk dat al af is.

**Klaar wanneer:** live, en in Search Console met URL-inspectie opnieuw aangeboden.

## 7. Fase D — Randvoorwaarden (eigenaar, grotendeels buiten de code)

| # | Wat | Waarom |
|---|---|---|
| D.1 | In AdSense, bij Privacy en berichten, de knop "Niet toestemmen" aanzetten in de eerste laag, en nagaan of een bezoeker zijn keuze daarna kan wijzigen | Weigeren kan nu pas in twee stappen. Op 22 oktober geparkeerd; het vorige plan zei zelf: oppakken vóór een nieuwe aanvraag. Voor de Autoriteit Persoonsgegevens is "weigeren even makkelijk als accepteren" geen detail |
| D.2 | Laten nagaan of een site met advertentie-inkomsten naam en adres moet vermelden | Juridische vraag; hoort bij iemand met die kennis |
| D.3 | De 307 naar `www` een 308 maken | Opruimwerk |
| D.4 | Geen advertentievakken plaatsen vóór goedkeuring | Voor de beoordeling is de code op de pagina genoeg. Posities ontwerpen we pas na goedkeuring, en dan volgens sectie 10 van `SEO_ADSENSE.md`: nooit tussen invoer en uitkomst |

## 8. De poort: wanneer aanvragen

Niet eerder dan wanneer deze vier waar zijn:

1. Fase B is live en elke aanbiederpagina haalt de ondergrens uit B.5.
2. Fase C is live.
3. D.1 is geregeld.
4. De gewijzigde pagina's zijn opnieuw opgehaald door Google. Te zien aan de datum "laatst gecrawld" in de URL-inspectie van drie aanbiederpagina's en `nieuwbouw.html`.

Punt 4 kost tijd die wij niet bepalen. Reken op **vier tot zes weken na livegang** voordat de aanvraag zin heeft. Eerder aanvragen betekent dat de beoordelaar de oude versie te zien krijgt.

**Bij de aanvraag zelf:** niets anders doen dan opnieuw indienen. Geen tekst erbij, geen pagina's erbij, geen advertentievakken. Noteer de datum van indienen in dit document.

**Bij een volgende afwijzing.** Vooraf afgesproken, zodat het niet in teleurstelling wordt besloten:

- Eerst A.2 opnieuw: staat er een andere reden dan "weinig waarde"? Dan gaat het plan over die reden.
- Staat er weer "weinig waarde", dan **niet** opnieuw pagina's bijbouwen. De twee overgebleven mogelijkheden zijn: wachten tot het verkeer substantieel is gegroeid, of de aanbiederpagina's opgeven en hun inhoud opnemen in de vergelijkingspagina. Dat laatste is een echte keuze met SEO-verlies; die bespreken we dan, niet nu.
- Derde mogelijkheid: accepteren dat AdSense niet past en de vraag omdraaien naar wat de site anders zou kunnen opleveren. Zonder beslissing van de eigenaar gebeurt dat niet.

## 9. Wat we niet doen

- **Geen nieuwe pagina's en geen nieuwe rekentool** om het aantal op te hogen. Dat was de analyse van 21 oktober en dat blijft staan: het probleem is niet te weinig, het is te veel van hetzelfde.
- **Geen algemene artikelen** over wat een bouwdepot is. Die staan er al tientallen keren, en ze zijn precies wat "weinig waarde" betekent.
- **Geen pagina per bedrag of per stad.**
- **Geen extra aanbieders.**
- **Geen advertentievakken vóór goedkeuring.**
- **Geen opbrengstschattingen.** We weten de opbrengst per bezoeker pas als er advertenties draaien.
- **Geen verzonnen bankgegevens** om een gat in een pagina te vullen. "Niet gepubliceerd" blijft "niet gepubliceerd"; dat is juist het eigen karakter van de dataset.

## 10. Werk dat niet over AdSense gaat

Overgenomen uit de vorige versie zodat het niet verdwijnt. Het concurreert met fase B en C en wacht dus.

| Onderwerp | Stand |
|---|---|
| `renteverlies-bouwdepot.html` opnemen in bouwdepot berekenen, met een 301 en een SEO-plan | Open. Besluit van 14 oktober. 32 vertoningen; geen AdSense-hefboom |
| "Hoeveel bouwdepot kan ik krijgen": 3.3, de positie volgen, URL-inspectie aanvragen | Open |
| Bankdata: wekelijkse bronbewaking, per kwartaal met de hand de vier aanbieders die automatisch ophalen blokkeren (Rabobank, ING, MUNT, Allianz). Zichtbaar logboek per aanbieder | Doorlopend |
| De omzetting naar "je" uit de generatoren halen nu de dataset zelf "je" zegt | Open |
| Laadsnelheid meten met PageSpeed Insights op homepage, rekenpagina en nieuwbouw | Open |
| Handmatig testen: afdrukken, toetsenbordbediening, Safari, een echte telefoon, 1440 px | Open |
| Aanraakvlakken van links in lopende tekst onder 40 px | Open |
| Het 3D-huis op stappenplan en verbouwpagina: 140 kB voor versiering | Open |
| Schrijfregels uit `CLAUDE.md` sectie 9 toepassen op de overige rekenpagina's | Open |
| Downloadbare templates (declaratielogboek, meerwerklijst, offertes vergelijken) | Geparkeerd 13 oktober |

## 11. Risico's

| Risico | Wat we weten | Wat we doen |
|---|---|---|
| Google wijst opnieuw af | Geen toelichting, geen drempel | Sectie 8 ligt vooraf vast |
| Kortere aanbiederpagina's verliezen posities | Ze staan nu op 7 tot 14 en leveren samen 24 klikken per drie maanden. Wat eruit gaat is tekst die elders op de site al staat, geen bankgegeven | Posities van vijf aanbieders wekelijks volgen na livegang. Het geschrapte is in git terug te halen |
| De homepage verliest "bouwdepot berekenen" | Positie 3,4 op 8 oktober, daarna onbekend | A.4, en het noodplan uit de vorige versie blijft: de volledige rekentool terug bovenaan de homepage |
| Tien bezoekers per dag blijft tien | Posities reageren traag | Niet oplosbaar binnen dit plan. AdSense-goedkeuring maakt de site niet drukker; dat is sectie 10-werk |
| Bankdata veroudert tijdens het werk | Vier aanbieders zonder vangnet | Bronbewaking loopt door tijdens fase B |
| Het werk verzandt | Fase B raakt dertien pagina's tegelijk | B.5 maakt "klaar" meetbaar, zodat het een afrondbare taak is |

## 12. Beslissingen voor de eigenaar

1. **Akkoord met de diagnose?** Dat de aanbiederpagina's het probleem zijn, en niet het aantal pagina's of het ontwerp.
2. **Akkoord met inkorten in plaats van uitbreiden?** Fase B maakt dertien pagina's korter. Dat voelt tegennatuurlijk als het oordeel "weinig waarde" was.
3. ~~De ondergrens uit B.5~~ Besloten op 18 december: meten over de lopende tekst, met twee vloeren (22% voor aanbieders, 80% voor de rest). Gebouwd en in `npm test`.
4. **D.1:** gaat de weigerknop aan? Het is een instelling van een paar minuten, maar wel een voorwaarde.
5. **Volgorde:** eerst B (het hoofdwerk, enkele dagen) en dan C live, of eerst C live omdat het al af is?

## 13. Waar het werk staat

**Gedaan:** B.1 en B.2 op 8 november 2026, B.5 op 18 december 2026. Alles op `redesign/nieuwbouw-voorbeeld`. Nog niet gecommit en niet live.

**Nu aan de beurt:**
1. A.1 en A.2 bij de eigenaar.
2. B.3, bronwerk: meer eigen waarnemingen per aanbieder in "Bijzonderheden". Dat is wat het aandeel eigen tekst nog eerlijk kan laten stijgen, en wat de vloer van 22% omhoog brengt.
3. Fase C live zetten.
