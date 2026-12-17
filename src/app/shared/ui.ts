/**
 * Sentinel AI — shared UI kit. Import `SN_UI` into any standalone component:
 *   imports: [...SN_UI]
 * All components are signal-based, OnPush and theme-aware (CSS vars).
 */
import {
  ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, effect, inject, input, signal, untracked,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SnBrandMark } from './brand-mark';
import { G, moduleOf, remap, scoreColor, severityColor } from '../core/palette';
import { ChartPoint, ChartTokens, DonutSegment, SnChart, areaOption, barOption, donutOption, radarOption } from './charts/chart';
export type { ChartPoint, DonutSegment } from './charts/chart';
export { SnChart } from './charts/chart';

const OnPush = ChangeDetectionStrategy.OnPush;

// ── Logo ─────────────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-logo',
  changeDetection: OnPush,
  imports: [SnBrandMark],
  template: `
    <sn-brand-mark class="mark" [size]="size()" />
    @if (word()) {
      <span class="word">
        <span class="name">Sentinel <b>AI</b></span>
        @if (tagline()) { <span class="tag">{{ tagline() }}</span> }
      </span>
    }
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 10px; }
    .mark { display: inline-flex; }
    .word { display: flex; flex-direction: column; line-height: 1.1; }
    .name { font: 600 16px/1.1 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); }
    .name b { font-weight: 700; color: light-dark(#8a6a00, #ffe600); }
    .tag { font: 500 10px/1.2 var(--sn-mono); letter-spacing: .05em; text-transform: uppercase; color: var(--sn-text-3); margin-top: 3px; }
  `,
})
export class SnLogo {
  size = input(34);
  word = input(true);
  tagline = input<string>('');
}

// ── Count-up number ──────────────────────────────────────────────────────────
@Component({
  selector: 'sn-count',
  changeDetection: OnPush,
  template: `{{ prefix() }}{{ display() }}{{ suffix() }}`,
  styles: `:host { font-feature-settings: 'tnum'; }`,
})
export class SnCount implements OnInit {
  value = input.required<number>();
  decimals = input(0);
  prefix = input('');
  suffix = input('');
  duration = input(1200);
  /** 'en-IN' groups as 12,84,312 like the original app. */
  locale = input('en-IN');
  private current = signal(0);
  private raf = 0;
  display = computed(() =>
    this.current().toLocaleString(this.locale(), { minimumFractionDigits: this.decimals(), maximumFractionDigits: this.decimals() }),
  );
  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.raf));
    effect(() => {
      const target = this.value();
      untracked(() => this.animate(target)); // reading `current` must not restart the animation
    });
  }
  ngOnInit() {}
  private animate(target: number) {
    cancelAnimationFrame(this.raf);
    const from = this.current();
    const start = performance.now();
    const dur = this.duration();
    const step = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - start) / dur));
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * e;
      const f = Math.pow(10, this.decimals());
      this.current.set(Math.round(v * f) / f || 0);
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
}

// ── Sparkline ────────────────────────────────────────────────────────────────
let uid = 0;
@Component({
  selector: 'sn-sparkline',
  changeDetection: OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 ' + width() + ' ' + height()" [style.width.px]="width()" [style.height.px]="height()" preserveAspectRatio="none">
      <defs>
        <linearGradient [attr.id]="gid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" [attr.stop-color]="c()" stop-opacity=".28" />
          <stop offset="1" [attr.stop-color]="c()" stop-opacity="0" />
        </linearGradient>
      </defs>
      @if (fill()) { <path [attr.d]="area()" [attr.fill]="'url(#' + gid + ')'" /> }
      <path [attr.d]="line()" fill="none" [attr.stroke]="c()" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="draw" pathLength="1000" />
      @if (dot()) { <circle [attr.cx]="last()[0]" [attr.cy]="last()[1]" r="2.75" [attr.fill]="c()" stroke="var(--sn-surface)" stroke-width="1.5" /> }
    </svg>
  `,
  styles: `:host{display:inline-block;line-height:0} .draw{stroke-dasharray:1000;animation:sn-draw 1.2s var(--sn-ease-emph) both;--len:1000}`,
})
export class SnSparkline {
  data = input<number[]>([]);
  color = input<string>(G.blue);
  width = input(120);
  height = input(32);
  fill = input(true);
  dot = input(true);
  gid = 'spk' + uid++;
  c = computed(() => remap(this.color()));
  private pts = computed(() => {
    const d = this.data().length ? this.data() : [0, 0];
    const min = Math.min(...d), max = Math.max(...d);
    const w = this.width(), h = this.height(), pad = 3;
    return d.map((v, i) => [ (i / (d.length - 1 || 1)) * (w - pad * 2) + pad, h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2) ]);
  });
  /** Smooth Catmull-Rom → cubic Bézier path. */
  line = computed(() => {
    const p = this.pts();
    if (p.length < 3) return p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2;
      const k = 0.18;
      d += ` C${(p1[0] + (p2[0] - p0[0]) * k).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) * k).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) * k).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) * k).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  });
  area = computed(() => {
    const p = this.pts();
    return this.line() + ` L${p[p.length - 1][0]} ${this.height()} L${p[0][0]} ${this.height()} Z`;
  });
  last = computed(() => this.pts()[this.pts().length - 1]);
}

