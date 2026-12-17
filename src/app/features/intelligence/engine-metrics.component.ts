import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { G, MODULES } from '../../core/palette';
import { AB_TESTS, CALIBRATIONS, LEARNING_STATS, PATTERN_LIBRARY, RULES } from '../../data/sentinel.data';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { ChartTokens, barOption, donutOption, groupedBarOption, linesOption } from '../../shared/charts/chart';
import { ENGINE_TABS, FEEDBACK_KPIS, PENDING_APPROVALS } from './intelligence.data';
import { engineTab, patternQuery, ruleModule, ruleSort } from './intelligence.state';

type Decision = 'approved' | 'overridden';

/** Intelligence Engine — 400 rules, A/B tests, feedback loop, pattern library, calibrations, auto-dispose queue. */
@Component({
  selector: 'sn-engine-metrics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './engine-metrics.component.html',
  styleUrl: './engine-metrics.component.scss',
})
export class EngineMetrics {
  readonly G = G;
  readonly tabs = ENGINE_TABS;
  readonly tab = engineTab;
  readonly mod = ruleModule;
  readonly sort = ruleSort;
  readonly query = patternQuery;

  readonly patternsCount = PATTERN_LIBRARY.length;
  readonly abTests: any[] = AB_TESTS;
  readonly calibrations: any[] = CALIBRATIONS;
  readonly stats = LEARNING_STATS;
  readonly kpis = FEEDBACK_KPIS;
  readonly approvals = PENDING_APPROVALS;

  readonly moduleFilters = [
    { id: 'all', l: 'All Modules', c: G.blue, icon: 'apps' },
    ...Object.values(MODULES).map((m) => ({ id: m.id as string, l: m.name, c: m.color, icon: m.icon })),
  ];
  readonly sorts = [
    { id: 'worst', l: 'Worst First', icon: 'arrow_upward' },
    { id: 'best', l: 'Best First', icon: 'arrow_downward' },
    { id: 'recent', l: 'Recent Calibration', icon: 'schedule' },
  ] as const;

  readonly activeTab = computed(() => this.tabs.find((t) => t.id === this.tab())!);

  readonly rules = computed(() => {
    const m = this.mod(), s = this.sort();
    return (RULES as any[])
      .filter((r) => m === 'all' || r.module === m)
      .sort((a, b) =>
        s === 'worst' ? a.accuracy - b.accuracy
          : s === 'best' ? b.accuracy - a.accuracy
            : +new Date(b.calibrated) - +new Date(a.calibrated),
      );
  });

