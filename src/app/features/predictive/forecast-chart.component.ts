import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartTokens, SnChart } from '../../shared/charts/chart';
import { G } from '../../core/palette';

/**
 * Forecast line (ECharts): the trajectory is history up to "now" (solid area) and the
 * 30/60/90-day forecast after it (dashed, over a soft forecast band). Thresholds at
 * 75 (critical) and 50 (elevated) are labelled in the right gutter so they never
 * collide with the data; NOW / 30D / 60D / 90D are x-axis labels with the value above
 * each point.
 */
@Component({
  selector: 'sn-forecast-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SnChart],
  template: `
    <sn-chart [options]="opts()" [height]="height()" />
    <div class="key">
      <span><i class="solid"></i>History</span>
      <span><i class="dash"></i>Forecast</span>
      <span><i class="thr crit"></i>Critical 75</span>
      <span><i class="thr"></i>Elevated 50</span>
    </div>
  `,
  styles: `
    :host { display: block; }
    .key { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 4px; font-size: 11px; color: var(--sn-text-3); }
    .key span { display: inline-flex; align-items: center; gap: 6px; }
    .key i { display: inline-block; width: 14px; height: 0; border-top: 2px solid var(--sn-text-2); }
    .key i.dash { border-top-style: dashed; }
    .key i.thr { border-top: 1.5px dashed color-mix(in srgb, var(--g-amber) 70%, transparent); }
    .key i.thr.crit { border-top-color: color-mix(in srgb, var(--g-red) 70%, transparent); }
  `,
})
export class ForecastChart {
  trajectory = input<number[]>([]);
  current = input(0);
  color = input<string>(G.purple);
  /** Label the final three points as 30D / 60D / 90D (otherwise only the last as 30D). */
  horizons = input(true);
  height = input(190);

  private nowIdx = computed(() => {
    const t = this.trajectory();
    const i = t.indexOf(this.current());
    return i >= 0 ? i : Math.max(0, t.length - 4);
  });

  /** index → horizon label ('NOW' / '30D' / …) for the labelled points. */
  private marks = computed(() => {
    const t = this.trajectory();
    const now = this.nowIdx();
    const m = new Map<number, string>([[now, 'NOW']]);
    if (this.horizons() && t.length - 3 > now) ['30D', '60D', '90D'].forEach((l, k) => m.set(t.length - 3 + k, l));
    else if (t.length - 1 > now) m.set(t.length - 1, '30D');
    return m;
  });

  opts = computed(() => {
    const t = this.trajectory();
    const now = this.nowIdx();
    const marks = this.marks();
    const color = this.color();
    // Unique category keys (tooltip-friendly); the axis only prints the horizon labels.
    const cats = t.map((_, i) => marks.get(i) ?? (i < now ? `T−${now - i}` : `+${i - now}`));
    const hist = t.map((v, i) => (i <= now ? v : null));
    const fc = t.map((v, i) => (i >= now ? v : null));

    return (k: ChartTokens) => {
      const c = k.color(color);
      const red = k.color(G.red);
      const amber = k.color(G.amber);
      const pointLabel = (show: (i: number) => boolean) => ({
        show: true, position: 'top', distance: 6, color: k.text, fontSize: 11, fontWeight: 600,
        formatter: (p: any) => (show(p.dataIndex) && p.value != null ? String(p.value) : ''),
      });
      const symbolSize = (show: (i: number) => boolean, big = -1) => (_: any, p: any) => (show(p.dataIndex) ? (p.dataIndex === big ? 9 : 7) : 0);
      const histShow = (i: number) => i === now;
      const fcShow = (i: number) => i !== now && marks.has(i);

      return {
        tooltip: { trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: k.border } }, formatter: (ps: any[]) => {
          const p = ps.find((x) => x.value != null);
          if (!p) return '';
          const zone = p.dataIndex > now ? 'Forecast' : p.dataIndex === now ? 'Now' : 'History';
          return `<span style="color:${k.text2}">${zone} · ${p.name}</span><br/><b>${p.value}</b>`;
        } },
        grid: { left: 4, right: 58, top: 22, bottom: 4 },
        xAxis: {
          type: 'category', data: cats, boundaryGap: false,
          axisLine: { show: false },
          axisLabel: { interval: 0, color: k.text2, fontSize: 10.5, fontFamily: k.mono, formatter: (_: string, i: number) => marks.get(i) ?? '' },
        },
        yAxis: { type: 'value', min: 0, max: 100, interval: 25, axisLabel: { fontSize: 10.5 } },
        series: [
          {
            name: 'History', type: 'line', data: hist, smooth: 0.3, connectNulls: false, z: 3,
            symbol: 'circle', showSymbol: true, symbolSize: symbolSize(histShow, now),
            lineStyle: { width: 2.25, color: c }, itemStyle: { color: c, borderColor: k.surface, borderWidth: 2 },
            label: pointLabel(histShow),
            areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: k.alpha(c, 0.18) }, { offset: 1, color: k.alpha(c, 0) }] } },
            markLine: {
              symbol: 'none', silent: true, animation: false,
              data: [
                { yAxis: 75, lineStyle: { color: k.alpha(red, 0.55), type: [4, 4], width: 1 }, label: { formatter: 'Critical', color: red, fontSize: 10.5, position: 'end', distance: 6 } },
                { yAxis: 50, lineStyle: { color: k.alpha(amber, 0.55), type: [4, 4], width: 1 }, label: { formatter: 'Elevated', color: amber, fontSize: 10.5, position: 'end', distance: 6 } },
              ],
            },
          },
          {
            name: 'Forecast', type: 'line', data: fc, smooth: 0.3, connectNulls: false, z: 2,
            symbol: 'circle', showSymbol: true, symbolSize: symbolSize(fcShow),
            lineStyle: { width: 2.25, color: c, type: [5, 4] }, itemStyle: { color: k.surface, borderColor: c, borderWidth: 2 },
            label: pointLabel(fcShow),
            markArea: t.length - 1 > now ? {
              silent: true,
              itemStyle: { color: k.alpha(k.text3, k.dark ? 0.1 : 0.06) },
              data: [[{ xAxis: cats[now] }, { xAxis: cats[t.length - 1] }]],
            } : undefined,
          },
        ],
      };
    };
  });
}