// ── Charts (Apache ECharts via <sn-chart>) ──────────────────────────────────
// These keep the original simple inputs; for anything custom use <sn-chart [options]>.
@Component({
  selector: 'sn-area-chart',
  changeDetection: OnPush,
  imports: [SnChart],
  template: `<sn-chart [options]="opts()" [height]="height()" />`,
  styles: `:host{display:block}`,
})
export class SnAreaChart {
  data = input<ChartPoint[]>([]);
  color = input<string>(G.blue);
  height = input(180);
  prefix = input('');
  suffix = input('');
  showLabels = input(false);
  opts = computed(() => areaOption(this.data(), this.color(), { prefix: this.prefix(), suffix: this.suffix(), showLabels: this.showLabels() }));
}

@Component({
  selector: 'sn-bar-chart',
  changeDetection: OnPush,
  imports: [SnChart],
  template: `<sn-chart [options]="opts()" [height]="height()" />`,
  styles: `:host{display:block}`,
})
export class SnBarChart {
  data = input<ChartPoint[]>([]);
  color = input<string>(G.blue);
  height = input(180);
  prefix = input('');
  suffix = input('');
  showValues = input(true);
  horizontal = input(false);
  opts = computed(() => barOption(this.data(), this.color(), { prefix: this.prefix(), suffix: this.suffix(), showValues: this.showValues(), horizontal: this.horizontal() }));
}

@Component({
  selector: 'sn-donut',
  changeDetection: OnPush,
  imports: [SnChart],
  template: `<sn-chart [options]="opts()" [height]="size()" />`,
  host: { '[style.width.px]': 'size()' },
  styles: `:host{display:inline-block}`,
})
export class SnDonut {
  segments = input<DonutSegment[]>([]);
  size = input(140);
  thickness = input(11);
  centerValue = input<string | number>('');
  centerLabel = input('');
  opts = computed(() => {
    const base = donutOption(this.segments(), { centerValue: this.centerValue(), centerLabel: this.centerLabel(), thickness: this.thickness() * 2 });
    const fs = Math.max(13, Math.round(this.size() * 0.15));
    return (t: ChartTokens) => {
      const o: any = base(t);
      if (o.title) { o.title.textStyle.fontSize = fs; o.title.subtextStyle.fontSize = Math.max(9.5, Math.min(11, this.size() * 0.08)); }
      return o;
    };
  });
}

@Component({
  selector: 'sn-radar',
  changeDetection: OnPush,
  imports: [SnChart],
  template: `<sn-chart [options]="opts()" [height]="size()" />`,
  host: { '[style.width.px]': 'size() + 80', '[style.margin-inline.px]': '-40' },
  styles: `:host{display:inline-block}`,
})
export class SnRadar {
  values = input<number[]>([]);
  labels = input<string[]>([]);
  color = input<string>(G.blue);
  size = input(240);
  opts = computed(() => radarOption(this.labels(), [{ name: 'Score', values: this.values(), color: this.color() }]));
}

