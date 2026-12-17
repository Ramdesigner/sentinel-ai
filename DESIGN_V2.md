# Sentinel AI — Design v2 (Apple-style, neutral, compact)

The app was first built with a Google Material look. The user found it **too big, too
colourful and inconsistent**, and asked for an **Apple-style UI** like these references:
Linear / Vercel / Visitly-style dashboards. White cards on a light-grey shell, hairline
borders, black primary buttons, small monospace uppercase labels, grey line icons, and
colour only for status.

The **design system and shell are already done**. Your job is to bring each screen up to it.

## Golden rules
1. **Same app.** Keep every piece of content, data, number, wording, tab, button and
   interaction: timers, simulations, feeds, filters, drill-downs. Change only the design.
2. **Compact, calm, consistent.** Base text 13px. Page title 20px (`sn-page-header`).
   Card titles 13.5px semibold. KPI numbers ≤ 24px; a hero number ≤ 32px. Nothing huge.
3. **Neutral first, colour for meaning.** Cards are white (`var(--sn-surface)`) with a
   `1px var(--sn-border)` border and `var(--sn-shadow-1)`.
   - **Don't:** tint whole cards, use gradient backgrounds, rainbow top borders, coloured
     card borders or big coloured fills.
   - **Do:** put colour in small things — a status chip, a 6–8px dot, a 3px left accent bar
     (`sn-card--accent`), a meter fill, a chart series, an icon glyph.
   - A severity "hero" (e.g. a critical verdict) may use a very soft tint
     (`color-mix(in srgb, var(--g-red) 5%, var(--sn-surface))`) with a hairline coloured
     border. No more than that.
4. **Typography.**
   - **Fonts:** `var(--sn-font)` is the system SF Pro (Inter fallback). Use
     `var(--sn-font-display)` for titles and `var(--sn-mono)` for IDs, timestamps and
     codes.
   - **Small labels:** use `.sn-overline` or `.sn-label` (monospace, uppercase, 10.5px,
     grey).
   - **Weights:** 400 / 500 / 600 only, no 700+ except tiny accents.
   - **Spacing:** negative letter-spacing on titles (−0.01 to −0.02em). No letter-spaced
     uppercase body text, no all-caps buttons.
5. **Spacing.**
   - **Page:** padding comes from `.sn-page` (20px 24px).
   - **Gaps:** 12px between cards, 16px between sections.
   - **Card padding:** 16px (`.sn-card`) or 12–14px (`.sn-card--tight`).
   - **Rows and tables:** 8–10px vertical padding.
6. **Controls.**
   - **Buttons:** `.sn-btn` is a white outlined rounded rectangle (8px radius).
     `.sn-btn--filled` is the black primary (ink). Add `.sn-btn--color` with
     `[style.--c]` for a coloured filled button, but use it rarely.
   - **Small and quiet buttons:** `.sn-btn--sm` (28px); `.sn-btn--tonal` is a grey fill.
   - **Segmented controls:** `.sn-tabs` / `.sn-tab.active` give the Apple segmented
     control.
   - **Page sub-tabs:** `.sn-utabs` / `.sn-utab.active`, with a black underline.
   - **Chips:** `.sn-chip` is a 6px-radius tag with a soft tint; `--sm` is the small size.
     Don't use pill-shaped coloured buttons.
7. **Icons.**
   - Material Symbols (rounded, light weight 350) via `<mat-icon>`.
   - **Default colour:** `var(--sn-text-2)`. Colour an icon only when it means
     something.
   - **Icon tiles:** `.sn-avatar-icon` (36px; `xs` 24 / `sm` 30 / `lg` 44) for headers and
     list items, rarely bigger.
8. **Charts.** Use **Apache ECharts** through `<sn-chart [options]="…" [height]="…">`
   with the builders in `src/app/shared/charts/chart.ts`:
   - **Builders:** `areaOption`, `linesOption`, `barOption`, `groupedBarOption`,
     `donutOption`, `radarOption`, `gaugeOption`, `heatmapOption`.
   - **Custom options:** pass your own option object, or `(t: ChartTokens) => option` for
     theme colours (`t.color('#ff3b30')`, `t.alpha(c, .2)`, `t.text2`, `t.border`…). The
     wrapper adds fonts, axes, grid and tooltip styling.
   - **What to replace:** replace hand-drawn SVG or CSS data charts (lines, areas,
     bars, columns, donuts, gauges, radars, trend lines) with `<sn-chart>`.
   - **What to keep:** keep **diagrams** (flow graphs, agent meshes, the neural map,
     pipelines and orchestration flows) as SVG/HTML, but restyle them neutrally.
   - **Sparklines:** keep `<sn-sparkline>`.
   - **Shared components:** `sn-donut`, `sn-radar`, `sn-area-chart` and `sn-bar-chart`
     already render with ECharts.
   - **Sizing:** chart height is usually 180–240px, and every chart lives in a card with
     a title.
9. **Layout.**
   - **Width:** must look right from **1100px to 1920px** of content width. Use
     `minmax(0,1fr)` grid columns, `min-width: 0`, and `auto-fit` grids (`.sn-kpis`).
   - **No clipping:** text must never be cut off mid-word (no "Hig", "Cor"). Use ellipsis
     with a tooltip, wrap, or drop secondary items at narrow widths with container or
     media queries.
   - **Columns:** avoid three narrow columns side by side; give the main content room,
     and stack secondary panels below at narrower widths.
