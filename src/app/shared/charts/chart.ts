/**
 * <sn-chart> — themed Apache ECharts wrapper + option builders.
 *
 *   <sn-chart [options]="opts" [height]="220" (chartClick)="…" />
 *
 * `options` is either an ECharts option object or a function `(t: ChartTokens) => option`
 * (use the function form when you need resolved theme colours). The wrapper adds the
 * Sentinel look (system SF font, Apple palette, soft dashed grid, card-style tooltip) and
 * re-themes automatically when light/dark changes. ECharts itself is lazy-loaded.
 */
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, output, signal, viewChild,
} from '@angular/core';
import { UiState } from '../../core/ui-state.service';
import { remap } from '../../core/palette';

/** Apple system categorical palette, in the order charts should use it. */
export const CHART_COLORS = ['#007aff', '#34c759', '#ff9500', '#ff3b30', '#af52de', '#30b0c7', '#5856d6', '#ff2d55', '#a2845e', '#8e8e93'];

export interface ChartTokens {
  dark: boolean;
  text: string;
  text2: string;
  text3: string;
  border: string;
  surface: string;
  surface2: string;
  surface3: string;
  primary: string;
  font: string;
  mono: string;
  /** Resolve any colour (hex, legacy palette key, or `var(--…)`) to a concrete colour string. */
  color: (c: string | undefined | null, fallback?: string) => string;
  /** `alpha('#007aff', .2)` → rgba string. Works on resolved colours. */
  alpha: (c: string, a: number) => string;
}

let probe: HTMLElement | null = null;
function resolveCss(value: string): string {
  if (!probe) {
    probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
  }
  probe.style.color = '';
  probe.style.color = value;
  return getComputedStyle(probe).color || value;
}

function toAlpha(c: string, a: number): string {
  const rgb = resolveCss(c).match(/[\d.]+/g);
  if (!rgb || rgb.length < 3) return c;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

export function readChartTokens(): ChartTokens {
  const v = (name: string) => resolveCss(`var(${name})`);
  return {
    dark: document.documentElement.classList.contains('dark'),
    text: v('--sn-text'),
    text2: v('--sn-text-2'),
    text3: v('--sn-text-3'),
    border: v('--sn-border'),
    surface: v('--sn-surface'),
    surface2: v('--sn-surface-2'),
    surface3: v('--sn-surface-3'),
    primary: v('--sn-primary'),
    font: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', Roboto, sans-serif",
    mono: "'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, monospace",
    color: (c, fallback = CHART_COLORS[0]) => {
      if (!c) return fallback;
      const r = remap(c);
      return r.startsWith('var(') || !r.startsWith('#') ? resolveCss(r) : r;
    },
    alpha: toAlpha,
  };
}

// ── Base theme merge ─────────────────────────────────────────────────────────
const arr = (x: any) => (x == null ? [] : Array.isArray(x) ? x : [x]);

function styleAxis(ax: any, t: ChartTokens, kind: 'x' | 'y') {
  if (!ax) return ax;
  return arr(ax).map((a: any) => {
    const isValue = (a.type ?? (kind === 'y' ? 'value' : 'category')) === 'value';
    return {
      ...a,
      axisLine: { show: !isValue, lineStyle: { color: t.border }, ...a.axisLine },
      axisTick: { show: false, ...a.axisTick },
      axisLabel: { color: t.text3, fontSize: 11, fontFamily: t.font, margin: 10, ...a.axisLabel },
      splitLine: { show: isValue, lineStyle: { color: t.border, type: [3, 4] }, ...a.splitLine },
      nameTextStyle: { color: t.text3, fontSize: 11, ...a.nameTextStyle },
    };
  });
}

export function withBase(opt: any, t: ChartTokens): any {
  const o = { ...opt };
  o.color = o.color ?? CHART_COLORS;
  o.backgroundColor = o.backgroundColor ?? 'transparent';
  o.textStyle = { fontFamily: t.font, color: t.text2, ...o.textStyle };
  o.animationDuration = o.animationDuration ?? 900;
  o.animationEasing = o.animationEasing ?? 'cubicOut';
  o.animationDurationUpdate = o.animationDurationUpdate ?? 600;
  if (o.tooltip !== false) {
    o.tooltip = {
      confine: true,
      backgroundColor: t.surface,
      borderColor: t.border,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: t.text, fontSize: 12, fontFamily: t.font },
      extraCssText: `border-radius:10px;backdrop-filter:blur(12px);box-shadow:0 4px 16px ${t.dark ? 'rgba(0,0,0,.5)' : 'rgba(60,64,67,.16)'};`,
      ...(o.tooltip ?? {}),
    };
  } else delete o.tooltip;
  if (o.legend) {
    o.legend = arr(o.legend).map((l: any) => ({
      icon: 'circle', itemWidth: 8, itemHeight: 8, itemGap: 14,
      textStyle: { color: t.text2, fontSize: 11.5, fontFamily: t.font },
      ...l,
    }));
  }
  if (o.xAxis) o.xAxis = styleAxis(o.xAxis, t, 'x');
  if (o.yAxis) o.yAxis = styleAxis(o.yAxis, t, 'y');
  if (o.xAxis || o.yAxis) o.grid = { left: 4, right: 12, top: 16, bottom: 4, ...(o.grid ?? {}) };
  return o;
}

