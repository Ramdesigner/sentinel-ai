import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { ChartTokens } from '../../shared/charts/chart';
import { G } from '../../core/palette';
import { ROI_STATS } from '../../data/sentinel.data';

/** "₹52.4 Cr" → { prefix: '₹', value: 52.4, decimals: 1, suffix: ' Cr' } so it can count up. */
function money(s: string) {
  const m = /^(\D*)([\d.]+)(.*)$/.exec(s) ?? ['', '', '0', ''];
  const num = m[2];
  return { prefix: m[1], value: Number(num), decimals: (num.split('.')[1] ?? '').length, suffix: m[3] };
}

type Trend = { month: string; detected: number; recovered: number; cases: number };

/** ROI — money Sentinel has found, recovered and saved. */
@Component({
  selector: 'sn-roi-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-page">
      <sn-page-header
        icon="savings"
        [color]="G.green"
        title="ROI"
        subtitle="Money found, recovered and saved."
      />

      <div class="sn-kpis">
        @for (k of kpis; track k.label; let i = $index) {
          <sn-stat class="sn-enter" [style.--i]="i" [label]="k.label" [icon]="k.icon" [color]="k.color"
                   [value]="k.m.value" [prefix]="k.m.prefix" [suffix]="k.m.suffix" [decimals]="k.m.decimals"
                   [sub]="k.sub" [spark]="k.spark" />
        }
      </div>

      <div class="main">
        <!-- Monthly detection trend -->
        <section class="sn-card sn-enter" style="--i: 3">
          <div class="sn-card__head">
            <mat-icon class="head-ic">trending_up</mat-icon>
            <div class="sn-card__title">Fraud found each month</div>
            <span class="sn-chip sn-chip--sm" [style.--c]="G.red">
              <mat-icon>north_east</mat-icon>{{ growth }}x since {{ trend[0].month }}
            </span>
          </div>
          <sn-chart [options]="trendOpts" [height]="220" />
        </section>

        <!-- Reviewer productivity -->
        <section class="sn-card sn-enter" style="--i: 4">
          <div class="sn-card__head">
            <mat-icon class="head-ic">person_check</mat-icon>
            <div class="sn-card__title">Reviewer productivity</div>
          </div>

          <div class="prod">
            <div class="prod__num sn-num" [style.color]="G.green"><sn-count [value]="3.7" [decimals]="1" suffix="x" /></div>
            <div class="prod__txt">
              <div class="prod__t">more cases per reviewer</div>
            </div>
          </div>

          <sn-chart class="prod__chart" [options]="prodOpts" [height]="104" />
        </section>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; container-type: inline-size; }

    .head-ic { font-size: 18px; width: 18px; height: 18px; color: var(--sn-text-2); }

    .main { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 12px; }
    @container (max-width: 980px) { .main { grid-template-columns: minmax(0, 1fr); } }

    .prod { display: flex; align-items: center; gap: 12px; padding: 4px 0 14px; border-bottom: 1px solid var(--sn-border); }
    .prod__num { font-size: 28px; line-height: 1.1; flex: none; }
    .prod__txt { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .prod__t { font: 500 13.5px/1.3 var(--sn-font-display); color: var(--sn-text); }
    .prod__chart { margin-top: 12px; }
  `,
})
export class RoiPage {
  protected readonly G = G;
  protected readonly stats = ROI_STATS;
  protected readonly trend: Trend[] = ROI_STATS.monthlyTrend;

  protected readonly kpis = [
    { label: 'Fraud detected to date', m: money(ROI_STATS.fraudDetected), color: G.red, icon: 'gpp_maybe', sub: 'All 4 modules', spark: this.trend.map((d) => d.detected) },
    { label: 'Recovery started', m: money(ROI_STATS.fraudRecovery), color: G.green, icon: 'currency_rupee', sub: `${ROI_STATS.recoveryRate} of detected fraud`, spark: this.trend.map((d) => d.recovered) },
    { label: 'Penalties avoided', m: money(ROI_STATS.penaltiesAvoided), color: G.pink, icon: 'shield', sub: `${ROI_STATS.regulatoryFilings} filings on time`, spark: this.trend.map((d) => d.cases) },
    { label: 'Reviewer hours saved', m: { prefix: '', value: ROI_STATS.timeSaved, decimals: 0, suffix: '' }, color: G.blue, icon: 'schedule', sub: `≈ ₹${((ROI_STATS.timeSaved * 2500) / 1e5).toFixed(1)}L reviewer cost`, spark: [] as number[] },
  ];

  protected readonly growth = (this.trend[this.trend.length - 1].detected / this.trend[0].detected).toFixed(1);

  /** Detected (bars, labelled) with recovered (line); the last, estimated month is drawn hollow. */
  protected readonly trendOpts = (t: ChartTokens) => {
    const red = t.color(G.red);
    const green = t.color(G.green);
    const last = this.trend.length - 1;
    const cr = (v: number) => `₹${v} Cr`;
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.alpha(red, 0.05) } }, valueFormatter: cr },
      legend: { top: 0, right: 0, data: ['Detected', 'Recovered'] },
      grid: { top: 34 },
      xAxis: { type: 'category', data: this.trend.map((d) => d.month), axisLabel: { interval: 0, hideOverlap: true } },
      yAxis: { type: 'value', splitNumber: 3, axisLabel: { formatter: (v: number) => `₹${v}` } },
      series: [
        {
          name: 'Detected', type: 'bar', barMaxWidth: 32,
          itemStyle: { color: red },
          data: this.trend.map((d, i) => ({
            value: d.detected,
            itemStyle: i === last
              ? { color: t.alpha(red, 0.18), borderColor: red, borderWidth: 1, borderType: [3, 3], borderRadius: [6, 6, 2, 2] }
              : { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: red }, { offset: 1, color: t.alpha(red, 0.7) }] }, borderRadius: [6, 6, 2, 2] },
          })),
          label: { show: true, position: 'top', color: t.text, fontSize: 11, fontWeight: 500, fontFamily: t.mono },
          animationDelay: (i: number) => i * 60,
        },
        {
          name: 'Recovered', type: 'line', data: this.trend.map((d) => d.recovered), smooth: 0.3,
          symbol: 'circle', symbolSize: 6, z: 3,
          lineStyle: { width: 2, color: green },
          itemStyle: { color: green, borderColor: t.surface, borderWidth: 1.5 },
        },
      ],
    };
  };

  /** Before vs with Sentinel, cases per reviewer per day. */
  protected readonly prodOpts = (t: ChartTokens) => {
    const blue = t.color(G.blue);
    const rows = [
      { l: 'Before', v: this.stats.casesPerDay.before as number, c: t.text3 },
      { l: 'With Sentinel', v: this.stats.casesPerDay.after as number, c: blue },
    ];
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.alpha(blue, 0.05) } }, valueFormatter: (v: number) => `${v} cases/day` },
      grid: { top: 4, bottom: 4, left: 4, right: 36 },
      xAxis: { type: 'value', show: false, max: Math.ceil(rows[1].v) },
      yAxis: { type: 'category', inverse: true, data: rows.map((r) => r.l), axisLine: { show: false }, axisLabel: { color: t.text2, fontSize: 12 } },
      series: [{
        type: 'bar', barWidth: 14,
        showBackground: true, backgroundStyle: { color: t.surface3, borderRadius: [0, 4, 4, 0] },
        data: rows.map((r) => ({ value: r.v, itemStyle: { color: r.c, borderRadius: [0, 4, 4, 0] } })),
        label: { show: true, position: 'right', color: t.text, fontSize: 11.5, fontWeight: 500, fontFamily: t.mono },
        animationDelay: (i: number) => i * 200,
      }],
    };
  };
}
