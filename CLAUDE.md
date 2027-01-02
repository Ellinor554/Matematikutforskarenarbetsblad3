# Matematikutforskaren – Arbetsblad 3

Vanilla JS ES-moduler, ingen byggprocess. `index.html` laddar `js/app.js` med `type="module"`.

## Grundfunktioner som alltid måste fungera

Dessa fyra funktioner är kärnan i appen. De måste fungera korrekt för alla existerande och nya områden:

1. **Rätt antal uppgifter som default** – varje område (och varje underläge) startar med ett vettigt antal.
2. **Ändra antal uppgifter** – läraren kan skriva in ett eget antal i inmatningsfältet och det gäller direkt.
3. **Blanda uppgifter från olika områden** – läraren kan lägga till sektioner från flera områden på samma sida.
4. **Varning och stopp när sidan blir full** – om en sektion inte får plats visas toast och sektionen läggs inte till.

---

## Kontrakt för varje område (`js/areas/*.js`)

Varje fil **måste** exportera dessa fyra funktioner:

### `settings() → string`
Returnerar HTML-sträng för inställningspanelen. Dropdowns som ändrar underkategori med olika lämpligt antal uppgifter **måste** anropa `updateXxxSettings()` i sin `onchange` (inte bara `generateWorksheet()`).

### `initSettings()`
Anropas när området väljs. **Måste** anropa `updateXxxSettings()` eller direkt `window.setTaskCount(n)` om området har underlägen med olika antal. Annars sätts fel antal.

### `getTitle() → string`
Returnerar titeln för den aktuella inställningen (t.ex. `'Klockan'`, `'Decimaltal: Avrundning'`). Används som etikett i flersektionsbyggaren och facit. **Måste finnas** – utan den visas bara det generiska områdesnamnet.

### `generate(container, answers, count)`
Genererar uppgifterna. **Måste använda `count`-parametern** som loopgräns – aldrig ignorera den eller hårdkoda ett tal. Mönstret är: `for (let i = 0; i < (count || FALLBACK); i++)`.

---

## Multi-läge: när underkategorier har olika antal

Om ett område har underlägen med olika lämpligt antal (t.ex. "Tidsskillnad" = 8, "Analog" = 12) **måste** det finnas en `updateXxxSettings()`-funktion som:
1. Anropas från `initSettings()`
2. Anropas från `onchange` på alla dropdowns som byter underkategori
3. Anropar `window.setTaskCount(n)` och sätter `document.getElementById('task-count-input').value = n`

Se `algebra.js`, `klockan.js`, `volym.js` som exempel. (`skala.js` har bara ett läge och behöver inte detta mönster.)

---

## Checklista: lägga till ett nytt område

1. Skapa `js/areas/nyttomrade.js` med `settings()`, `initSettings()`, `getTitle()`, `generate(container, answers, count)`.
2. Om multi-läge: lägg till `updateNyttomradeSettings()` och exportera den.
3. I `js/app.js`:
   - Importera modulen högst upp
   - Lägg till i `areas`-objektet
   - Lägg till i `AREA_NAMES`
   - Lägg till i `AREA_CATEGORIES`
   - **Lägg till i `AREA_DEFAULT_COUNTS`** – värdet ska matcha det vanligaste underlägets `count || X` i `generate()`
   - Om multi-läge: registrera `window.updateNyttomradeSettings = nyttomrade.updateNyttomradeSettings;`
4. Lägg till en knapp i `index.html` under rätt kategori.

---

## Decimalkomma

Alla svar i facit använder **komma** som decimaltecken (svensk standard). Ersätt alltid `.` med `,`:
```js
value.toFixed(1).replace('.', ',')
String(val).replace('.', ',')
```

## Sidfyllnadskontroll — kritisk arkitektur

Det här är en grundfunktion. Bryt inte mot dessa regler.

### Sidfötter måste vara flex-children, ALDRIG `position:absolute`

Gäller **båda** sidfötterna: `makePageFooter()` (häftsidor) och draft-sidans sidfot.

Om sidfoten är absolut räknas den inte in i flex-layouten. `sections-flex-container` sväller upp och
täcker in fotens ~30px. `fitSectionsToPage` mäter fel tillgänglig höjd och låter content smita förbi.

```js
// RÄTT — flex-child
<div class="flex justify-between ..." style="flex-shrink:0;">
// FEL — absolut position
<div class="absolute bottom-6 left-12 right-12 ...">
```

### Zoom måste sparas när sida läggs till häftet

`addToBooklet()` sparar `zoom: currentSectionZoom` med varje sida.
`renderPreview()` applicerar `zoom:${page.zoom || 1}` på content-diven vid rendering.

**Varför:** Zoom appliceras på skärmen för att visa att innehållet passar. Om det inte sparas
renderas allt i full storlek vid utskrift och flödar utanför sidan.

### Content-wrapper på häftsidor måste ha overflow:hidden

```html
<div style="flex:1;min-height:0;overflow:hidden;">          <!-- klipper säkert -->
    <div class="..." style="...;zoom:${page.zoom};">        <!-- skalat content -->
```

### Detektionsgränser i fitSectionsToPage()

- Blockgräns: `currentSectionZoom < 0.85` → knapp inaktiveras, sektion kastas, toast visas
- Varningsgräns: `ratio < 0.95` → varningstext "Sidan börjar bli full"

## Utskrift

Lägg `class="no-print"` på alla element med `position:fixed` som inte ska synas vid utskrift.

## Projektkurva

- Lgr22, åk 4–6
- Läraren på skolakalmar.se
- GitHub: Ellinor554/Matematikutforskarenarbetsblad3
