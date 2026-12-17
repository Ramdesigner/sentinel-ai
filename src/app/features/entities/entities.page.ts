import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { G } from '../../core/palette';
import { ENTITIES, TRIAGE_ITEMS } from '../../data/sentinel.data';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { donutOption } from '../../shared/charts/chart';

interface Entity {
  id: string;
  name: string;
  risk: number;
  alerts: number;
  critical: number;
  auto: number;
}

/** Original band thresholds for this screen: ≥70 danger, ≥50 warning, else success. */
function band(risk: number) {
  if (risk >= 70) return { c: G.red, label: 'High', icon: 'local_fire_department' };
  if (risk >= 50) return { c: G.amber, label: 'Elevated', icon: 'warning' };
  return { c: G.green, label: 'Contained', icon: 'verified_user' };
}

type SortKey = 'default' | 'risk' | 'alerts';

/** Entity Risk Heatmap — group-wide risk across all 10 entities (original: `gc`, screen "heatmap"). */
@Component({
  selector: 'sn-entities-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './entities.page.html',
  styleUrl: './entities.page.scss',
})
export class EntitiesPage {
  readonly G = G;
  readonly entities: Entity[] = ENTITIES;
  readonly sort = signal<SortKey>('default');
  /** Entity whose detail popup is open (id), or null. */
  readonly selId = signal<string | null>(null);

  /** All triage alerts across modules, used for the "top alerts" list in the popup. */
  private readonly allAlerts: any[] = Object.values(TRIAGE_ITEMS as Record<string, any[]>).flat();

  readonly rows = computed(() => {
    const list = this.entities.map((e) => ({ ...e, band: band(e.risk), other: e.alerts - e.critical - e.auto }));
    const s = this.sort();
    if (s === 'risk') list.sort((a, b) => b.risk - a.risk);
    if (s === 'alerts') list.sort((a, b) => b.alerts - a.alerts);
    return list;
  });
  readonly byRisk = computed(() => [...this.rows()].sort((a, b) => b.risk - a.risk));

  readonly totals = computed(() => {
    const e = this.entities;
    const sum = (k: keyof Entity) => e.reduce((a, x) => a + (x[k] as number), 0);
    return { risk: sum('risk') / e.length, alerts: sum('alerts'), critical: sum('critical'), auto: sum('auto') };
  });

  /** Signal columns for the detail popup: each metric is shaded relative to its own max. */
  readonly matrixCols = [
    { key: 'risk', label: 'Risk', color: G.red, fmt: (e: Entity) => `${e.risk}`, v: (e: Entity) => e.risk },
    { key: 'alerts', label: 'Alerts', color: G.orange, fmt: (e: Entity) => `${e.alerts}`, v: (e: Entity) => e.alerts },
    { key: 'critical', label: 'Critical', color: G.red, fmt: (e: Entity) => `${e.critical}`, v: (e: Entity) => e.critical },
    { key: 'critpct', label: 'Critical %', color: G.pink, fmt: (e: Entity) => `${((e.critical / e.alerts) * 100).toFixed(0)}%`, v: (e: Entity) => e.critical / e.alerts },
    { key: 'auto', label: 'Auto', color: G.green, fmt: (e: Entity) => `${e.auto}`, v: (e: Entity) => e.auto },
    { key: 'autopct', label: 'Auto %', color: G.teal, fmt: (e: Entity) => `${((e.auto / e.alerts) * 100).toFixed(0)}%`, v: (e: Entity) => e.auto / e.alerts },
  ];
  private colRange = Object.fromEntries(
    this.matrixCols.map((c) => {
      const vals = this.entities.map((e) => c.v(e));
      return [c.key, [Math.min(...vals), Math.max(...vals)]];
    }),
  );

  // ── Entity detail popup ────────────────────────────────────────────────
  readonly selIndex = computed(() => this.rows().findIndex((e) => e.id === this.selId()));
  readonly sel = computed(() => this.rows()[this.selIndex()] ?? null);

  open(id: string) { this.selId.set(id); }
  step(d: number) {
    const r = this.rows()[this.selIndex() + d];
    if (r) this.selId.set(r.id);
  }

  /** Rank of the selected entity by risk (1 = riskiest). */
  readonly selRank = computed(() => {
    const s = this.sel();
    return s ? this.byRisk().findIndex((e) => e.id === s.id) + 1 : 0;
  });

  readonly selDonut = computed(() => {
    const e = this.sel();
    if (!e) return null;
    return donutOption(
      [
        { label: 'Critical', value: e.critical, color: G.red },
        { label: 'Under review', value: e.other, color: G.amber },
        { label: 'Auto-disposed', value: e.auto, color: G.green },
      ],
      { centerValue: e.alerts, centerLabel: 'alerts', thickness: 26 },
    );
  });

  readonly selComposition = computed(() => {
    const e = this.sel();
    if (!e) return [];
    return [
      { label: 'Critical', value: e.critical, color: G.red },
      { label: 'Under review', value: e.other, color: G.amber },
      { label: 'Auto-disposed', value: e.auto, color: G.green },
    ].map((x) => ({ ...x, pct: Math.round((x.value / e.alerts) * 100) }));
  });

  /** Top triage alerts raised at the selected entity (highest risk first). */
  readonly selAlerts = computed(() => {
    const e = this.sel();
    if (!e) return [];
    return this.allAlerts
      .filter((a) => a.entity === e.id)
      .sort((a, b) => (b.riskScore ?? 0) - (a.riskScore ?? 0))
      .slice(0, 5);
  });

  alertColor(score: number) {
    return score >= 85 ? G.red : score >= 70 ? G.orange : score >= 50 ? G.amber : G.green;
  }

  /** Colour-mix % for a cell: min–max normalised within its column (8% → 72%). */
  heat(col: { key: string; v: (e: Entity) => number }, e: Entity) {
    const [min, max] = this.colRange[col.key];
    return Math.round(8 + ((col.v(e) - min) / (max - min || 1)) * 64);
  }
}