// ── Component ────────────────────────────────────────────────────────────────
@Component({
  selector: 'sn-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #el class="el"></div>`,
  styles: `
    :host { display: block; position: relative; width: 100%; min-width: 0; }
    .el { position: absolute; inset: 0; }
  `,
  host: { '[style.height]': 'h()' },
})
export class SnChart {
  /** ECharts option, or `(tokens) => option`. */
  options = input<any>(null);
  height = input<number | string>(220);
  chartClick = output<any>();

  h = computed(() => (typeof this.height() === 'number' ? this.height() + 'px' : (this.height() as string)));
  private el = viewChild.required<ElementRef<HTMLDivElement>>('el');
  private ui = inject(UiState);
  private chart: any = null;
  private ready = signal(false);
  private lastTheme = '';
  private raf = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    let destroyed = false;
    let ro: ResizeObserver | null = null;
    let offPrint = () => {};

    afterNextRender(async () => {
      const { echarts } = await import('./echarts.setup');
      if (destroyed) return;
      const host = this.el().nativeElement;
      this.chart = echarts.init(host, null, { renderer: 'svg' });
      this.chart.on('click', (p: any) => this.chartClick.emit(p));
      ro = new ResizeObserver(() => this.chart?.resize({ animation: { duration: 200 } }));
      ro.observe(host);
      // Re-fit to the paper width when printing (and back afterwards).
      const fit = () => this.chart?.resize();
      window.addEventListener('beforeprint', fit);
      window.addEventListener('afterprint', fit);
      offPrint = () => { window.removeEventListener('beforeprint', fit); window.removeEventListener('afterprint', fit); };
      this.ready.set(true);
    });

    effect(() => {
      const opt = this.options();
      const theme = this.ui.theme();
      if (!this.ready() || !opt) return;
      cancelAnimationFrame(this.raf);
      // Wait one frame so the html.dark class (toggled by UiState) is applied before we read tokens.
      this.raf = requestAnimationFrame(() => {
        if (!this.chart) return;
        const t = readChartTokens();
        const resolved = typeof opt === 'function' ? opt(t) : opt;
        const fresh = theme !== this.lastTheme;
        this.lastTheme = theme;
        this.chart.setOption(withBase(resolved, t), { notMerge: fresh, lazyUpdate: true });
      });
    });

    destroyRef.onDestroy(() => {
      destroyed = true;
      cancelAnimationFrame(this.raf);
      ro?.disconnect();
      offPrint();
      this.chart?.dispose();
      this.chart = null;
    });
  }
}

// ── Option builders ──────────────────────────────────────────────────────────
export interface ChartPoint { label: string; value: number; color?: string }
export interface DonutSegment { label: string; value: number; color: string }
export interface LineSeries { name: string; data: (number | null)[]; color?: string; area?: boolean; dashed?: boolean; smooth?: boolean }

const fmt = (prefix = '', suffix = '') => (v: any) => `${prefix}${typeof v === 'number' ? v.toLocaleString('en-IN') : v}${suffix}`;

