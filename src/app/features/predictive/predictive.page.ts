import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { ChartTokens, heatmapOption } from '../../shared/charts/chart';
import { G } from '../../core/palette';
import { EMPLOYEE_RISK, PATTERN_DISCOVERIES, RADAR_DIMENSIONS, VENDOR_FORECAST } from '../../data/sentinel.data';
import { ForecastChart } from './forecast-chart.component';

type SubTab = 'vendors' | 'employees' | 'radar' | 'patterns';

/** Predictive Risk Engine — original: `e === "predictive"` view inside `gc`. */
@Component({
  selector: 'sn-predictive-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal, ForecastChart],
  templateUrl: './predictive.page.html',
  styleUrl: './predictive.page.scss',
})
export class PredictivePage {
  readonly G = G;
  readonly vendors: any[] = VENDOR_FORECAST;
  readonly employees: any[] = EMPLOYEE_RISK;
  readonly patterns: any[] = PATTERN_DISCOVERIES;
  readonly dims: string[] = RADAR_DIMENSIONS;

  readonly tabs: { id: SubTab; l: string; icon: string; c: string }[] = [
    { id: 'vendors', l: 'Vendor Forecast', icon: 'storefront', c: G.blue },
    { id: 'employees', l: 'Employee Heatmap', icon: 'grid_view', c: G.purple },
    { id: 'radar', l: 'Early Warning Radar', icon: 'radar', c: G.amber },
    { id: 'patterns', l: 'Pattern Discovery', icon: 'insights', c: G.red },
  ];

  /** original: qe / A */
  readonly tab = signal<SubTab>('vendors');
  /** original: Z / G — selected row in the active table */
  readonly sel = signal(-1);

  /** Row click: select (original Z) or collapse the drill-down if already open. */
  toggleRow(i: number) {
    this.sel.set(i);
  }

  selectTab(id: SubTab) {
    this.tab.set(id);
    this.sel.set(-1);
  }

  // ── KPI strip (derived from the forecast data) ────────────────────────────
  readonly critical90 = this.vendors.filter((v) => v.d90 >= 85).length;
  readonly empCritical = this.employees.filter((e) => e.current >= 75).length;
  readonly avgNow = Math.round(this.vendors.reduce((a, v) => a + v.current, 0) / this.vendors.length);
  readonly avg90 = Math.round(this.vendors.reduce((a, v) => a + v.d90, 0) / this.vendors.length);

  // ── Employee heatmap (ECharts) ────────────────────────────────────────────
  readonly empDims = ['Now', 'CIBIL', 'T&E', 'Peer', 'Behavior', '30d'];
  private empVals(e: any): number[] { return [e.current, e.cibil, e.tne, e.peer, e.behavior, e.d30]; }
  readonly empHeatHeight = this.employees.length * 40 + 30;
  /** Rows = employees, columns = dimensions; the selected employee's label is highlighted. */
  readonly empHeat = computed(() => {
    const sel = this.sel();
    const emps = this.employees;
    const cells: [number, number, number][] = [];
    emps.forEach((e, y) => this.empVals(e).forEach((v, x) => cells.push([x, y, v])));
    const base = heatmapOption(this.empDims, emps.map((e) => e.id), cells, { min: 0, max: 100 });
    return (t: ChartTokens) => {
      const o: any = base(t);
      const tone = (c: string, a: number) => t.alpha(t.color(c), t.dark ? a + 0.08 : a);
      o.visualMap = {
        type: 'piecewise', show: false, dimension: 2,
        pieces: [
          { gte: 75, color: tone(G.red, 0.42) },
          { gte: 50, lt: 75, color: tone(G.amber, 0.3) },
          { gte: 30, lt: 50, color: tone(G.orange, 0.18) },
          { lt: 30, color: tone(G.green, 0.16) },
        ],
      };
      o.grid = { top: 26, right: 4, bottom: 4, left: 4 };
      o.tooltip = {
        trigger: 'item',
        formatter: (p: any) => {
          const e = emps[p.value[1]];
          return `<b>${e.name}</b><br/><span style="color:${t.text2}">${e.id} · ${e.dept} · ${e.entity}</span><br/>${this.empDims[p.value[0]]}: <b>${p.value[2]}</b>`;
        },
      };
      o.xAxis = { ...o.xAxis, position: 'top', axisLabel: { color: t.text2, fontSize: 10.5, fontFamily: t.mono, interval: 0 } };
      o.yAxis = {
        ...o.yAxis, inverse: true, triggerEvent: true,
        axisLabel: {
          interval: 0, margin: 12,
          formatter: (_: string, i: number) => `{${i === sel ? 'ns' : 'n'}|${emps[i].name}}\n{m|${emps[i].id} · ${emps[i].dept} · ${emps[i].entity}}`,
          rich: {
            n: { color: t.text, fontSize: 12, fontWeight: 500, lineHeight: 16, align: 'right' },
            ns: { color: t.color(G.blue), fontSize: 12, fontWeight: 600, lineHeight: 16, align: 'right' },
            m: { color: t.text3, fontSize: 10, fontFamily: t.mono, lineHeight: 14, align: 'right' },
          },
        },
      };
      o.series = [{
        ...o.series[0],
        data: cells.map((c) => ({ value: c, label: { fontWeight: c[2] >= 75 ? 600 : 500 } })),
        label: { show: true, fontSize: 11.5, color: t.text, fontFamily: t.font },
        itemStyle: { borderColor: t.surface, borderWidth: 3, borderRadius: 6 },
        emphasis: { itemStyle: { borderColor: t.text3, borderWidth: 1 } },
        cursor: 'pointer',
      }];
      return o;
    };
  });

