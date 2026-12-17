import {
  AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal, viewChild,
} from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { CATEGORIES, NEURAL_MODULES } from './neural-map.data';
import {
  ALL_NODES, ApiNode, CORTEX_R, CX, CY, HUB_D, HUBS, NODES, UNIQUE_SYSTEMS, VIEW,
} from './neural-map.geometry';

type Hover = { kind: 'api'; moduleKey: string; apiIdx: number } | { kind: 'module'; moduleKey: string } | null;

interface Pulse {
  key: string;
  path: string;
  color: string;
  begin: string;
}

/**
 * Neural Integration Map — the Sentinel AI cortex (original component `lv`).
 * Radial brain: cortex → 4 module hubs → 56 integration bindings (52 unique systems),
 * with flowing dashed synapses, travelling signal pulses, click-to-focus and hover detail.
 */
@Component({
  selector: 'sn-neural-map-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './neural-map.page.html',
  styleUrl: './neural-map.page.scss',
})
export class NeuralMapPage implements AfterViewInit {
  // geometry / data
  readonly cx = CX;
  readonly cy = CY;
  readonly R = CORTEX_R;
  readonly hubR = HUB_D / 2;
  readonly hubs = HUBS;
  readonly nodes = NODES;
  readonly modules = NEURAL_MODULES;
  readonly categories = CATEGORIES;
  readonly legend = Object.entries(CATEGORIES).slice(0, 5).map(([key, c]) => ({ key, ...c, short: c.label.split(' ')[0] }));
  readonly rings = [180, 260, 340, 420, 500, 580];
  readonly viewBox = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`;
  readonly uniqueSystems = UNIQUE_SYSTEMS;

  // state (original: e = hover, a = focused module, o = tick)
  readonly hover = signal<Hover>(null);
  readonly focus = signal<string | null>(null);
  readonly catHover = signal<string | null>(null);
  readonly pulses = signal<Pulse[]>([]);

  readonly hoveredApi = computed(() => {
    const h = this.hover();
    return h && h.kind === 'api' ? this.nodes[h.moduleKey][h.apiIdx] : null;
  });
  readonly focusedModule = computed(() => {
    const f = this.focus();
    return f ? { key: f, ...this.modules[f], hub: this.hubs.find((h) => h.key === f)! } : null;
  });

  /** External source opened in the detail popup (module key + index within that module). */
  readonly sel = signal<{ moduleKey: string; idx: number } | null>(null);
  readonly selApi = computed<ApiNode | null>(() => {
    const s = this.sel();
    return s ? this.nodes[s.moduleKey][s.idx] : null;
  });
  /** Every module that binds the same external system (by name). */
  readonly selUsers = computed(() => {
    const a = this.selApi();
    return a ? ALL_NODES.filter((n) => n.n === a.n) : [];
  });
  /** Other systems in the same category, across all modules (unique names). */
  readonly selPeers = computed(() => {
    const a = this.selApi();
    if (!a) return [];
    const seen = new Set<string>();
    return ALL_NODES.filter((n) => n.cat === a.cat && n.n !== a.n && !seen.has(n.n) && !!seen.add(n.n));
  });

  openApi(moduleKey: string, idx: number) {
    this.sel.set({ moduleKey, idx });
  }
  stepApi(d: number) {
    const s = this.sel();
    if (!s) return;
    const n = this.nodes[s.moduleKey].length;
    this.sel.set({ moduleKey: s.moduleKey, idx: (s.idx + d + n) % n });
  }

  private svg = viewChild<ElementRef<SVGSVGElement>>('svg');
  private tick = 0;

  constructor() {
    const id = setInterval(() => this.firePulses(), 1800);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  ngAfterViewInit() {
    this.firePulses();
  }

  /** original: $ — every 1.8s, four random integrations exchange a signal with their hub. */
  private firePulses() {
    const el = this.svg()?.nativeElement;
    if (!el) return;
    const t = (el.getCurrentTime?.() ?? 0) + 0.05;
    this.tick++;
    const out: Pulse[] = [];
    for (let i = 0; i < 4; i++) {
      const n = ALL_NODES[Math.floor(Math.random() * ALL_NODES.length)];
      const path = Math.random() > 0.5 ? n.link : reversePath(n.link);
      out.push({ key: `${this.tick}-${i}`, path, color: n.glow, begin: `${t.toFixed(2)}s` });
    }
    this.pulses.set(out);
  }

  toggleFocus(key: string) {
    this.focus.update((f) => (f === key ? null : key));
  }

  isHoveredApi(m: string, i: number) {
    const h = this.hover();
    return !!h && h.kind === 'api' && h.moduleKey === m && h.apiIdx === i;
  }

  nodeOpacity(m: string, cat: string) {
    const f = this.focus();
    const ch = this.catHover();
    if (f && f !== m) return 0.25;
    if (ch && ch !== cat) return 0.2;
    return 1;
  }

  linkOpacity(m: string, i: number, cat: string) {
    if (this.isHoveredApi(m, i)) return 0.95;
    const ch = this.catHover();
    if (ch) return ch === cat ? 0.8 : 0.08;
    return this.focus() === m ? 0.75 : 0.4;
  }
}

/** Reverse a "M x y Q qx qy x1 y1" path so a pulse can travel node → hub. */
function reversePath(d: string): string {
  const p = d.replace(/[MQ]/g, '').trim().split(/\s+/);
  return `M ${p[4]} ${p[5]} Q ${p[2]} ${p[3]} ${p[0]} ${p[1]}`;
}