/** Single-series smooth area chart. */
export function areaOption(data: ChartPoint[], color: string, o: { prefix?: string; suffix?: string; smooth?: boolean; showLabels?: boolean } = {}) {
  return (t: ChartTokens) => {
    const c = t.color(color);
    return {
      tooltip: { trigger: 'axis', valueFormatter: fmt(o.prefix, o.suffix), axisPointer: { type: 'line', lineStyle: { color: t.alpha(c, 0.4), type: 'dashed' } } },
      xAxis: { type: 'category', data: data.map((d) => d.label), boundaryGap: false },
      yAxis: { type: 'value', axisLabel: { formatter: fmt(o.prefix, o.suffix) }, splitNumber: 3 },
      series: [{
        type: 'line', data: data.map((d) => d.value), smooth: o.smooth ?? 0.35, symbol: 'circle', symbolSize: 7, showSymbol: true,
        lineStyle: { width: 2.5, color: c }, itemStyle: { color: t.surface, borderColor: c, borderWidth: 2 },
        emphasis: { scale: 1.6 },
        label: o.showLabels ? { show: true, position: 'top', color: t.text2, fontSize: 11, formatter: (p: any) => fmt(o.prefix, o.suffix)(p.value) } : undefined,
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: t.alpha(c, 0.32) }, { offset: 1, color: t.alpha(c, 0) }] } },
      }],
    };
  };
}

/** Multi-series line/area chart over shared categories. */
export function linesOption(categories: string[], series: LineSeries[], o: { prefix?: string; suffix?: string; legend?: boolean; yMin?: number; yMax?: number; markLine?: { value: number; label: string; color?: string } } = {}) {
  return (t: ChartTokens) => ({
    tooltip: { trigger: 'axis', valueFormatter: fmt(o.prefix, o.suffix) },
    legend: o.legend === false ? undefined : { top: 0, right: 0 },
    grid: { top: o.legend === false ? 16 : 36 },
    xAxis: { type: 'category', data: categories, boundaryGap: false },
    yAxis: { type: 'value', min: o.yMin, max: o.yMax, splitNumber: 4 },
    series: series.map((s, i) => {
      const c = t.color(s.color, CHART_COLORS[i % CHART_COLORS.length]);
      return {
        name: s.name, type: 'line', data: s.data, smooth: s.smooth ?? 0.3, symbol: 'circle', symbolSize: 6, showSymbol: false, connectNulls: false,
        lineStyle: { width: 2.25, color: c, type: s.dashed ? [5, 4] : 'solid' }, itemStyle: { color: c },
        areaStyle: s.area ? { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: t.alpha(c, 0.25) }, { offset: 1, color: t.alpha(c, 0) }] } } : undefined,
        markLine: i === 0 && o.markLine ? {
          symbol: 'none', silent: true,
          lineStyle: { color: t.color(o.markLine.color, '#ff3b30'), type: [4, 4], width: 1.5 },
          label: { formatter: o.markLine.label, color: t.color(o.markLine.color, '#ff3b30'), fontSize: 11, position: 'insideEndTop' },
          data: [{ yAxis: o.markLine.value }],
        } : undefined,
      };
    }),
  });
}

/** Rounded column / bar chart. Each point may carry its own colour. */
export function barOption(data: ChartPoint[], color: string, o: { prefix?: string; suffix?: string; horizontal?: boolean; showValues?: boolean; barWidth?: number | string; gradient?: boolean } = {}) {
  return (t: ChartTokens) => {
    const base = t.color(color);
    const cat = { type: 'category', data: data.map((d) => d.label), axisLabel: { interval: 0, hideOverlap: true } };
    const val = { type: 'value', splitNumber: 3, axisLabel: { formatter: fmt(o.prefix, o.suffix) } };
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.alpha(base, 0.06) } }, valueFormatter: fmt(o.prefix, o.suffix) },
      xAxis: o.horizontal ? val : cat,
      yAxis: o.horizontal ? { ...cat, inverse: true } : val,
      series: [{
        type: 'bar', barMaxWidth: o.barWidth ?? 36,
        data: data.map((d) => {
          const c = t.color(d.color, base);
          return {
            value: d.value,
            itemStyle: {
              borderRadius: o.horizontal ? [0, 6, 6, 0] : [6, 6, 2, 2],
              color: o.gradient === false ? c : { type: 'linear', x: 0, y: 0, x2: o.horizontal ? 1 : 0, y2: o.horizontal ? 0 : 1, colorStops: o.horizontal ? [{ offset: 0, color: t.alpha(c, 0.7) }, { offset: 1, color: c }] : [{ offset: 0, color: c }, { offset: 1, color: t.alpha(c, 0.65) }] },
            },
          };
        }),
        label: o.showValues === false ? undefined : { show: true, position: o.horizontal ? 'right' : 'top', color: t.text2, fontSize: 11, fontWeight: 500, formatter: (p: any) => fmt(o.prefix, o.suffix)(p.value) },
        emphasis: { focus: 'self' },
        animationDelay: (i: number) => i * 50,
      }],
    };
  };
}