  /** Heatmap cell or y-axis label click → select / collapse that employee. */
  onEmpClick(p: any) {
    const i = p?.componentType === 'yAxis'
      ? this.employees.findIndex((e) => e.id === p.value)
      : Array.isArray(p?.value) ? p.value[1] : -1;
    if (i >= 0) this.toggleRow(i);
  }

  /** Early-warning radar: the top 4 vendors (original `fr.slice(0, 4)`). */
  readonly radarEntities = this.vendors.slice(0, 4).map((d) => {
    const hot = d.current >= 75;
    return {
      d,
      hot,
      values: [
        Math.min(100, d.current + 5),
        Math.min(100, d.current),
        hot ? 85 : 55,
        Math.min(100, (d.current || 0) + 10),
        hot ? 92 : 48,
        Math.min(100, parseInt(d.velocity, 10) * 8 || 30),
      ],
    };
  });

  // ── Colour rules (same thresholds as the original) ────────────────────────
  nowColor(v: number) { return v >= 75 ? G.red : v >= 50 ? G.amber : G.green; }
  d90Color(v: number) { return v >= 85 ? G.red : v >= 70 ? G.amber : v >= 50 ? G.orange : G.green; }
  empColor(v: number) { return v >= 75 ? G.red : v >= 50 ? G.amber : v >= 30 ? G.orange : G.green; }
  actionColor(a: string) {
    if (/BLOCK|TERMINATE|REJECT/.test(a)) return G.red;
    if (/HOLD|DISABLE|SUSPEND/.test(a)) return G.amber;
    if (a.includes('CONTINUE')) return G.green;
    return G.blue;
  }
  actionIcon(a: string) {
    if (/BLOCK|TERMINATE|REJECT/.test(a)) return 'block';
    if (/HOLD|DISABLE|SUSPEND/.test(a)) return 'pause_circle';
    if (a.includes('CONTINUE')) return 'check_circle';
    return 'visibility';
  }
  sevColor(s: string) {
    return s === 'critical' ? G.red : s === 'high' ? G.orange : s === 'medium' ? G.amber : G.indigo;
  }
  sevIcon(s: string) {
    return s === 'critical' ? 'crisis_alert' : s === 'high' ? 'warning' : s === 'medium' ? 'error' : 'info';
  }
  delta(d: any) { return d.d90 - d.current; }
  empBars(e: any) {
    return [
      { l: 'CIBIL', v: e.cibil },
      { l: 'T&E', v: e.tne },
      { l: 'Peer', v: e.peer },
      { l: 'Behavior', v: e.behavior },
    ];
  }

}