10. **Motion.** Keep it subtle: `.sn-enter` (fade-up, staggered) on card groups, 150–250ms
    hovers, and no bouncing. Live feeds may slide in. Respect what is already there.
11. **Dark mode.** Use the CSS variables only, never hard-coded light colours like `#fff`
    backgrounds or `#f8f9fa`. Coloured text in chips is handled by `.sn-chip`.

## Tokens (see `src/styles.scss`)
- **Surfaces:** `--sn-bg` (page), `--sn-surface` (card), `--sn-surface-2`,
  `--sn-surface-3`.
- **Borders:** `--sn-border`, `--sn-border-strong`.
- **Text:** `--sn-text`, `--sn-text-2`, `--sn-text-3`.
- **Ink (black primary):** `--sn-ink`, `--sn-on-ink`.
- **Status colours:** `--g-blue`, `--g-green`, `--g-amber`, `--g-red`, `--g-purple`,
  `--g-teal`, `--g-indigo`, `--g-pink`, `--g-orange`, `--g-grey` (Apple system colours).
  In TS, use `G.*` from `core/palette.ts`.
- **Radius:** `--sn-r` 12px (cards), `--sn-r-sm` 8px (controls), `--sn-r-lg` 16px.
- **Shadows:** `--sn-shadow-1` (card), `-2` (hover), `-3` (popover).
- **Utilities:** `.sn-kpis` (auto-fit KPI grid), `.sn-card__head`, `.sn-label`,
  `.sn-clamp-2`, `.sn-clamp-3`, `.sn-kbd`.

## Verify
- **Type-check:** run `npx ngc -p tsconfig.app.json --noEmit` from `sentinel-ai/`. It
  takes ~4s and checks templates. It must print nothing.
- **Concurrency:** don't run `ng build` or `ng serve`; a dev server is already running,
  and others are editing other folders at the same time.
- **Browser:** don't use the browser; the lead reviews the screens visually.
- **File ownership:** edit **only** the files you were assigned. If you truly need a
  shared change (styles.scss, ui.ts, chart.ts), describe it in your final report instead
  of making it.

---

# v3 additions (the user's latest feedback: "not looking good", "not understandable", "show in popup")

The look is right (keep it), but screens are still **hard to understand and visually messy**.
Fix that with these rules:

1. **Drill-downs open in a popup.** Use `<sn-modal>` from `src/app/shared/modal.ts`. It is
   the reference for every "click a row / tile / card to see details" interaction.
   - **Don't** expand rows or cards inline, and don't put a detail card under a list.
   - **Reference implementation:** `src/app/features/predictive/predictive.page.html`
     (bottom: vendor/employee popups) and the `.pm-*` styles in `predictive.page.scss`.
   - **Popup structure:**
     - a header (icon, title, subtitle, badges);
     - a stat strip (`.pm-stats`: 3–4 key numbers, each with a plain-language label and a
       unit line);
     - a 2-column grid of cards (chart + breakdown);
     - signals or evidence, and a recommended action;
     - a footer with Close and Previous/Next (Previous/Next is optional).
   - Rows and tiles that open a popup get `cursor: pointer`, a hover state, and a hint
     like "Click a vendor to open its forecast".
2. **Network graphs use ECharts.** Use `<sn-chart [options]="networkOption(nodes, edges,
   categories, {...})">` from `shared/charts/chart.ts`. It gives a force layout, hover to
   highlight neighbours, drag, legend and tooltips.
   - **What it covers:** "who talks to whom" and entity-relationship networks.
   - **Remove** hand-placed SVG networks with crossing curves.
3. **Flow and pipeline diagrams** (orchestration, dispatch, learning loops) must be **clean
   and readable**:
   - **Columns:** lay them out in clear columns or stages (e.g. Intake → Orchestrator →
     Specialists → Verdict).
   - **Connectors:** straight or orthogonal connectors, only between adjacent stages.
     **No diagonal lines crossing over other nodes**, and no spaghetti.
   - **Fan-out:** draw a bracket or bus line from one node to a group, not N separate
     curves.
   - **Spacing:** align nodes on a grid with equal sizes and consistent gaps. Use whitespace
     instead of dotted backgrounds.
   - **Animation:** highlight the active step (blue outline plus a soft glow); a moving dot
     on the active connector is fine.
4. **No boxes inside boxes inside boxes.** A card holds content directly; use spacing or
   a hairline divider to group. Remove inner bordered wrappers where possible.
5. **Plain language first.**
   - **Labels:** say what a number means ("Risk score today · out of 100", not "NOW").
   - **Agent names** (SUTRADHAR, NIYAM…) can stay, but always next to their plain role
     ("Orchestrator", "Rules check").
   - **Uppercase:** none, except short acronyms.
6. **Don't repeat the same number** in four places on one screen.
7. Everything else in this file still applies (tokens, compactness, `ngc` check, file
   ownership, no browser).

## Accent colour (latest)
The brand accent is **EY yellow `#FFE600`** with charcoal `#2E2E38` / `#1A1A24`:
- **Filled accents:** primary buttons (`.sn-btn--filled`), the selected sidebar item, tab
  underlines and focus rings are yellow with charcoal text, in both modes.
- **Text accent:** `--sn-primary` (links and icon accents) is deep gold `#8A6A00` in light
  mode and yellow in dark mode.
- **Blue** (`--g-blue`) is now only a status/category colour (Info, P2P), not the brand
  accent.
