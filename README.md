# Alveare SDR — App React + TypeScript

App web che mostra l'immagine "Alveare" con tutti i loghi delle associazioni **cliccabili**.  
Deploy pronto per **Vercel** (o qualsiasi host statico).

---

## Setup locale (VSCode)

### Prerequisiti
- [Node.js 18+](https://nodejs.org/)
- [Git](https://git-scm.com/)

### 1 · Installa le dipendenze

```bash
npm install
```

### 2 · Avvia il server di sviluppo

```bash
npm run dev
```

Apri il browser su **http://localhost:5173** — l'app si aggiorna in tempo reale quando salvi i file.

---

## Edizioni (SVG e associazioni)

Ogni edizione ha la sua cartella in **`src/editions/<tema>-<anno>/`**, per esempio `summer-2026/`:

```
src/editions/summer-2026/
├── alveare.svg   ← immagine dell'alveare di quell'edizione
├── logos.ts      ← associazioni (label, link, coordinate del centro dell'esagono)
└── index.ts      ← parametri dell'edizione
```

`index.ts`:

```ts
import { defineEdition } from '../define'
import svg from './alveare.svg'
import { logos } from './logos'

export default defineEdition({
  theme: 'winter',
  year: 2026,
  svg,
  logos,
  crop: { top: 127, bottom: 137 },
  aspectRatio: '810 / 748',
  imageOverrides: [],
})
```

Le cartelle vengono registrate automaticamente: per una nuova edizione basta crearne una.
Se l'edizione dell'anno in corso non esiste ancora, viene mostrata la più recente disponibile.

In `logos.ts` ogni esagono ha `cx`/`cy` (coordinate del centro nell'SVG), `label` e `url`.
I loghi sono numerati **dall'alto verso il basso, da sinistra a destra**.

---

## Temi stagionali

Il tema cambia **automaticamente** in base alla data:

| Tema     | Periodo                  | Anno dell'edizione                         |
|----------|--------------------------|--------------------------------------------|
| `summer` | 1 giugno → 30 novembre   | anno corrente                              |
| `winter` | 1 dicembre → 31 maggio   | anno di dicembre (gen–mag usano l'anno prima) |

L'anno nei testi è dinamico: in `texts` si usa il segnaposto `{year}`. Il titolo della scheda del browser usa anche `{edition}` (`editionName` del tema: "Summer Edition" / "Winter Edition").

- **`src/theme/config.ts`** — calendario (`THEME_SCHEDULE`), tema di fallback, parametri URL
- **`src/theme/themes.ts`** — definizione dei temi: `baseTheme` contiene i valori comuni, ogni tema dichiara solo ciò che cambia (colori, decorazioni, easter egg). La tipografia invece è sempre specifica di ogni tema (`summerTypography`, `winterTypography`): famiglia, peso, dimensione, spaziatura e origine del font (Google Fonts, file locale o font di sistema), caricati in automatico
- **`src/theme/types.ts`** — tutte le opzioni disponibili

Per forzare tema/anno (anteprima o deploy):
- URL: `http://localhost:5173/?theme=winter&year=2026`
- Variabili d'ambiente: `VITE_THEME=winter VITE_YEAR=2026 npm run dev` (o nelle env di Vercel)

---

## Come funziona

- **`src/editions/`** — SVG e associazioni di ogni edizione (vedi sopra)
- **`src/AlveareMap.tsx`** — carica l'SVG dell'alveare e rende cliccabili gli esagoni
- **`src/theme/`** — temi stagionali (vedi sopra)
- **`src/Tooltip.tsx`** — tooltip che appare sull'hover
- **`src/App.tsx`** — layout principale

---

## Deploy su Vercel

### Metodo A — GitHub (consigliato)

1. Crea un repository su [github.com](https://github.com) e fai push del progetto:
   ```bash
   git init
   git add .
   git commit -m "init"
   git remote add origin https://github.com/TUO-UTENTE/alveare-sdr2026.git
   git push -u origin main
   ```
2. Vai su [vercel.com](https://vercel.com) → **Add New Project** → seleziona il repository.
3. Vercel rileva automaticamente Vite. Clicca **Deploy**.
4. Per aggiornare i link: modifica `src/editions/<edizione>/logos.ts`, fai commit e push → Vercel rideploya in automatico.

### Metodo B — Deploy diretto da terminale

```bash
npm install -g vercel
npm run build
vercel --prod
```

---

## Build di produzione locale

```bash
npm run build      # genera la cartella dist/
npm run preview    # serve dist/ su http://localhost:4173
```

---

## Struttura file

```
alveare-app/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   ├── App.tsx                  ← layout principale
│   ├── theme/                   ← ⭐ temi stagionali e calendario
│   ├── AlveareMap.tsx           ← esagoni cliccabili
│   ├── BeeWander.tsx            ← api animate
│   ├── CornerDecor.tsx          ← decorazioni negli angoli (favi, fiocchi)
│   ├── HoneycombDecor.tsx       ← favi decorativi
│   ├── SnowflakeCluster.tsx     ← fiocchi di neve
│   ├── ParticleLayer.tsx        ← neve / particelle
│   ├── KonamiEaster.tsx         ← easter egg
│   ├── Tooltip.tsx              ← tooltip hover
│   ├── editions/                ← ⭐ SVG e associazioni per edizione
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```