/** Grouped / stacked bars for several series over shared categories. */
export function groupedBarOption(categories: string[], series: { name: string; data: number[]; color?: string }[], o: { stacked?: boolean; horizontal?: boolean; prefix?: string; suffix?: string } = {}) {
  return (t: ChartTokens) => {
    const cat = { type: 'category', data: categories };
    const val = { type: 'value', splitNumber: 3 };
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: fmt(o.prefix, o.suffix) },
      legend: { top: 0, right: 0 },
      grid: { top: 36 },
      xAxis: o.horizontal ? val : cat,
      yAxis: o.horizontal ? { ...cat, inverse: true } : val,
      series: series.map((s, i) => ({
        name: s.name, type: 'bar', data: s.data, stack: o.stacked ? 'all' : undefined, barMaxWidth: 28,
        itemStyle: { color: t.color(s.color, CHART_COLORS[i % CHART_COLORS.length]), borderRadius: o.stacked ? 0 : o.horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0] },
      })),
    };
  };
}

/** Donut with an optional centre value + label. */
export function donutOption(segments: DonutSegment[], o: { centerValue?: string | number; centerLabel?: string; thickness?: number; legend?: boolean; valueSuffix?: string } = {}) {
  return (t: ChartTokens) => {
    const inner = 100 - (o.thickness ?? 22);
    return {
      tooltip: { trigger: 'item', formatter: (p: any) => `<b>${p.name}</b><br/>${p.value.toLocaleString('en-IN')}${o.valueSuffix ?? ''} · ${p.percent}%` },
      legend: o.legend ? { orient: 'vertical', right: 0, top: 'middle' } : undefined,
      title: o.centerValue !== undefined && o.centerValue !== '' ? {
        text: String(o.centerValue), subtext: o.centerLabel ?? '', left: o.legend ? '34%' : 'center', top: 'center', textAlign: o.legend ? 'center' : undefined, itemGap: 2,
        textStyle: { fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif", fontSize: 20, fontWeight: 500, color: t.text },
        subtextStyle: { fontSize: 11, color: t.text2 },
      } : undefined,
      series: [{
        type: 'pie', radius: [`${inner * 0.9}%`, '90%'], center: [o.legend ? '35%' : '50%', '50%'], avoidLabelOverlap: true, padAngle: 2,
        itemStyle: { borderRadius: 4, borderColor: t.surface, borderWidth: 1 },
        label: { show: false }, labelLine: { show: false },
        emphasis: { scale: true, scaleSize: 5 },
        data: segments.map((s) => ({ name: s.label, value: s.value, itemStyle: { color: t.color(s.color) } })),
      }],
    };
  };
}

/** Radar (0–max scale). Pass several value sets to compare. */
export function radarOption(labels: string[], sets: { name: string; values: number[]; color?: string }[], o: { max?: number; showLabels?: boolean; radius?: string } = {}) {
  return (t: ChartTokens) => ({
    tooltip: { trigger: 'item' },
    legend: sets.length > 1 ? { bottom: 0 } : undefined,
    radar: {
      indicator: labels.map((name) => ({ name, max: o.max ?? 100 })),
      radius: o.radius ?? '58%', center: ['50%', sets.length > 1 ? '46%' : '52%'], splitNumber: 4, shape: 'polygon',
      axisName: { color: t.text2, fontSize: 10.5, fontFamily: t.font },
      axisNameGap: 6,
      splitLine: { lineStyle: { color: t.border } },
      splitArea: { areaStyle: { color: [t.alpha(t.primary, 0.015), t.alpha(t.primary, 0.045)] } },
      axisLine: { lineStyle: { color: t.border } },
    },
    series: [{
      type: 'radar', symbol: 'circle', symbolSize: 5,
      data: sets.map((s, i) => {
        const c = t.color(s.color, CHART_COLORS[i % CHART_COLORS.length]);
        return { name: s.name, value: s.values, lineStyle: { color: c, width: 2 }, itemStyle: { color: c }, areaStyle: { color: t.alpha(c, 0.18) } };
      }),
    }],
  });
}

/** Semi-circle score gauge (0–100). */
export function gaugeOption(value: number, color: string, o: { label?: string; max?: number; suffix?: string; width?: number; fontSize?: number } = {}) {
  return (t: ChartTokens) => {
    const c = t.color(color);
    return {
      tooltip: false,
      series: [{
        type: 'gauge', startAngle: 210, endAngle: -30, min: 0, max: o.max ?? 100, radius: '96%', center: ['50%', '58%'],
        progress: { show: true, roundCap: true, width: o.width ?? 10, itemStyle: { color: c } },
        axisLine: { roundCap: true, lineStyle: { width: o.width ?? 10, color: [[1, t.surface3]] } },
        axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, pointer: { show: false }, anchor: { show: false },
        title: { show: !!o.label, offsetCenter: [0, '42%'], color: t.text2, fontSize: 11 },
        detail: { valueAnimation: true, offsetCenter: [0, '2%'], fontSize: o.fontSize ?? 24, fontWeight: 600, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif", color: c, formatter: `{value}${o.suffix ?? ''}` },
        data: [{ value, name: o.label ?? '' }],
      }],
    };
  };
}

/** Heatmap over x/y categories. `data` is [xIndex, yIndex, value][] . */
export function heatmapOption(x: string[], y: string[], data: [number, number, number][], o: { min?: number; max?: number; colors?: string[]; hideScale?: boolean } = {}) {
  return (t: ChartTokens) => ({
    tooltip: { position: 'top' },
    grid: { top: 8, right: 8, bottom: o.hideScale ? 4 : 40, left: 4 },
    xAxis: { type: 'category', data: x, splitArea: { show: false }, axisLine: { show: false } },
    yAxis: { type: 'category', data: y, splitArea: { show: false }, axisLine: { show: false } },
    visualMap: {
      show: !o.hideScale, min: o.min ?? 0, max: o.max ?? 100, calculable: false, orient: 'horizontal', left: 'center', bottom: 0, itemHeight: 120, itemWidth: 10,
      textStyle: { color: t.text3, fontSize: 10.5 },
      inRange: { color: o.colors ?? [t.alpha('#34c759', t.dark ? 0.28 : 0.18), t.alpha('#ff9500', t.dark ? 0.4 : 0.3), t.alpha('#ff3b30', t.dark ? 0.55 : 0.45), '#ff3b30'] },
    },
    series: [{
      type: 'heatmap', data, label: { show: true, fontSize: 10.5, color: t.text },
      itemStyle: { borderColor: t.surface, borderWidth: 3, borderRadius: 6 },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,.2)' } },
    }],
  });
}

// ── Network graph ────────────────────────────────────────────────────────────
export interface NetNode {
  id: string;
  label?: string;
  /** Category index into `categories`. */
  category?: number;
  /** Visual weight (node size ~ 18–44). */
  size?: number;
  /** Optional fixed colour; otherwise category colour. */
  color?: string;
  /** Short secondary line shown in the tooltip. */
  sub?: string;
  /** Emphasise (ring + bold label). */
  focus?: boolean;
  x?: number;
  y?: number;
}
export interface NetEdge {
  source: string;
  target: string;
  /** Line weight 1–6. */
  weight?: number;
  dashed?: boolean;
  color?: string;
  label?: string;
}

/** Order the ring so linked nodes sit next to each other (fewer crossing chords). */
function ringOrder(ids: string[], edges: NetEdge[]): string[] {
  const adj = new Map<string, Set<string>>();
  for (const id of ids) adj.set(id, new Set());
  for (const e of edges) { adj.get(e.source)?.add(e.target); adj.get(e.target)?.add(e.source); }
  const left = new Set(ids);
  const out: string[] = [];
  while (left.size) {
    let cur = [...left].sort((x, y) => (adj.get(y)!.size - adj.get(x)!.size))[0];
    while (cur) {
      out.push(cur); left.delete(cur);
      cur = [...adj.get(cur)!].find((n) => left.has(n)) as string;
    }
  }
  return out;
}

/**
 * Clean interactive network.
 * Default layout ('radial'): the focus node sits in the centre, nodes linked to it on an inner ring,
 * everything else on an outer ring — balanced, uses the whole canvas, labels never struck through.
 * Use 'force' for large organic graphs, 'none' when x/y are given.
 */
export function networkOption(
  nodes: NetNode[],
  edges: NetEdge[],
  categories: { name: string; color: string }[],
  o: { layout?: 'radial' | 'force' | 'circular' | 'none'; repulsion?: number; edgeLength?: number | [number, number]; legend?: boolean; labels?: boolean; edgeLabels?: boolean } = {},
) {
  // ── positions for the radial layout ──
  const focus = nodes.find((n) => n.focus) ?? [...nodes].sort((a, b) => (b.size ?? 0) - (a.size ?? 0))[0];
  const layout = o.layout ?? (nodes.length <= 16 ? 'radial' : 'force');
  const pos = new Map<string, [number, number]>();
  if (layout === 'radial' && focus) {
    const linked = new Set(edges.flatMap((e) => (e.source === focus.id ? [e.target] : e.target === focus.id ? [e.source] : [])));
    const others = nodes.filter((n) => n.id !== focus.id).map((n) => n.id);
    const inner = ringOrder(others.filter((id) => linked.has(id)), edges);
    const outer = ringOrder(others.filter((id) => !linked.has(id)), edges);
    const angle = new Map<string, number>();
    const setPos = (id: string, ang: number, r: number) => { angle.set(id, ang); pos.set(id, [Math.cos(ang) * r * 1.35, Math.sin(ang) * r]); };
    pos.set(focus.id, [0, 0]);
    const ringIds = inner.length ? inner : outer;
    const r1 = inner.length && outer.length ? 125 : 175;
    ringIds.forEach((id, i) => setPos(id, -Math.PI / 2 + (i / ringIds.length) * Math.PI * 2, r1));
    if (inner.length && outer.length) {
      // Outer nodes sit next to whatever they connect to, so links stay short and don't cross the middle.
      const nb = (id: string) => edges.flatMap((e) => (e.source === id ? [e.target] : e.target === id ? [e.source] : [])).filter((x) => x !== focus.id);
      const target = new Map<string, number>();
      const mean = (angs: number[]) => Math.atan2(angs.reduce((a, x) => a + Math.sin(x), 0), angs.reduce((a, x) => a + Math.cos(x), 0));
      for (let pass = 0; pass < 3; pass++) {
        for (const id of outer) {
          if (target.has(id)) continue;
          const angs = nb(id).map((n) => angle.get(n) ?? target.get(n)).filter((x): x is number => x !== undefined);
          if (angs.length) target.set(id, mean(angs) + (pass ? 0.35 : 0));
        }
      }
      // Unconnected outer nodes go into the biggest gaps.
      outer.filter((id) => !target.has(id)).forEach((id, i, arr) => target.set(id, -Math.PI / 2 + ((i + 0.5) / arr.length) * Math.PI * 2));
      // Spread so no two outer nodes are closer than `gap` radians.
      const gap = (Math.PI * 2) / Math.max(outer.length + 2, 9);
      const sorted = outer.map((id) => ({ id, a: target.get(id)! })).sort((x, y) => x.a - y.a);
      for (let k = 0; k < 40; k++) {
        let moved = false;
        for (let i = 0; i < sorted.length; i++) {
          const a = sorted[i], b = sorted[(i + 1) % sorted.length];
          let d = b.a - a.a; if (i === sorted.length - 1) d += Math.PI * 2;
          if (sorted.length > 1 && d < gap) { const push = (gap - d) / 2; a.a -= push; b.a += push; moved = true; }
        }
        if (!moved) break;
      }
      sorted.forEach((n) => setPos(n.id, n.a, 235));
    }
  }

  return (t: ChartTokens) => ({
    tooltip: {
      trigger: 'item',
      formatter: (p: any) => p.dataType === 'edge'
        ? `${p.data.source} → ${p.data.target}${p.data.text ? '<br/><span style="color:' + t.text2 + '">' + p.data.text + '</span>' : ''}`
        : `<b>${p.data.text ?? p.data.id}</b>${p.data.sub ? '<br/><span style="color:' + t.text2 + '">' + p.data.sub + '</span>' : ''}`,
    },
    legend: o.legend === false ? undefined : { bottom: 0, left: 0, data: categories.map((c) => c.name) },
    series: [{
      type: 'graph',
      layout: layout === 'radial' ? 'none' : layout,
      roam: true,
      draggable: true,
      top: 36, bottom: o.legend === false ? 36 : 64, left: 70, right: 70,
      force: { repulsion: o.repulsion ?? 420, edgeLength: o.edgeLength ?? [110, 200], gravity: 0.06, friction: 0.2 },
      circular: { rotateLabel: false },
      categories: categories.map((c) => ({ name: c.name, itemStyle: { color: t.color(c.color) } })),
      emphasis: { focus: 'adjacency', scale: 1.08, lineStyle: { width: 3, opacity: 1 }, label: { fontWeight: 600 }, edgeLabel: { show: true } },
      blur: { itemStyle: { opacity: 0.2 }, lineStyle: { opacity: 0.06 }, label: { opacity: 0.3 }, edgeLabel: { opacity: 0 } },
      label: {
        show: o.labels !== false, position: 'bottom', distance: 7,
        color: t.text, fontSize: 11.5, fontWeight: 500, fontFamily: t.font,
        backgroundColor: t.alpha(t.surface, 0.94), borderColor: t.border, borderWidth: 1, borderRadius: 7, padding: [4, 8],
        formatter: (p: any) => p.data.text ?? p.data.id,
      },
      edgeSymbol: ['none', 'arrow'], edgeSymbolSize: [0, 7],
      edgeLabel: {
        show: o.edgeLabels === true, fontSize: 11, color: t.text, fontFamily: t.font, position: 'middle',
        backgroundColor: t.alpha(t.surface2, 0.96), borderRadius: 6, padding: [2, 6],
        formatter: (p: any) => p.data.text ?? '',
      },
      lineStyle: { color: t.alpha(t.text3, 0.55), curveness: 0.06, opacity: 0.9 },
      z: 2,
      data: nodes.map((n) => {
        const c = n.color ? t.color(n.color) : t.color(categories[n.category ?? 0]?.color);
        const p = pos.get(n.id);
        return {
          id: n.id, name: n.id, text: n.label, sub: n.sub, category: n.category ?? 0,
          x: p ? p[0] : n.x, y: p ? p[1] : n.y,
          fixed: !!p || o.layout === 'none' || undefined,
          symbolSize: n.focus ? Math.max(n.size ?? 40, 46) : Math.max(22, n.size ?? 24),
          itemStyle: {
            color: c,
            borderColor: t.surface, borderWidth: n.focus ? 4 : 3,
            shadowBlur: n.focus ? 22 : 10, shadowColor: t.alpha(c, n.focus ? 0.55 : 0.35),
          },
          label: n.focus ? { fontWeight: 700, fontSize: 12.5, color: t.dark ? '#1a1a24' : '#ffffff', backgroundColor: t.dark ? '#ffe600' : '#1a1a24', borderColor: 'transparent' } : undefined,
        };
      }),
      links: edges.map((e) => {
        const c = e.color ? t.color(e.color) : undefined;
        const fromFocus = focus && (e.source === focus.id || e.target === focus.id);
        return {
          source: e.source, target: e.target, text: e.label,
          lineStyle: {
            width: e.weight ?? 1.6, type: e.dashed ? [5, 4] : 'solid',
            curveness: fromFocus ? 0 : 0.18,
            ...(c ? { color: c, opacity: 0.75 } : {}),
          },
        };
      }),
    }],
  });
}
