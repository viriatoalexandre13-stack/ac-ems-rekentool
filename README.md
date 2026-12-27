# Elektriciteit AC & EMS-rekentool

Interactieve, open-source rekentool voor studenten elektromechanica en elektrotechniek. De applicatie volgt de symbolen en formules uit het **Formularium Elektriciteit AC**.

**English summary.** This is a Dutch educational calculator for AC electricity: sine-wave quantities, reactance and RLC circuits, AC power and power-factor correction, three-phase networks, and a searchable formula sheet. It is a static React + TypeScript + Vite app with unit tests for every calculation module.

## Functies

- **Sinussignaal & wisselspanning:** `f`, `T`, `ω`, topwaarden `Um`/`Im`, effectieve waarden `U`/`I`, top-tot-top, gemiddelde waarde en faseverschuiving.
- **Reactantie, impedantie & RLC-kringen:** `XL`, `XC`, serie- en parallel-impedantie, fasehoek `φ`, stroom/spanning, resonantiefrequentie `f0`, impedantiedriehoek en fasordiagram.
- **AC-vermogen & arbeidsfactorverbetering:** `P`, `Q`, `S`, arbeidsfactor `AF = cos(φ)`, vermogensdriehoek en condensatorberekening  
  `C = P · (tg φ1 − tg φ2) / (U² · 2π · f)`.
- **Driefasennetten:** ster Y en driehoek Δ, lijn- en fasegrootheden, driefasenvermogen.
- **Doorzoekbaar formularium:** alle formules per categorie, met symbolen en SI-eenheden.
- Elke berekening toont de gebruikte formule, de ingevulde waarden en het resultaat.
- Responsive interface voor gsm en desktop, met live herberekende SVG-diagrammen.

In het formularium zijn `U` en `I` de effectieve waarden. De rekentool gebruikt dezelfde conventie.

## Lokaal starten

Vereisten: Node.js 20 of nieuwer.

```bash
npm install
npm run dev
```

Open daarna de lokale URL die Vite toont.

## Tests en productiebuild

```bash
npm test
npm run build
npm run preview
```

`npm run build` maakt een statische site in `dist/`. Die map kan gehost worden op GitHub Pages, Vercel of een andere statische host. De Vite-config gebruikt relatieve paden (`base: './'`), zodat de app ook in een submap werkt.

## Projectstructuur

```text
src/lib/calc/        rekenfuncties en unit tests
src/lib/formularium.ts
src/pages/           calculatorpagina's en formularium
src/components/      invoervelden, resultaten en SVG-diagrammen
```

## Bijdragen / Contributing

Bijdragen zijn welkom.

1. Fork de repository en maak een branch voor je wijziging.
2. Houd formules en symbolen gelijk aan het Formularium Elektriciteit AC.
3. Voeg of pas unit tests aan voor elke gewijzigde rekenfunctie.
4. Controleer `npm test` en `npm run build`.
5. Open een pull request met een korte beschrijving van de wijziging.

Contributions are welcome. Keep formula conventions aligned with the course sheet, add unit tests for calculation changes, and make sure the production build succeeds.

## Licentie

MIT. Zie [LICENSE](LICENSE).
