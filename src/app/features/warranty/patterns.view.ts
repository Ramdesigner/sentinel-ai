import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { DEALER_COLOR, DEALER_NAME, WData, inr, lakh, num } from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

/** Repeat patterns: returning vehicles, odometer conflicts, identical amounts and the quarterly trend. */
@Component({
  selector: 'sn-w-patterns',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    @if (s.has('pattern')) {
      <div class="stack">
        <h2 class="big">The register alone shows vehicles and values that repeat too neatly.</h2>
        <p class="lede">{{ lede() }}</p>

        <section class="sn-card">
          <div class="ph"><b>Vehicles that keep coming back</b><span>3 or more claims on one chassis</span></div>
          <div class="scroll-x">
            @let sw = swim();
            <svg [attr.viewBox]="'0 0 1200 ' + sw.h" class="swim">
              @for (t of sw.ticks; track t.label) {
                <line class="grid" [attr.x1]="t.x" [attr.x2]="t.x" y1="8" [attr.y2]="sw.h - 24" />
                <text class="faint" [attr.x]="t.x" [attr.y]="sw.h - 8" text-anchor="middle" font-size="11">{{ t.label }}</text>
              }
              @for (r of sw.rows; track r.ch) {
                <text x="0" [attr.y]="r.y - 4" font-size="13" font-weight="600">Chassis …{{ r.ch }}</text>
                <text class="dim" x="0" [attr.y]="r.y + 13" font-size="11.5">{{ r.meta }}</text>
                @if (r.missing) { <text class="warn" x="0" [attr.y]="r.y + 28" font-size="11">{{ r.missing }}</text> }
                <line class="path" pathLength="1" [attr.x1]="r.from" [attr.x2]="r.to" [attr.y1]="r.y" [attr.y2]="r.y" />
                @for (p of r.points; track p.jc) {
                  <circle class="visit" [class.warn]="!!r.missing" [attr.cx]="p.x" [attr.cy]="r.y" r="6.5"><title>{{ p.title }}</title></circle>
                }
                <text class="dim" [attr.x]="r.noteX" [attr.y]="r.noteY" font-size="11.5">{{ r.note }}</text>
              }
            </svg>
          </div>
        </section>

        <div class="two">
          <section class="sn-card">
            <div class="ph"><b>Odometers that do not add up</b><span>consecutive claims, same chassis</span></div>
            @for (o of odo(); track o.key; let i = $index) {
              <div class="odo w-in" [style.animation-delay.s]="i * .06">
                <div class="who"><b class="sn-mono">…{{ o.ch }}</b><small>{{ o.dealer }}</small></div>
                <div class="mid"><div class="ends"><span>{{ o.from }}</span><span>{{ o.to }}</span></div><i class="bar-fill"></i><small>{{ o.note }}</small></div>
                <div class="end"><span class="pill" [style.--c]="o.color">{{ o.tag }}</span><b class="sn-num">{{ o.amt }}</b></div>
              </div>
            }
          </section>
          <section class="sn-card">
            <div class="ph"><b>Identical amounts, different vehicles</b><span>same dealer, to the paisa</span></div>
            <div class="amounts">
              @for (a of amounts(); track $index) { <div><b class="sn-num">{{ a.amt }}<em>×{{ a.n }}</em></b><span>{{ a.meta }}</span></div> }
            </div>
          </section>
        </div>

        <section class="sn-card">
          <div class="ph"><b>Approved value by quarter</b><span>₹ lakh · line shows value with reused photographs</span></div>
          <sn-chart [options]="trend()" [height]="300" />
        </section>
      </div>
    } @else {
      <section class="sn-card gate"><mat-icon>lock</mat-icon><span>Repeat patterns are produced by the Pattern agent.</span>
        <button class="sn-btn sn-btn--filled" (click)="s.dispatch('pattern')">Run Pattern agent</button></section>
    }
  `,
  styles: [W_STYLES, `
    .swim { min-width: 900px; }
    .grid { stroke: var(--sn-border); }
    .path { stroke: #e0b000; stroke-width: 1.5; stroke-dasharray: 1; animation: w-draw 1.2s ease both; }
    .visit { fill: #ffe600; } .visit.warn { fill: var(--g-red); }
    svg text.warn { fill: var(--g-red); }
    .two { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 12px; align-items: start; }
    @media (max-width: 1300px) { .two { grid-template-columns: minmax(0, 1fr); } }
    .odo { display: grid; grid-template-columns: 90px minmax(0, 1fr) 100px; gap: 12px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--sn-border); }
    .who, .mid, .end { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .who b { font-size: 12px; color: var(--sn-text); } .who small, .mid small { font-size: 11px; color: var(--sn-text-3); }
    .ends { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; color: var(--sn-text-2); }
    .mid i { height: 3px; border-radius: 2px; background: linear-gradient(90deg, #ffe600, var(--g-red)); }
    .end { align-items: flex-end; } .end b { font-size: 12px; color: var(--sn-text); }
    .amounts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
    .amounts div { display: flex; flex-direction: column; gap: 3px; padding: 9px 10px; border: 1px solid var(--sn-border); border-radius: 10px; }
    .amounts b { font-size: 14px; color: var(--sn-text); } .amounts em { font-style: normal; margin-left: 6px; font-size: 11px; color: var(--sn-primary); }
    .amounts span { font-size: 11px; color: var(--sn-text-3); line-height: 1.4; }
    .gate { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 16px; color: var(--sn-text-2); }
  `],
})
export class WarrantyPatterns {
  protected readonly s = inject(WarrantyStore);
  protected readonly data = computed(() => this.s.data() as WData);

  protected readonly lede = computed(() => {
    const D = this.data();
    return `${D.rep.nch} vehicles account for ${D.rep.n} claims worth ${lakh(D.rep.amt)}. ${D.odo.length} pairs of consecutive claims carry odometer readings that conflict, `
      + `and ${D.same.length} approved amounts recur across different vehicles at the same dealer.`;
  });

  protected readonly swim = computed(() => {
    const list = this.data().rep.list;
    const all = list.flatMap((r) => r.claims.map((c) => +new Date(c.iso)));
    const t0 = Math.min(...all) - 864e5 * 20, t1 = Math.max(...all) + 864e5 * 20;
    const x = (t: number) => 250 + ((t - t0) / (t1 - t0)) * 920;
    const h = list.length * 58 + 34;
    const ticks: { x: number; label: string }[] = [];
    for (let y = 2021; y <= 2026; y++) {
      for (const m of [0, 6]) {
        const t = +new Date(y, m, 1);
        if (t > t0 && t < t1) ticks.push({ x: x(t), label: `${m ? 'Jul' : 'Jan'} ${y}` });
      }
    }
    const rows = list.map((r, i) => {
      const y = 30 + i * 58;
      const points = r.claims.map((c) => ({ jc: c.jc, x: x(+new Date(c.iso)), title: `${c.date} · ${c.comp} · ${num(c.km)} km · ${inr(c.amt)}` }));
      const from = points[0].x, to = points[points.length - 1].x, far = to + 14 > 950;
      return { ch: r.ch, y, points, from, to, meta: `${r.n} claims · ${inr(r.amt)} · ${DEALER_NAME[r.dealer]}`,
        missing: r.nofolder ? `no evidence folder for ${r.nofolder} of ${r.n}` : '',
        note: `${r.claims[0].comp.split('/')[0].trim()} · ${r.span} days`, noteX: far ? from : to + 14, noteY: far ? y + 22 : y + 4 };
    });
    return { h, ticks, rows };
  });

  protected readonly odo = computed(() => this.data().odo.map((o) => {
    const perDay = Math.abs(o.km / Math.max(o.days, 1)), stalled = o.km < 100, impossible = perDay > 2000;
    return {
      key: o.a + o.b, ch: o.ch, dealer: DEALER_NAME[o.dealer], from: `${o.da} · ${num(o.ka)} km`, to: `${o.db} · ${num(o.kb)} km`,
      note: stalled ? `${o.km} km in ${o.days} days between two claims` : `${num(o.km)} km in ${o.days} day${o.days > 1 ? 's' : ''} · ${num(Math.round(perDay))} km a day`,
      tag: stalled ? 'Stalled' : impossible ? 'Impossible' : 'Improbable', color: stalled || impossible ? G.red : G.orange, amt: inr(o.amt),
    };
  }));

  protected readonly amounts = computed(() => this.data().same.map((a) => ({
    amt: '₹' + a.amt.toLocaleString('en-IN', { minimumFractionDigits: 2 }), n: a.n, meta: `${a.comp} · ${DEALER_NAME[a.dealer].replace('Dealer ', '')}`,
  })));

  protected readonly trend = computed(() => {
    const T = this.data().trend;
    const toLakh = (v: number) => +(v / 1e5).toFixed(2);
    return {
      tooltip: { trigger: 'axis', valueFormatter: (v: number) => `₹${v} lakh` },
      legend: { bottom: 0 },
      grid: { bottom: 34 },
      xAxis: { type: 'category', data: T.q.map((q) => `${q.slice(4)} ${q.slice(2, 4)}`) },
      yAxis: { type: 'value' },
      series: [
        ...Object.keys(T.series).map((k) => ({ name: DEALER_NAME[k], type: 'bar', stack: 'v', barWidth: '55%', itemStyle: { color: DEALER_COLOR[k] }, data: T.series[k].map(toLakh) })),
        { name: 'Claims with reused photographs', type: 'line', smooth: true, symbolSize: 7, itemStyle: { color: G.red }, lineStyle: { width: 2.5 }, data: T.flagged.map(toLakh) },
      ],
    };
  });
}
