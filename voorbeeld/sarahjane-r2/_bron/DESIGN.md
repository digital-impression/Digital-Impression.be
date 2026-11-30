# DESIGN.md · Sarah-Jane, schoonheidssalon Tongeren

Bron (fase 1): awesome-design-md, `oura/DESIGN.md`. Gekozen omdat Oura een rustig, warm, foto-gedreven wellness-systeem is: papierkleurige ondergrond, lichte serif voor gevoel, neutrale grotesk voor feiten, één beslissende actiekleur. Dat past bij een salon met een professionele fotoreeks.

Regel: alles op de pagina gebruikt enkel waarden uit dit bestand. Als een skill botst met DESIGN.md, wint DESIGN.md.

## Kleuren

| Token | Waarde | Rol |
|---|---|---|
| canvas | #f7f1e8 | Standaard ondergrond (warm papier) |
| surface | #ffffff | Kaarten, invoervelden op canvas |
| ink | #1c1b1a | Koppen en lopende tekst op canvas |
| stone | #4a4741 | Secundaire tekst, links, outline-knoppen, wordmark |
| ash | #6e6c69 | Meta-tekst, kleine bijschriften (was #838280, zie review) |
| hairline | #e1dcd3 | 1px scheidingslijn op canvas |
| primary | #b8235a | De ene actiekleur: enkel de hoofdknop (zie review: overschreven) |
| primary-deep | #9c1c4b | Hover en pressed van de hoofdknop |
| on-primary | #ffffff | Tekst op primary |
| clay | #6b443d | Accentband (Over mij) |
| espresso | #39221e | Diepe tekst op lichte accenten |
| gold-deep | #684d07 | Tekst in goudtint (sterren, kleine accenten op canvas) |
| gold-soft | #ddaa61 | Sterren en accenten op donker |
| sage-pale | #ced4b8 | Zachte accentvlakken |
| ink-band | #19191c | Donkere band (reviews) en footer |
| on-dark | #ffffff | Tekst op ink-band en clay |
| mute | #a8a5a0 | Secundaire tekst enkel op ink-band (7,15:1) |
| error | #b8321c | Foutmeldingen bij velden (was #e33a22, zie review) |

Kleurdiscipline: earth-tones voor vlakken en details, nooit voor knoppen. Primary enkel op de hoofdknop "Maak een afspraak".

## Typografie

Display: **Newsreader** (variabel, opsz hoog, gewicht 300), vervangt het betaalde Editorial New. Tekst: **Hanken Grotesk** (variabel), vervangt AkkuratLL. Beide zelf gehost via Fontsource. Beide substituten staan zo in de Oura-bron.

| Token | Letter | Desktop | Mobiel | Gewicht | Regelhoogte | Gebruik |
|---|---|---|---|---|---|---|
| display | Newsreader | 104px | 48px | 300 | 1.04 | Hero-kop |
| h1 | Newsreader | 64px | 40px | 300 | 1.1 | Sectiekoppen groot |
| h2 | Newsreader | 40px | 32px | 300 | 1.15 | Sectiekoppen |
| title | Hanken | 24px | 22px | 400 | 1.25 | Kaarttitels, groepen in de prijslijst |
| lead | Newsreader | 24px | 21px | 300 | 1.35 | Intro onder een kop (was 100, zie review) |
| body-lg | Hanken | 20px | 18px | 400 | 1.5 | Benadrukte tekst |
| body | Hanken | 17px | 16px | 400 | 1.55 | Lopende tekst |
| button | Hanken | 16px | 16px | 600 | 1 | Knoppen |
| ui | Hanken | 14px | 14px | 400 | 1.4 | Nav, kleine labels, prijs-meta |
| eyebrow | Hanken | 12px | 12px | 700 | 1.2 | Overline in hoofdletters, tracking 0.08em |

Principes: serif voor gevoel, sans voor feiten. Grootte maakt hiërarchie, niet vet. Geen cursief in koppen.

## Spacing

Basis 8px (4px voor fijne stappen).
`xxs 4 · xs 8 · sm 12 · md 16 · lg 24 · xl 32 · 2xl 48 · 3xl 64 · 4xl 96 · 5xl 128`
Sectie-ritme: 128px boven en onder op desktop, 80px op mobiel. Kaartbinnenkant `lg` (24). Container max 1280px, zijmarge 32px desktop, 20px mobiel.