// ── Risk gauge (ring) ────────────────────────────────────────────────────────
@Component({
  selector: 'sn-risk-gauge',
  changeDetection: OnPush,
  imports: [SnCount],
  template: `
    <svg viewBox="0 0 100 100" [style.width.px]="size()" [style.height.px]="size()">
      <circle cx="50" cy="50" r="42" fill="none" stroke="var(--sn-surface-3)" stroke-width="8" stroke-dasharray="198 66" stroke-dashoffset="-33" stroke-linecap="round" transform="rotate(90 50 50)" />
      <circle cx="50" cy="50" r="42" fill="none" [attr.stroke]="c()" stroke-width="8" stroke-linecap="round" transform="rotate(90 50 50)"
        [attr.stroke-dasharray]="(198 * score() / 100) + ' 400'" stroke-dashoffset="-33" class="arc" />
    </svg>
    <div class="val" [style.color]="c()" [style.font-size.px]="size() * 0.3"><sn-count [value]="score()" [duration]="900" /></div>
    @if (label()) { <div class="lbl">{{ label() }}</div> }
  `,
  styles: `
    :host { position:relative; display:inline-grid; place-items:center; }
    svg { display:block; }
    .arc { transition: stroke-dasharray 1s var(--sn-ease-emph); }
    .val { position:absolute; inset:0; display:grid; place-items:center; font-family: var(--sn-font-display); font-weight:600; letter-spacing:-.02em; }
    .lbl { position:absolute; bottom:4%; font-size:9.5px; letter-spacing:.06em; text-transform:uppercase; color: var(--sn-text-2); }
  `,
})
export class SnRiskGauge {
  score = input(0);
  size = input(64);
  label = input('');
  c = computed(() => scoreColor(this.score()));
}

// ── Chips ────────────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-severity',
  changeDetection: OnPush,
  template: `<span class="sn-chip" [class.sn-chip--sm]="small()" [class.sn-chip--solid]="solid()" [style.--c]="c()"><span class="d"></span>{{ level() }}</span>`,
  styles: `:host{display:inline-flex} .d{width:6px;height:6px;border-radius:50%;background:currentColor} .sn-chip--solid .d{background:#fff}`,
})
export class SnSeverity {
  level = input<string>('Medium');
  small = input(false);
  solid = input(false);
  c = computed(() => severityColor(this.level()));
}

@Component({
  selector: 'sn-module-chip',
  changeDetection: OnPush,
  imports: [MatIconModule],
  template: `<span class="sn-chip" [class.sn-chip--sm]="small()" [style.--c]="m().color"><mat-icon>{{ m().icon }}</mat-icon>{{ label() || m().short }}</span>`,
  styles: `:host{display:inline-flex}`,
})
export class SnModuleChip {
  module = input<string>('p2p');
  label = input<string>('');
  small = input(false);
  m = computed(() => moduleOf(this.module()));
}

// ── Stat tile ────────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-stat',
  changeDetection: OnPush,
  imports: [MatIconModule, SnCount, SnSparkline],
  template: `
    <div class="top">
      @if (icon()) { <span class="st-ic" [style.--c]="c()"><mat-icon class="fill">{{ icon() }}</mat-icon></span> }
      <span class="label">{{ label() }}</span>
    </div>
    <div class="value sn-num" [style.color]="colorValue() ? c() : null">
      @if (isNum()) {
        <sn-count [value]="num()" [decimals]="decimals()" [prefix]="prefix()" [suffix]="suffix()" />
      } @else { {{ prefix() }}{{ value() }}{{ suffix() }} }
    </div>
    <div class="bottom">
      @if (sub()) { <span class="sub" [style.color]="subColor() || null">{{ sub() }}</span> }
      @if (spark().length) { <sn-sparkline [data]="spark()" [color]="c()" [width]="72" [height]="22" /> }
    </div>
  `,
  host: { class: 'sn-card sn-card--hover' , '[style.--accent]': 'c()' },
  styles: `
    :host { display:flex; flex-direction:column; gap:6px; padding:14px 16px; }
    .top { display:flex; align-items:center; gap:8px; }
    .label { font: 500 12px/1.25 var(--sn-font); color: var(--sn-text-2); }
    .value { font-size: 26px; line-height: 1.1; color: var(--sn-text); margin-top: 2px; letter-spacing: -.02em; }
    .st-ic { flex: none; display: grid; place-items: center; color: var(--sn-text-3);
      mat-icon { font-size: 16px; width: 16px; height: 16px; } }
    .bottom { display:flex; align-items:flex-end; justify-content:space-between; gap:8px; min-height: 16px; }
    .sub { font-size: 11.5px; color: var(--sn-text-2); }
  `,
})
export class SnStat {
  label = input('');
  value = input<string | number>('');
  prefix = input('');
  suffix = input('');
  decimals = input(0);
  icon = input('');
  color = input<string>(G.blue);
  colorValue = input(false);
  sub = input('');
  subColor = input('');
  spark = input<number[]>([]);
  c = computed(() => remap(this.color()));
  isNum = computed(() => typeof this.value() === 'number');
  num = computed(() => Number(this.value()) || 0);
}