  readonly patterns = computed(() => {
    const q = this.query().toLowerCase();
    return (PATTERN_LIBRARY as any[]).filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
    );
  });

  /** original K1 — closed-loop funnel bars */
  readonly funnel = computed(() => {
    const e = this.stats;
    const t = [
      { label: 'Generated', value: e.generated, color: G.blue },
      { label: 'Auto-Disposed', value: e.autoDisposed, color: G.indigo },
      { label: 'Reviewer Approved', value: e.reviewerApproved, color: G.green },
      { label: 'Overridden', value: e.reviewerOverridden, color: G.amber },
      { label: 'Fed to Model', value: e.fedBack, color: G.pink },
      { label: 'Rules Updated', value: e.rulesUpdated, color: G.red },
    ];
    const max = Math.max(...t.map((x) => x.value));
    return t.map((x) => ({ ...x, h: (x.value / max) * 120 + 20 }));
  });
  readonly autoPct = ((LEARNING_STATS.autoDisposed / LEARNING_STATS.generated) * 100).toFixed(1);

  // ── Charts (ECharts via <sn-chart>) ────────────────────────────────────────
  /** Closed-loop funnel as a column chart (was hand-drawn CSS bars). */
  readonly funnelOpts = barOption(
    this.funnel().map((f) => ({ label: f.label, value: f.value, color: f.color })),
    G.indigo,
    { gradient: false, barWidth: 44 },
  );
  /** Where the generated alerts went: auto-disposed vs routed to reviewers. */
  readonly dispositionOpts = donutOption(
    [
      { label: 'Auto-disposed', value: LEARNING_STATS.autoDisposed, color: G.indigo },
      { label: 'Routed to reviewers', value: LEARNING_STATS.generated - LEARNING_STATS.autoDisposed, color: G.amber },
    ],
    { centerValue: this.autoPct + '%', centerLabel: 'auto-disposed', thickness: 20, legend: true },
  );
  /** A/B catch rate, control vs variant. */
  readonly abOpts = groupedBarOption(
    AB_TESTS.map((t: any) => t.id),
    [
      { name: 'Control catch %', data: AB_TESTS.map((t: any) => +this.rate(t.catchA, t.sampleA)), color: G.blue },
      { name: 'Variant catch %', data: AB_TESTS.map((t: any) => +this.rate(t.catchB, t.sampleB)), color: G.amber },
    ],
    { suffix: '%' },
  );
  /** Calibration history: accuracy and FP rate before / after. */
  readonly calAccOpts = groupedBarOption(
    CALIBRATIONS.map((c: any) => c.rule),
    [
      { name: 'Accuracy before', data: CALIBRATIONS.map((c: any) => c.beforeAcc), color: G.grey },
      { name: 'Accuracy after', data: CALIBRATIONS.map((c: any) => c.afterAcc), color: G.green },
    ],
    { suffix: '%' },
  );
  readonly calFpOpts = groupedBarOption(
    CALIBRATIONS.map((c: any) => c.rule),
    [
      { name: 'FP before', data: CALIBRATIONS.map((c: any) => c.beforeFP), color: G.red },
      { name: 'FP after', data: CALIBRATIONS.map((c: any) => c.afterFP), color: G.green },
    ],
    { suffix: '%' },
  );

  /** 9-period trend per rule — tiny axis-less area line; cached so the option identity is stable. */
  private trendCache = new Map<string, unknown>();
  trendOpts(r: any) {
    let o = this.trendCache.get(r.id);
    if (!o) {
      const color = this.statusColor(r.status);
      const data: number[] = r.trend;
      o = (t: ChartTokens) => {
        const c = t.color(color);
        return {
          grid: { left: 2, right: 2, top: 4, bottom: 2 },
          tooltip: { trigger: 'axis', valueFormatter: (v: number) => v + '%', axisPointer: { type: 'line', lineStyle: { color: t.border } } },
          xAxis: { type: 'category', data: data.map((_, i) => 'P' + (i + 1)), boundaryGap: false, show: false },
          yAxis: { type: 'value', show: false, min: (v: any) => Math.floor(v.min - 1), max: (v: any) => Math.ceil(v.max + 0.5) },
          series: [{
            type: 'line', data, smooth: 0.35, symbol: 'none', lineStyle: { width: 1.75, color: c },
            areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: t.alpha(c, 0.22) }, { offset: 1, color: t.alpha(c, 0) }] } },
          }],
        };
      };
      this.trendCache.set(r.id, o);
    }
    return o;
  }

  // ── Rule detail popup ──────────────────────────────────────────────────────
  readonly selRule = signal<string | null>(null);
  readonly selIdx = computed(() => this.rules().findIndex((r) => r.id === this.selRule()));
  readonly rule = computed(() => (RULES as any[]).find((r) => r.id === this.selRule()) ?? null);
  /** Calibration on record for this rule, matched by name ("Invoice Splitting" ↔ "Invoice Splitting Detection"). */
  readonly ruleCal = computed(() => {
    const r = this.rule();
    if (!r) return null;
    const n = String(r.name).toLowerCase();
    return (CALIBRATIONS as any[]).find((c) => n.startsWith(String(c.rule).toLowerCase())) ?? null;
  });
  readonly ruleTrend = computed(() => {
    const r = this.rule();
    if (!r) return null;
    const d: number[] = r.trend;
    return linesOption(d.map((_, i) => (i === d.length - 1 ? 'Now' : 'P' + (i + 1))), [{ name: 'Accuracy', data: d, color: this.statusColor(r.status), area: true }], {
      suffix: '%', yMin: Math.floor(Math.min(...d) - 2), yMax: 100, legend: false,
    });
  });

  openRule(id: string) {
    this.selRule.set(id);
  }
  stepRule(d: number) {
    const list = this.rules();
    const i = this.selIdx() + d;
    if (i >= 0 && i < list.length) this.selRule.set(list[i].id);
  }
  statusLabel(s: string) {
    return (s.charAt(0).toUpperCase() + s.slice(1)).replace('-', ' ');
  }
  statusAction(s: string) {
    return s === 'healthy'
      ? { t: 'Keep running', d: 'Accuracy is stable — ABHYAS keeps watching for drift.', icon: 'check_circle' }
      : s === 'watch'
        ? { t: 'Watch closely', d: 'Accuracy or false positives are moving — ABHYAS is tracking drift before the next calibration.', icon: 'visibility' }
        : { t: 'Recalibrate the threshold', d: 'Accuracy has slipped — queue a threshold A/B test and let a challenger prove a better cut-off.', icon: 'tune' };
  }

  // Auto-dispose queue decisions (buttons were inert in the original; here they record the reviewer's call)
  readonly decisions = signal<Record<string, Decision>>({});
  readonly pendingCount = computed(() => this.approvals.filter((a) => !this.decisions()[a.id]).length);

  decide(id: string, d: Decision) {
    this.decisions.update((x) => ({ ...x, [id]: d }));
  }
  approveAll() {
    this.decisions.update((x) => {
      const n = { ...x };
      for (const a of this.approvals) if (!n[a.id]) n[a.id] = 'approved';
      return n;
    });
  }
  undo(id: string) {
    this.decisions.update((x) => {
      const n = { ...x };
      delete n[id];
      return n;
    });
  }

  statusColor(s: string) {
    return s === 'healthy' ? G.green : s === 'watch' ? G.amber : G.red;
  }
  fpColor(fp: number) {
    return fp > 10 ? G.red : fp > 5 ? G.amber : G.green;
  }
  moduleColor(m: string) {
    return MODULES[m]?.color ?? G.blue;
  }

  rate(c: number, s: number) {
    return ((c / s) * 100).toFixed(1);
  }
  diff(a: number, b: number) {
    return Math.abs(a - b).toFixed(1);
  }
}
