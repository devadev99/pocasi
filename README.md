# Počasí Hradec – detailní předpověď počasí

Moderní webová aplikace v češtině pro detailní předpověď počasí v **Hradci Králové** (a libovolném jiném městě na světě). Využívá bezplatné **Open-Meteo API** bez nutnosti API klíče.

🌤️ **Živá verze (GitHub Pages):** https://devadev99.github.io/pocasi/

## Technologie

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (ikony)
- **Open-Meteo Forecast API** (`api.open-meteo.com`) a **Geocoding API** (`geocoding-api.open-meteo.com`, `language=cs`)
- Reverzní geokódování GPS polohy: BigDataCloud client API (zdarma bez klíče) s fallbackem na souřadnice

## Funkce

- **Správa lokalit:**
  - Výchozí lokalita **Hradec Králové**, automatické obnovení naposledy zvoleného města.
  - Vyhledávání měst s našeptávačem (debounce 300 ms, rušení zastaralých požadavků přes `AbortController`, ovládání klávesnicí `↑` `↓` `Enter` `Esc`).
  - Detekce aktuální polohy přes `navigator.geolocation` s **výchozím fallbackem na Prahu** při odepření oprávnění, timeoutu nebo nepoužitelnosti API.
  - Oblíbená města v `localStorage` s rychlým přepínáním přímo v hlavičce (výchozí nabídka při prvním spuštění: Hradec Králové, Praha).
  - Přepínač jednotek **°C / °F** a **km/h / m/s** (okamžitý přepočet bez nutnosti nového API dotazu).
- **Aktuální počasí:** místní čas v pásmu zvolené lokality, teplota, pocitová teplota, denní min/max, český popis a ikona.
- **Metriky:** vítr (rychlost, nárazy, SVG kompas), srážky (mm a pravděpodobnost %), vlhkost a rosný bod, tlak (hPa a trend stoupá/klesá/stabilní), UV index s barevnou škálou rizika, viditelnost a oblačnost, východ/západ slunce s vizuální denní drahou.
- **48 hodin:** horizontálně scrollovatelný přehled a interaktivní SVG graf teploty a srážek s výběrem dne a tooltipem při najetí myši / dotyku.
- **10 dní:** název dne česky, datum, ikona, pravděpodobnost srážek, max. vítr, barevná teplotní lišta vzhledem k 10dennímu rozpětí a interaktivní rozbalení dne (ráno, odpoledne, večer, noc, max. nárazy větru, úhrn srážek, UV index a hodinový průběh daného dne).
- **Vzhled a spolehlivost:** světlý/tmavý režim, dynamické pozadí reagující na počasí a denní dobu, plná responzivita (320 px i více), skeletony při načítání, stav offline a chybové hlášky, mezipaměť poslední předpovědi (`localStorage`) pro offline zobrazení a automatická aktualizace každých 10 minut.

## Lokální spuštění

Požadavky: **Node.js 20.19+ nebo 22.12+** (doporučeno Node.js 24 LTS) a npm.

```bash
npm install
npm run dev
```

Vývojový server poběží na adrese **http://localhost:5173**.

## Dostupné skripty

| Příkaz | Popis |
| --- | --- |
| `npm run dev` | Spustí vývojový server se změnou za běhu (HMR). |
| `npm run build` | Provede typovou kontrolu (`tsc -b`) a produkční sestavení do `dist/` (s cestou `/pocasi/` pro GitHub Pages). |
| `npm run typecheck` | Spustí pouze typovou kontrolu TypeScriptu. |
| `npm run preview` | Spustí náhled produkčního buildu (`http://localhost:4173/pocasi/`). |
| `npm run deploy` | Sestaví aplikaci a publikuje ji do větve `gh-pages` (aktualizuje živou stránku na GitHub Pages). |

## Publikace na GitHub Pages

Repozitář používá publikování přes větev **`gh-pages`**. Pro aktualizaci webu po úpravách stačí:

```bash
npm run deploy
git add -A
git commit -m "Aktualizace aplikace"
git push
```

## Struktura projektu

```text
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── public/
│   ├── favicon.svg
│   └── .nojekyll
├── scripts/
│   └── deploy.mjs                 # Build + publikace do větve gh-pages
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── vite-env.d.ts
    ├── components/                # Všechny UI komponenty (počasí, metriky, graf, 10 dní, hlavička…)
    ├── hooks/                     # useWeather (data, cache, online), useDebounce
    ├── services/
    │   └── weatherApi.ts           # Open-Meteo klient (forecast, geocoding, reverzní)
    ├── types/
    │   └── weather.ts              # Typové definice API a doménových typů
    └── utils/                     # Konstanty, formátování jednotek/časů, localStorage, WMO kódy
```

---

Data poskytuje [Open-Meteo](https://open-meteo.com) zdarma bez API klíče.