// ── Page header ──────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-page-header',
  changeDetection: OnPush,
  imports: [MatIconModule],
  template: `
    @if (icon()) { <span class="ph-ic" [style.--c]="c()"><mat-icon class="fill">{{ icon() }}</mat-icon></span> }
    <div class="text">
      <div class="title-row">
        <h1>{{ title() }}</h1>
        @if (badge()) { <span class="sn-chip" [style.--c]="badgeColor() || c()">{{ badge() }}</span> }
      </div>
      @if (subtitle()) { <p>{{ subtitle() }}</p> }
    </div>
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host { display:flex; align-items:center; gap:12px; margin-bottom: 16px; animation: sn-fade-up .45s var(--sn-ease-emph) both; flex-wrap: wrap; }
    .text { flex:1; min-width: 220px; }
    .title-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
    h1 { font: 700 24px/1.2 var(--sn-font-display); color: var(--sn-text); letter-spacing: -.028em; }
    .ph-ic { width: 36px; height: 36px; flex: none; border-radius: 9px; display: grid; place-items: center; color: var(--sn-text-2);
      border: 1px solid var(--sn-border); background: var(--sn-surface);
      mat-icon { font-size: 19px; width: 19px; height: 19px; } }
    p { margin-top: 2px; color: var(--sn-text-2); font-size: 13px; line-height: 1.45; max-width: 860px; }
    .actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  `,
})
export class SnPageHeader {
  icon = input('');
  title = input('');
  subtitle = input('');
  color = input<string>(G.blue);
  badge = input('');
  badgeColor = input('');
  c = computed(() => remap(this.color()));
}

// ── Section title ────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-section-title',
  changeDetection: OnPush,
  imports: [MatIconModule],
  template: `
    @if (icon()) { <mat-icon class="sm" [style.color]="c()">{{ icon() }}</mat-icon> }
    <span class="t">{{ title() }}</span>
    @if (count() !== null) { <span class="sn-chip sn-chip--sm" [style.--c]="c()">{{ count() }}</span> }
    <span class="sn-spacer"></span>
    <ng-content />
  `,
  styles: `
    :host { display:flex; align-items:center; gap:8px; margin-bottom: 10px; min-height: 24px; }
    .t { font: 600 13.5px/1.3 var(--sn-font-display); color: var(--sn-text); letter-spacing: -.01em; }
  `,
})
export class SnSectionTitle {
  icon = input('');
  title = input('');
  color = input<string>(G.blue);
  count = input<string | number | null>(null);
  c = computed(() => remap(this.color()));
}

// ── Empty state ──────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-empty',
  changeDetection: OnPush,
  imports: [MatIconModule],
  template: `
    <span class="sn-avatar-icon round" [style.--c]="c()"><mat-icon>{{ icon() }}</mat-icon></span>
    <div class="t">{{ title() }}</div>
    @if (text()) { <div class="x">{{ text() }}</div> }
    <ng-content />
  `,
  styles: `
    :host { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; padding:32px 20px; text-align:center; height:100%; animation: sn-fade-in .5s both; }
    .t { font: 500 14px var(--sn-font-display); color: var(--sn-text); }
    .x { font-size: 12.5px; color: var(--sn-text-2); max-width: 360px; }
  `,
})
export class SnEmpty {
  icon = input('search');
  title = input('');
  text = input('');
  color = input<string>(G.blue);
  c = computed(() => remap(this.color()));
}

export const SN_UI = [
  MatIconModule, MatTooltipModule,
  SnLogo, SnCount, SnSparkline, SnChart, SnAreaChart, SnBarChart, SnDonut, SnRadar, SnRiskGauge,
  SnSeverity, SnModuleChip, SnStat, SnPageHeader, SnSectionTitle, SnEmpty,
] as const;
