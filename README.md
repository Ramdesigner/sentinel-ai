# Sentinel AI — Integrity Command Centre (Angular)

Enterprise rebuild of the Sentinel AI demo in **Angular 21 + Angular Material**, with a calm, compact
**Apple-style** design: the system SF Pro font (Inter fallback), Apple system colours, a floating sidebar panel,
neutral white cards, Material Symbols icons, light/dark mode and **Apache ECharts** data visualisations.

## Run

```bash
npm install
npx ng serve        # http://localhost:4200
npx ng build        # production build → dist/sentinel-ai
```

## Screens (22 + overlays)

| Group | Screens |
|---|---|
| Start | Landing / Autonomous Shift Report |
| Command | Integrity 360 · Insights · Decision Matrix · Chatbot |
| Operate | Live Monitor · Triage · Alerts · Cases · War Room |
| Investigate | Predictive · Doc Forensics · Email Forensics · Entities |
| Platform | Neural Map · Intelligence · Agent Fleet · Agent Mesh · Doctrine |
| Report | RegDesk · Briefing · ROI |

Overlays: **Ask Sentinel** (⌘K), **Present** tour (P, ← →), **Knowledge Base**, theme toggle.

## Structure

- `src/styles.scss` — design tokens and utility classes (light/dark via `light-dark()`)
- `src/app/shared/ui.ts` — shared UI kit (logo, KPI tiles, gauges, chips)
- `src/app/shared/charts/` — `<sn-chart>` (Apache ECharts, lazy-loaded) and option builders
- `src/app/core/` — palette, navigation, app-wide UI state
- `src/app/data/` — data shared by several screens
- `src/app/layout/` — tour, Ask Sentinel, Knowledge Base
- `src/app/features/<screen>/` — one folder per screen (lazy-loaded route)

See `DESIGN_V2.md` for the current design rules (and `BUILD_GUIDE.md` for how screens were ported).

The employee-integrity features come from the v2 prototype (`../reference/bundle.v2.pretty.js`); their data is in `src/app/data/integrity.data.ts`. All names and figures are synthetic.

## Brand logo

`public/ey-logo.svg` (dark theme) and `public/ey-logo-light.svg` (light theme) are shown in the sidebar, headers, splash screen and browser tab. Replace those files to change the brand.
