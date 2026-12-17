# Sentinel AI — Angular rebuild guide

We are rebuilding the original Sentinel AI app (a single React bundle) as an
**Angular 21 + Angular Material** enterprise app with a **Google Material 3** look.

**Golden rule: same app, better design.** Every screen keeps *all* of its original
content, data, numbers, wording, sub-tabs, buttons and interactions (timers,
"run" simulations, streaming feeds, filters, drill-downs). Nothing is dropped.
Only the visual design changes: Google theme, consistent cards and spacing,
Material Symbols icons in place of unicode glyphs/emoji, better charts and smooth animations.

## Where the original lives

- `../reference/bundle.pretty.js` — the original app, pretty-printed (31k lines).
  The React library is lines 1–10286; **app code is lines 10287–31278**.
- `../reference/knowledge-base.html` — Knowledge Base document (shell owns it).
- Live original for comparison: https://v0-sentinel-ai-integritycommand-centre.vercel.app/

Reading the minified React: `(0, i.jsx)("div", { style: {...}, children: ... })` is
`<div style=...>...</div>`; `jsxs` = several children. `(0, R.useState)(x)` = state;
`(0, R.useEffect)` = effect; `setInterval`/`setTimeout` drive the live simulations.
Common helper components in the original:

| Original | Meaning | Use instead |
|---|---|---|
| `B` (line 13623) | Card (`accent`, `padding`, `hoverable`) | `<div class="sn-card">` (+ `sn-card--accent` / `--tint` with `[style.--accent]`) |
| `N` (13617) | small uppercase label | `<span class="sn-overline">` |
| `Gi` (13600) | gradient pill | `<span class="sn-chip">` |
| `Et` (13575) | module badge | `<sn-module-chip [module]="'p2p'">` |
| `Rl` (13593) | severity badge | `<sn-severity [level]="'Critical'">` |
| `Cl` (13316) | sparkline | `<sn-sparkline [data] [color]>` |
| `ga` (13360) | count-up number | `<sn-count [value]>` |
| `U1` (13382) | risk score ring | `<sn-risk-gauge [score] [size]>` |
| `vg` (14169) | radar chart | `<sn-radar [values] [labels]>` |
| `fc` (13556) | typewriter text | implement locally with a signal + interval |
| `l.cyan` etc. | palette | `l` from `core/palette.ts` (already remapped to Google colours) |

## What already exists (read-only for screen builders)

- `src/styles.scss` — design tokens + utility classes. **Read it first.** Key classes:
  `sn-page`, `sn-grid-2/3/4/auto`, `sn-card` (+`--accent`, `--tint`, `--hover`, `--tight`, `clickable`),
  `sn-card__title`, `sn-overline`, `sn-num`, `sn-mono`, `sn-muted`, `sn-chip` (`--c` sets colour; `--solid`, `--sm`),
  `sn-dot` (+`--pulse`), `sn-tabs`/`sn-tab.active` (pill segmented), `sn-utabs`/`sn-utab.active` (underline tabs),
  `sn-btn` (+`--filled`, `--tonal`, `--text`, `--sm`), `sn-icon-btn`, `sn-table`, `sn-list-item`,
  `sn-avatar-icon` (+`sm`/`lg`/`round`, colour via `--c`), `sn-meter` (`--c`, `--v:73%` on inner `<i>`),
  `sn-console`, `sn-enter` (staggered fade-up; set `[style.--i]="$index"`), `sn-enter-right`, `sn-enter-scale`,
  `sn-pulse`, `sn-spin`, `sn-shimmer`, `sn-flow-line` (animated dashed SVG stroke), `sn-google-text`, `sn-google-bar`.
- CSS variables: `--sn-bg --sn-surface --sn-surface-2 --sn-surface-3 --sn-border --sn-border-strong --sn-text --sn-text-2 --sn-text-3 --sn-primary --sn-hover --sn-selected`, brand `--g-blue --g-red --g-yellow --g-amber --g-green --g-orange --g-purple --g-pink --g-teal --g-indigo --g-grey`, radii `--sn-r-sm/--sn-r/--sn-r-lg`, shadows `--sn-shadow-1/2/3`, fonts `--sn-font --sn-font-display --sn-mono`.
  **Never hard-code dark colours like `#0C0F14` or `rgba(255,255,255,…)`** — the app has light and dark mode; use the variables.
  For tints use `color-mix(in srgb, <color> 12%, transparent)`.