## Radius

`none 0 · xs 4 · sm 8 · md 12 · lg 24 · xl 40 · full 9999`
Pill-knoppen `full`. Kaarten `lg`. Grote beeldkaarten `xl`. Full-bleed foto's `none`. Invoervelden `md`.

## Schaduw

Bijna nooit. Niveau 1 (kaart op donkere band): `0 1px 2px rgba(0,0,0,.06), 0 8px 24px rgba(0,0,0,.08)`. Scheiding gebeurt met kleurwerelden en hairlines.

## Beweging (Emil Kowalski)

`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` · `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` · `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`
- Knop: `:active` scale 0.97, 160ms ease-out. Hover-kleur 150ms ease.
- Hero-entree één keer bij laden: opacity 0 → 1 en translateY 8px → 0, 500ms ease-out, 60ms na elkaar. Geen fade-in op elke sectie.
- Foto in een kaart: hover scale 1.03, 300ms ease-out, enkel bij `(hover: hover) and (pointer: fine)`.
- Gsm-menu: paneel van boven, transform translateY(-8px) + opacity, 240ms ease-drawer, met `@starting-style`.
- Nooit ease-in, nooit scale(0), nooit `transition: all`. Alles stil bij `prefers-reduced-motion`.

## Componenten

- **announcement-bar**: canvas, ink, eyebrow-letter. Draagt de strook "Dit is een voorbeeldsite".
- **nav-bar**: canvas, links in stone op ui. Wordmark (logo-d) links, hoofdknop rechts. Onder 1024px een menuknop.
- **button-primary**: primary, on-primary, button, radius full, hoogte 48, padding 0 24.
- **button-outline-stone**: canvas, stone, rand 1px stone, radius full.
- **button-on-dark**: canvas-achtergrond, stone tekst, radius full.
- **eyebrow-label**: hoofdletters, 12/700, tracking 0.08em, ink (stone op canvas toegestaan).
- **stat-badge**: cirkel, canvas op clay of rand hairline, title-letter.
- **treatment-card** (Oura person-card): staand beeld 4:5, radius lg, titel + "vanaf"-prijs eronder.
- **price-row**: naam links (body), meta in ash (ui), prijs rechts in tabular nums, hairline eronder.
- **review-card** (Oura news-card): canvas-kaart op ink-band, radius lg, padding lg, schaduw niveau 1.
- **text-input**: surface, ink, rand hairline, radius md, hoogte 48; focus: rand stone en ring 3px primary 20%. Fout: rand error + tekst error onder het veld.
- **footer**: ink-band, on-dark, body (16), kolommen.

## Fase 2 review (Taste en Impeccable), wat ik veranderde

| Vondst | Was | Nu |
|---|---|---|
| Contrast ash op canvas | #838280 = 3,42:1 | #6e6c69 = 4,66:1 |
| Contrast mute op canvas | #a8a5a0 = 2,19:1 | mute enkel nog op ink-band (7,15:1) |
| Contrast gold als tekst | #af751b = 3,47:1 | tekst in gold-deep; gold-soft enkel op donker |
| Contrast error | #e33a22 = 3,82:1 | #b8321c |
| Contrast actieknop | blauw #2a72de = 4,61:1 | rose #b8235a = 6,13:1 |
| Twee niveaus van 40px (heading-2 serif en heading-3 sans) | 40 en 40 | h2 40 serif, title 24 sans |
| Display en heading-1 te dicht bij elkaar voor één pagina | 110 / 80 / 68 | 104 / 64 / 40 (telkens minstens 1,3x) |
| Lead op gewicht 100 is onleesbaar klein en dun | 24/100 | 24/300 |
| body-sm 16 en body 18 en body-lg 20: drie levels te dicht | 16/18/20 | body 17, body-lg 20, ui 14 |
| caption 13 en ui 14 te dicht | 13 en 14 | caption weg, ui 14 |
| Spacing | alles al op 4/8 | 2xl tot 5xl toegevoegd voor het sectie-ritme |

Overschreven ten opzichte van de bron (DESIGN.md wint):
- De actiekleur is rose uit haar eigen roze blazer in plaats van Oura-blauw: blauw botst met haar foto's in roze en lila.
- Eyebrow-labels blijven, al raadt Impeccable kickers af: ze zijn een kenmerk van de bron.
