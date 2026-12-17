/**
 * <sn-relation-map> — a structured "who is connected to whom" map (investigation style).
 *
 * Columns read left → right: the subject, then everyone directly linked, then those linked through
 * them. Each person / company is a labelled card and each line carries its relationship, so the
 * map reads like a story instead of a cloud of dots.
 */
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { remap } from '../core/palette';
import type { NetEdge, NetNode } from './charts/chart';

export interface MapCategory { name: string; color: string; icon?: string }

interface Placed { n: NetNode; x: number; y: number; level: number; color: string; icon: string; focus: boolean; delay: number }
interface Wire { key: string; d: string; a: string; b: string; color: string; width: number; dashed: boolean; label: string; lx: number; ly: number; delay: number }

const NODE_W = 188;
const NODE_H = 52;
const ROW = 74;
const HEAD = 30;
const HEADINGS = ['Subject', 'Directly linked', 'Linked through them', 'Further out'];

@Component({
  selector: 'sn-relation-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div class="scroll">
      @if (layout(); as L) {
        <div class="canvas" [style.width.px]="L.width" [style.height.px]="L.height" [class.dimming]="!!hover()">
          @for (h of L.headings; track h.x) {
            <div class="col-h" [style.left.px]="h.x" [style.width.px]="nodeW">{{ h.text }}</div>
          }

          <svg [attr.width]="L.width" [attr.height]="L.height">
            <defs>
              <marker id="rm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
                <path d="M0 1 9 5 0 9z" fill="context-stroke" />
              </marker>
            </defs>
            @for (w of L.wires; track w.key) {
              <g class="wire" [class.hot]="touches(w)" [style.--d]="w.delay + 'ms'">
                <path class="line" [attr.d]="w.d" [style.stroke]="w.color" [style.stroke-width.px]="w.width"
                      [attr.stroke-dasharray]="w.dashed ? '6 5' : null" marker-end="url(#rm-arrow)" />
                <path class="flow" [attr.d]="w.d" [style.stroke]="w.color" [style.stroke-width.px]="w.width + 1.5" />
              </g>
            }
          </svg>

          @for (w of L.wires; track w.key) {
            @if (w.label && (showLabels() || touches(w))) {
              <span class="tag" [class.hot]="touches(w)" [style.left.px]="w.lx" [style.top.px]="w.ly" [style.--c]="w.color" [style.--d]="w.delay + 'ms'" [title]="w.label">{{ w.label }}</span>
            }
          }

          @for (p of L.nodes; track p.n.id) {
            <button type="button" class="node" [class.focus]="p.focus" [class.near]="isNear(p.n.id)" [class.clickable]="clickable()"
                    [style.left.px]="p.x" [style.top.px]="p.y" [style.width.px]="nodeW" [style.--c]="p.color" [style.--d]="p.delay + 'ms'"
                    [title]="(p.n.label ?? p.n.id) + (p.n.sub ? ' · ' + p.n.sub : '')"
                    (mouseenter)="hover.set(p.n.id)" (mouseleave)="hover.set(null)" (focus)="hover.set(p.n.id)" (blur)="hover.set(null)"
                    (click)="nodeClick.emit(p.n.id)">
              <span class="ic"><mat-icon class="fill">{{ p.icon }}</mat-icon></span>
              <span class="tx">
                <span class="nm">{{ p.n.label ?? p.n.id }}</span>
                <span class="sb">{{ p.n.sub }}</span>
              </span>
            </button>
          }
        </div>
      }
    </div>
    <div class="legend">
      @for (c of usedCategories(); track c.name) { <span><i [style.background]="c.color"></i>{{ c.name }}</span> }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .scroll { overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; }
    .canvas { position: relative; margin: 0 auto;
      background-image: radial-gradient(color-mix(in srgb, var(--sn-text-3) 22%, transparent) 1px, transparent 1px); background-size: 22px 22px; border-radius: 12px; }
    .col-h { position: absolute; top: 4px; text-align: center; font: 600 11.5px var(--sn-font); color: var(--sn-text-3); }
    svg { position: absolute; inset: 0; overflow: visible; pointer-events: none; }
    .wire { opacity: 0; animation: rm-in .5s var(--sn-ease) forwards; animation-delay: var(--d); }
    .line { fill: none; opacity: .65; transition: opacity .25s; }
    .flow { fill: none; stroke-linecap: round; stroke-dasharray: 1 22; animation: rm-flow 1.4s linear infinite; opacity: .9; }
    .dimming .wire:not(.hot) .line { opacity: .1; }
    .dimming .wire:not(.hot) .flow { opacity: 0; }
    .dimming .wire.hot .line { opacity: 1; }

    .tag { position: absolute; transform: translate(-50%, -50%); max-width: 128px; padding: 2px 8px; border-radius: 999px;
      font-size: 10.5px; line-height: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--sn-text-2);
      background: var(--sn-surface-2); border: 1px solid color-mix(in srgb, var(--c) 40%, var(--sn-border)); pointer-events: none;
      opacity: 0; animation: rm-in .4s var(--sn-ease) forwards; animation-delay: calc(var(--d) + 150ms); z-index: 1; }
    .dimming .tag:not(.hot) { animation: none; opacity: .15; }
    .tag.hot { color: var(--sn-text); font-weight: 600; z-index: 3; }

    .node { position: absolute; height: ${NODE_H}px; display: flex; align-items: center; gap: 9px; padding: 0 10px; text-align: left; z-index: 2;
      background: var(--sn-surface); color: var(--sn-text); border-radius: 12px; cursor: default; font-family: inherit;
      border: 1px solid color-mix(in srgb, var(--c) 45%, var(--sn-border)); box-shadow: 0 2px 8px rgba(0, 0, 0, .14);
      opacity: 0; animation: rm-node .55s var(--sn-ease-emph) forwards; animation-delay: var(--d);
      transition: box-shadow .25s, border-color .25s, translate .35s var(--sn-spring), filter .25s; }
    .node.clickable { cursor: pointer; }
    .node:hover { translate: 0 -2px; border-color: var(--c); box-shadow: 0 8px 22px color-mix(in srgb, var(--c) 30%, transparent); }
    .dimming .node:not(.near) { filter: opacity(.3); }
    .node.focus { border: 2px solid var(--sn-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--sn-accent) 18%, transparent), 0 8px 24px rgba(0, 0, 0, .2); }
    .ic { flex: none; width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 18%, transparent); color: var(--c);
      mat-icon { font-size: 17px; width: 17px; height: 17px; } }
    .node.focus .ic { background: var(--sn-accent); color: #1a1a24; }
    .tx { min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
    .nm { font: 600 12.5px var(--sn-font-display); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb { font-size: 10.5px; color: var(--sn-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .legend { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 10px; font-size: 11.5px; color: var(--sn-text-2);
      span { display: inline-flex; align-items: center; gap: 6px; } i { width: 8px; height: 8px; border-radius: 3px; } }

    @keyframes rm-in { to { opacity: 1; } }
    @keyframes rm-node { from { opacity: 0; transform: translateX(-14px) scale(.96); } to { opacity: 1; transform: none; } }
    @keyframes rm-flow { to { stroke-dashoffset: -23; } }
    @media (prefers-reduced-motion: reduce) { .node, .wire, .tag { opacity: 1; animation: none; } .flow { display: none; } }
  `,
})
export class SnRelationMap {
  nodes = input<NetNode[]>([]);
  edges = input<NetEdge[]>([]);
  categories = input<MapCategory[]>([]);
  /** Show relationship tags all the time (otherwise only on hover). */
  showLabels = input(true);
  clickable = input(false);
  nodeClick = output<string>();

  readonly nodeW = NODE_W;
  hover = signal<string | null>(null);
  private width = signal(0);

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.width.set(host.clientWidth);
      const ro = new ResizeObserver(() => this.width.set(host.clientWidth));
      ro.observe(host);
      destroy.onDestroy(() => ro.disconnect());
    });
  }

  usedCategories = computed(() => {
    const used = new Set(this.nodes().map((n) => n.category ?? 0));
    return this.categories().map((c, i) => ({ ...c, color: remap(c.color), i })).filter((c) => used.has(c.i));
  });

  touches(w: Wire) { const h = this.hover(); return !!h && (w.a === h || w.b === h); }
  isNear(id: string) {
    const h = this.hover();
    return !!h && (h === id || this.edges().some((e) => (e.source === h && e.target === id) || (e.target === h && e.source === id)));
  }

  layout = computed(() => {
    const nodes = this.nodes();
    const width = this.width();
    if (!nodes.length || !width) return null;
    const ids = new Set(nodes.map((n) => n.id));
    const edges = this.edges().filter((e) => ids.has(e.source) && ids.has(e.target) && e.source !== e.target);

    const adj = new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set<string>()]));
    edges.forEach((e) => { adj.get(e.source)!.add(e.target); adj.get(e.target)!.add(e.source); });
    const focus = nodes.find((n) => n.focus) ?? [...nodes].sort((a, b) => adj.get(b.id)!.size - adj.get(a.id)!.size)[0];

    // ── columns = distance from the subject ──
    const level = new Map<string, number>([[focus.id, 0]]);
    let frontier = [focus.id];
    for (let d = 1; frontier.length; d++) {
      const next: string[] = [];
      frontier.forEach((id) => adj.get(id)!.forEach((o) => { if (!level.has(o)) { level.set(o, d); next.push(o); } }));
      frontier = next;
    }
    const reached = Math.max(0, ...level.values());
    const loose = nodes.filter((n) => !level.has(n.id));
    const cols: NetNode[][] = Array.from({ length: reached + 1 }, (_, d) => nodes.filter((n) => level.get(n.id) === d));
    if (loose.length) { loose.forEach((n) => level.set(n.id, cols.length)); cols.push(loose); }

    // order each column to keep lines from crossing: by category first, then by where the parents sit
    const row = new Map<string, number>([[focus.id, 0]]);
    cols.forEach((col, c) => {
      if (c > 0) {
        const bary = (n: NetNode) => {
          const ps = [...adj.get(n.id)!].filter((o) => level.get(o) === c - 1).map((o) => row.get(o) ?? 0);
          return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : 99;
        };
        col.sort((a, b) => bary(a) - bary(b) || (a.category ?? 0) - (b.category ?? 0));
      }
      col.forEach((n, i) => row.set(n.id, i - (col.length - 1) / 2));
    });

    // ── positions ──
    const sameCol = edges.some((e) => level.get(e.source) === level.get(e.target));
    const pad = 8;
    const bulge = sameCol ? 74 : 0;
    const gapMin = 118;
    const minW = cols.length * NODE_W + (cols.length - 1) * gapMin + pad * 2 + bulge;
    const W = Math.max(minW, Math.min(width, 1180));
    const step = cols.length > 1 ? (W - pad * 2 - bulge - NODE_W) / (cols.length - 1) : 0;
    const tallest = Math.max(...cols.map((c) => c.length));
    const H = HEAD + Math.max(tallest, 3) * ROW + 6;
    const mid = HEAD + (H - HEAD) / 2;
    const cats = this.categories();
    const ICONS = ['person', 'groups', 'domain', 'storefront', 'gavel'];

    const placed = new Map<string, Placed>();
    cols.forEach((col, c) => col.forEach((n) => {
      const cat = cats[n.category ?? 0];
      placed.set(n.id, {
        n, level: c,
        x: cols.length > 1 ? pad + c * step : (W - NODE_W) / 2,
        y: mid + row.get(n.id)! * ROW - NODE_H / 2,
        color: remap(n.color ?? cat?.color ?? '#8e8e93'),
        icon: cat?.icon ?? ICONS[(n.category ?? 0) % ICONS.length],
        focus: n.id === focus.id,
        delay: c * 220 + (row.get(n.id)! + col.length / 2) * 45,
      });
    }));

    // ── wires ──
    type P = [number, number];
    const at = (p0: P, p1: P, p2: P, p3: P, t: number): P => {
      const u = 1 - t;
      return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]) as P;
    };
    const wires: Wire[] = edges.map((e, i) => {
      const a = placed.get(e.source)!, b = placed.get(e.target)!;
      let p0: P, p1: P, p2: P, p3: P, t: number;
      if (a.level === b.level) {
        p0 = [a.x + NODE_W, a.y + NODE_H / 2]; p3 = [b.x + NODE_W + 2, b.y + NODE_H / 2];
        const out = 52 + Math.min(40, Math.abs(p3[1] - p0[1]) / 6);
        p1 = [p0[0] + out, p0[1]]; p2 = [p3[0] + out, p3[1]]; t = 0.5;
      } else {
        const forward = a.level < b.level;
        p0 = [forward ? a.x + NODE_W : a.x, a.y + NODE_H / 2];
        p3 = [forward ? b.x - 2 : b.x + NODE_W + 2, b.y + NODE_H / 2];
        const bend = (p3[0] - p0[0]) * 0.5;
        p1 = [p0[0] + bend, p0[1]]; p2 = [p3[0] - bend, p3[1]];
        t = forward ? 0.66 : 0.34; // nearer the outer card, where lines have fanned apart
      }
      const [lx, ly] = at(p0, p1, p2, p3, t);
      const f = (q: P) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      return {
        key: `${e.source}>${e.target}>${i}`, d: `M${f(p0)} C${f(p1)} ${f(p2)} ${f(p3)}`, a: e.source, b: e.target,
        color: e.color ? remap(e.color) : 'var(--sn-text-3)',
        width: Math.max(1.4, Math.min(3.4, (e.weight ?? 1.6) * 0.75)),
        dashed: !!e.dashed, label: e.label ?? '', lx, ly,
        delay: Math.max(a.level, b.level) * 220 + 120,
      };
    });
    // keep relationship tags from stacking on each other
    const sorted = [...wires].sort((p, q) => p.ly - q.ly);
    sorted.forEach((w, i) => {
      for (let j = 0; j < i; j++) {
        const o = sorted[j];
        if (Math.abs(w.lx - o.lx) < 120 && Math.abs(w.ly - o.ly) < 21) w.ly = o.ly + 21;
      }
    });

    return {
      width: W,
      height: H,
      nodes: [...placed.values()],
      wires,
      headings: cols.map((col, c) => ({
        x: placed.get(col[0].id)!.x,
        text: loose.length && c === cols.length - 1 ? 'No link to subject' : HEADINGS[Math.min(c, HEADINGS.length - 1)],
      })),
    };
  });
}