- `src/app/shared/ui.ts` — `SN_UI` (import with `imports: [...SN_UI]`): `sn-logo`, `sn-count`, `sn-sparkline`,
  `sn-area-chart` (`[data]="[{label,value}]"`), `sn-bar-chart`, `sn-donut` (`[segments]="[{label,value,color}]"`),
  `sn-radar`, `sn-risk-gauge`, `sn-severity`, `sn-module-chip`, `sn-stat` (KPI tile), `sn-page-header`
  (icon/title/subtitle/badge + projected actions), `sn-section-title`, `sn-empty`. Also MatIcon + MatTooltip.
- `src/app/core/palette.ts` — `G` (Google colours), `l` (original palette keys → Google), `remap(hex)` (neon hex → Google),
  `alpha(hex, a)`, `scoreColor(score)`, `severityColor(level)`, `MODULES` / `moduleOf(key)` (Material icon + colour per module).
- `src/app/core/nav.ts` — every screen, its route path, Material icon and colour.
- `src/app/core/ui-state.service.ts` — `UiState`: `go(screenId)` navigates by original id ("command", "neural"…),
  `openTriage({module, index, tab, autoRun})` for cross-screen jumps into Triage, `focusAmber`, `theme`, `tourOn`.
- `src/app/data/sentinel.data.ts` — shared data already extracted (original names in comments):
  `ENTITIES, PROACTIVE_ALERTS, EMAILS_BY_ALERT, CALENDAR_BY_ALERT, DOCS_BY_ALERT, CASES, ROI_STATS, TRIAGE_ITEMS,
  AUTO_CLEARED, TRIAGE_STEPS, VENDOR_FORECAST, EMPLOYEE_RISK, RADAR_DIMENSIONS, PATTERN_DISCOVERIES, RULES, AB_TESTS,
  LEARNING_STATS, PATTERN_LIBRARY, CALIBRATIONS, FORENSICS_STATS, FORENSIC_FINDINGS, MODULES_RAW` (typed `any`).
  Any other data your screens need: extract it into your own feature folder as `<name>.data.ts`
  (copy literals verbatim; run neon hex colours through `remap()` or replace with `G.*`).

## Rules for screen builders

1. **Only create/edit files inside your assigned `src/app/features/<folder>/`.** Do not touch shared files,
   other features, routes or styles.scss. If you need a helper component, put it in your feature folder.
2. Each screen's entry is the existing placeholder `src/app/features/<path>/<path>.page.ts` — keep the class name
   and selector, replace the content. Split into sub-components/files as you like (`*.component.ts`, `.html`, `.scss`).
3. Angular 21 style: standalone components, `ChangeDetectionStrategy.OnPush`, **signals** (`signal`, `computed`,
   `effect`, `input`, `output`), new control flow (`@if`, `@for (...; track ...)`, `@switch`). The app is **zoneless** —
   state changed in `setInterval`/`setTimeout` must live in signals or the view won't update. Clean up timers with
   `inject(DestroyRef).onDestroy(...)`. No NgModules, no `*ngIf`.
4. Design:
   - Start the page with `<div class="sn-page">` and `<sn-page-header icon=... title=... subtitle=... [color]=...>`
     using the icon/colour from `core/nav.ts`. Use the original title and subtitle text.
   - Cards: white surfaces, 16px radius, 16px gaps, generous padding. KPI rows → `sn-stat` tiles in `sn-grid-4`.
   - Replace every unicode glyph/emoji icon (◉ ⬡ ⚠️ 🔴 ▸ ✉ …) with a fitting Material Symbols name in `<mat-icon>`.
   - Colour = meaning: severity via `severityColor`, modules via `MODULES`, risk via `scoreColor`. Use the Google
     palette for multi-colour visuals. Make it colourful but calm — tints, not neon glows.
   - Typography: titles in `--sn-font-display`, numbers with `.sn-num`, IDs/hashes/codes with `.sn-mono`.
     Do not use font sizes below 11px.
   - Visualise data: where the original shows a list of numbers, prefer a chart, meter, gauge, heat cell or donut
     from `SN_UI` (or a hand-built SVG) — but keep the numbers visible too.
   - Motion: `sn-enter` with stagger on lists/cards, count-up on KPIs, animated meters, live feeds sliding in,
     hover lift on clickable cards. Keep it smooth and subtle.
   - Must look right in light **and** dark mode, and work from 1280px wide up (graceful at ~1024px).
5. Verify before finishing — build into your own output folder so builds don't clash:
   `npx ng build --configuration development --output-path=/tmp/claude-build-<yourname>`
   Fix every error/warning that points at **your** files (ignore errors in files you don't own — someone else is
   working on them; if they block you, wait a minute and retry). Do not run `ng serve`.
6. Final report (short): files created, every sub-view/tab/interaction you ported, anything from the original you
   could not port and why.
