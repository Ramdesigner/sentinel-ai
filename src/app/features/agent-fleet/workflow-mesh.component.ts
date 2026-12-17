import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { WORKFLOWS, Workflow, agentMeta } from './agents.data';

interface Node { id: string; x: number; y: number; cy: number; icon: string; color: string; tool: string; toolShort: string }

// ── Grid (viewBox units) ────────────────────────────────────────────────────
const W = 1200;
const TOP = 46; // first row's top edge (headers sit above)
const NH = 36; // worker / exit node height
const PITCH = 46; // row pitch
const C = { trig: 0, orch: 172, work: 392, t1: 636, t2: 820, exit: 1024 };
const WD = { trig: 132, orch: 160, work: 204, tail: 144, exit: 172 };
const BUS_A = 362; // orchestrator → specialists
const BUS_B = 616; // specialists → first hand-off
const BUS_C = 994; // last hand-off → exit lanes
const STAGES = 6; // trigger · orchestrator · specialists · tail 1 · tail 2 · outcome

/**
 * Workflow mesh — original `Sv`: per-module worker pipeline, laid out as clean stages:
 * Trigger → SUTRADHAR → specialists (one column, bus fan-out) → hand-off → hand-off → exit lanes.
 * Agent-to-agent (A2A) evidence sharing is listed under the diagram; hover one to highlight both agents.
 */
@Component({
  selector: 'sn-workflow-mesh',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card mesh">
      <div class="head">
        <div class="sn-row">
          <span class="sn-avatar-icon sm" [style.--c]="wf().color"><mat-icon class="fill">account_tree</mat-icon></span>
          <div>
            <div class="sn-card__title">Workflow mesh</div>
            <div class="sn-card__sub">how agents coordinate</div>
          </div>
        </div>
        <div class="sn-tabs">
          @for (w of workflows; track w.key) {
            <button class="sn-tab" [class.active]="w.key === tab()" (click)="tab.set(w.key)" [matTooltip]="w.l" matTooltipShowDelay="600">
              <mat-icon [style.color]="w.key === tab() ? w.color : null">{{ w.icon }}</mat-icon>{{ tabLabel(w.l) }}
            </button>
          }
        </div>
      </div>

      @for (k of [tab()]; track k) {
        @let st = stage();
        <svg [attr.viewBox]="'0 0 ' + W + ' ' + vbH()" class="svg sn-enter-scale" role="img" [attr.aria-label]="wf().l + ' workflow, in stages'">
          <!-- stage headers -->
          @for (h of headers(); track $index; let i = $index) {
            <text [attr.x]="h.x" y="22" class="col-h" [class.on]="st === i">{{ h.t }}</text>
          }

          <!-- ── connectors: adjacent stages only, orthogonal ── -->
          <!-- trigger → orchestrator -->
          <path [attr.d]="'M ' + (C.trig + WD.trig) + ' ' + cy() + ' H ' + C.orch" class="ln" [class.on]="st === 1" />
          <!-- orchestrator → bus A → specialists -->
          <path [attr.d]="'M ' + (C.orch + WD.orch) + ' ' + cy() + ' H ' + BUS_A" class="ln" [class.on]="st === 2" />
          <path [attr.d]="busPath(BUS_A)" class="ln" [class.on]="st === 2" />
          @for (n of nodes(); track n.id) {
            <path [attr.d]="'M ' + BUS_A + ' ' + n.cy + ' H ' + n.x" class="ln" [class.on]="st === 2" />
            <path [attr.d]="'M ' + (n.x + WD.work) + ' ' + n.cy + ' H ' + BUS_B" class="ln" [class.on]="st === 3" />
          }
          <!-- specialists → bus B → tail 1 → tail 2 -->
          <path [attr.d]="busPath(BUS_B)" class="ln" [class.on]="st === 3" />
          <path [attr.d]="'M ' + BUS_B + ' ' + cy() + ' H ' + C.t1" class="ln" [class.on]="st === 3" />
          <path [attr.d]="'M ' + (C.t1 + WD.tail) + ' ' + cy() + ' H ' + C.t2" class="ln" [class.on]="st === 4" />
          <!-- tail 2 → bus C → exit lanes -->
          <path [attr.d]="'M ' + (C.t2 + WD.tail) + ' ' + cy() + ' H ' + BUS_C" class="ln" [class.on]="st === 5" />
          @if (exits().length > 1) {
            <path [attr.d]="'M ' + BUS_C + ' ' + exits()[0].cy + ' V ' + exits()[exits().length - 1].cy" class="ln" [class.on]="st === 5" />
          }
          @for (e of exits(); track e.label) {
            <path [attr.d]="'M ' + BUS_C + ' ' + e.cy + ' H ' + C.exit" class="ln" [class.on]="st === 5" />
          }

          <!-- packets on the connectors into the active stage -->
          @for (p of packets(); track p.key) {
            <circle r="3.2" [attr.fill]="p.color">
              <animateMotion dur="1.1s" repeatCount="indefinite" [attr.begin]="p.begin" [attr.path]="p.d" />
            </circle>
          }

          <!-- ── nodes ── -->
          <!-- trigger -->
          <g class="node" [class.on]="st === 0">
            <rect [attr.x]="C.trig" [attr.y]="cy() - 26" [attr.width]="WD.trig" height="52" rx="10" class="box" />
            <circle [attr.cx]="C.trig + 16" [attr.cy]="cy() - 6" r="3.5" [attr.fill]="wf().color" class="sn-pulse" />
            <text [attr.x]="C.trig + 28" [attr.y]="cy() - 2" class="nm sans">{{ sentence(entryLabel()) }}</text>
            <text [attr.x]="C.trig + 16" [attr.y]="cy() + 15" class="sub">{{ tab() === 'learn' ? 'labelled today' : 'enters the mesh' }}</text>
          </g>

          <!-- orchestrator -->
          <g class="node click" [class.on]="st === 1" (click)="pick.emit('SUTRADHAR')">
            <title>SUTRADHAR · Orchestrator — click for profile</title>
            <rect [attr.x]="C.orch" [attr.y]="cy() - 28" [attr.width]="WD.orch" height="56" rx="12" class="box" />
            <text [attr.x]="C.orch + 12" [attr.y]="cy() + 3" class="msym" [attr.fill]="blue">hub</text>
            <text [attr.x]="C.orch + 38" [attr.y]="cy() - 4" class="nm">SUTRADHAR</text>
            <text [attr.x]="C.orch + 38" [attr.y]="cy() + 12" class="sub">{{ tab() === 'learn' ? 'governs the cycle' : 'plan · dispatch · monitor' }}</text>
          </g>

          <!-- specialists -->
          @for (n of nodes(); track n.id) {
            <g class="node click" [class.on]="st === 2" [class.a2a]="isLinked(n.id)" (click)="pick.emit(n.id)">
              <title>{{ n.id }} · {{ n.tool }} — click for profile</title>
              <rect [attr.x]="n.x" [attr.y]="n.y" [attr.width]="WD.work" [attr.height]="NH" rx="9" class="box" />
              <text [attr.x]="n.x + 10" [attr.y]="n.cy + 6" class="msym" [attr.fill]="n.color">{{ n.icon }}</text>
              <text [attr.x]="n.x + 36" [attr.y]="n.cy + 4" class="nm">{{ n.id }}</text>
              <text [attr.x]="n.x + WD.work - 10" [attr.y]="n.cy + 4" text-anchor="end" class="tool">{{ n.toolShort }}</text>
            </g>
          }

          <!-- hand-offs (tail) -->
          @for (t of wf().tail; track t[0]; let i = $index) {
            <g class="node click" [class.on]="st === 3 + i" (click)="pick.emit(t[0])">
              <title>{{ t[0] }} · {{ t[1] }} — click for profile</title>
              <rect [attr.x]="i === 0 ? C.t1 : C.t2" [attr.y]="cy() - 26" [attr.width]="WD.tail" height="52" rx="10" class="box" />
              <text [attr.x]="(i === 0 ? C.t1 : C.t2) + 12" [attr.y]="cy() + 3" class="msym" [attr.fill]="t[2]">{{ icon(t[0]) }}</text>
              <text [attr.x]="(i === 0 ? C.t1 : C.t2) + 38" [attr.y]="cy() - 4" class="nm">{{ t[0] }}</text>
              <text [attr.x]="(i === 0 ? C.t1 : C.t2) + 38" [attr.y]="cy() + 12" class="sub">{{ t[1] }}</text>
            </g>
          }

          <!-- exit lanes -->
          @for (e of exits(); track e.label) {
            <g class="node" [class.on]="st === 5">
              <rect [attr.x]="C.exit" [attr.y]="e.cy - NH / 2" [attr.width]="WD.exit" [attr.height]="NH" rx="9" class="box" />
              <circle [attr.cx]="C.exit + 16" [attr.cy]="e.cy" r="4.5" [attr.fill]="e.color" />
              <text [attr.x]="C.exit + 30" [attr.y]="e.cy + 4" class="nm sans">{{ sentence(e.label) }}</text>
            </g>
          }
        </svg>
      }

      <div class="a2a">
        <span class="sn-label">Agent-to-agent</span>
        @for (x of wf().cross; track $index; let i = $index) {
          <span class="xchip" [class.on]="hoverX() === i" (mouseenter)="hoverX.set(i)" (mouseleave)="hoverX.set(null)">
            <b class="sn-mono">{{ x[0] }}</b><mat-icon>arrow_forward</mat-icon><b class="sn-mono">{{ x[1] }}</b><span class="xl">{{ x[2] }}</span>
          </span>
        }
      </div>
    </div>
  `,
  styles: `
    .mesh { padding: 0; overflow: hidden; }
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--sn-border); }
    .sn-tab { font-size: 12px; }
    .svg { display: block; width: 100%; height: auto; max-height: 420px; padding: 12px 16px 8px; }
    .col-h { font: 600 12px var(--sn-font-display); fill: var(--sn-text-2); transition: fill .3s; }
    .col-h.on { fill: var(--g-blue); }

    .ln { fill: none; stroke: var(--sn-border-strong); stroke-width: 1.2; stroke-linejoin: round; transition: stroke .3s; }
    .ln.on { stroke: var(--g-blue); stroke-width: 1.5; }

    .box { fill: var(--sn-surface); stroke: var(--sn-border-strong); stroke-width: 1; transition: stroke .3s, stroke-width .3s, filter .3s; }
    .node.on .box { stroke: var(--g-blue); stroke-width: 1.6; filter: drop-shadow(0 0 5px color-mix(in srgb, var(--g-blue) 40%, transparent)); }
    .node.a2a .box { stroke: var(--g-pink); stroke-width: 1.8; filter: drop-shadow(0 0 5px color-mix(in srgb, var(--g-pink) 40%, transparent)); }
    .click { cursor: pointer; }
    .click:hover .box { stroke: var(--sn-ink); }

    .msym { font-family: 'Material Symbols Rounded'; font-size: 18px; font-variation-settings: 'FILL' 1; }
    .nm { font: 600 11.5px var(--sn-mono); fill: var(--sn-text); }
    .nm.sans { font: 600 12px var(--sn-font); }
    .tool { font: 400 10.5px var(--sn-mono); fill: var(--sn-text-3); }
    .sub { font: 400 10.5px var(--sn-font); fill: var(--sn-text-2); }

    .a2a { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 10px 16px; border-top: 1px solid var(--sn-border); }
    .a2a .sn-label { margin-right: 4px; }
    .xchip { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 9px; border-radius: 6px; font-size: 12px; color: var(--sn-text-2); background: var(--sn-surface); border: 1px dashed color-mix(in srgb, var(--g-pink) 45%, var(--sn-border)); cursor: default; transition: border-color .15s, background .15s; }
    .xchip b { font-size: 11px; font-weight: 600; color: var(--sn-text); }
    .xchip .mat-icon { font-size: 13px; width: 13px; height: 13px; color: var(--g-pink); }
    .xchip .xl { margin-left: 4px; }
    .xchip.on { border-style: solid; border-color: var(--g-pink); background: color-mix(in srgb, var(--g-pink) 6%, var(--sn-surface)); }
  `,
})
export class WorkflowMesh {
  /** emits an agent id when a node is clicked */
  pick = output<string>();

  readonly workflows = WORKFLOWS;
  readonly tab = signal('p2p');
  readonly wf = computed<Workflow>(() => WORKFLOWS.find((w) => w.key === this.tab())!);
  readonly W = W;
  readonly C = C;
  readonly WD = WD;
  readonly NH = NH;
  readonly BUS_A = BUS_A;
  readonly BUS_B = BUS_B;
  readonly BUS_C = BUS_C;
  readonly blue = G.blue;

  /** Which stage the travelling highlight is on (0 trigger … 5 outcome). */
  readonly stage = signal(0);
  /** Hovered A2A link (index into wf().cross). */
  readonly hoverX = signal<number | null>(null);

  constructor() {
    const id = setInterval(() => this.stage.update((s) => (s + 1) % STAGES), 1200);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  readonly entryLabel = computed(() => (this.tab() === 'learn' ? '1,247 VERDICTS' : this.tab() === 'email' ? 'HUNT QUERY' : 'LIVE EVENT'));

  /** Height of the node area: tall enough for the worker column, the exits and the orchestrator. */
  private area = computed(() => {
    const n = this.wf().workers.length;
    const e = this.wf().exit.length;
    return Math.max((n - 1) * PITCH + NH, (e - 1) * PITCH + NH, 64);
  });
  readonly cy = computed(() => TOP + this.area() / 2);
  readonly vbH = computed(() => TOP + this.area() + 10);

  readonly nodes = computed<Node[]>(() => {
    const w = this.wf().workers;
    const span = (w.length - 1) * PITCH + NH;
    const y0 = this.cy() - span / 2;
    return w.map((id, i) => {
      const m = agentMeta(id);
      const y = y0 + i * PITCH;
      return { id, x: C.work, y, cy: y + NH / 2, icon: m.icon, color: m.color, tool: m.tool, toolShort: m.tool.split(' \xB7 ')[0] };
    });
  });

  readonly exits = computed(() => {
    const ex = this.wf().exit;
    const y0 = this.cy() - ((ex.length - 1) * PITCH) / 2;
    return ex.map((label, i) => ({ label, cy: y0 + i * PITCH, color: this.exitColor(label) }));
  });

  readonly headers = computed(() => {
    const t = this.wf().tail;
    return [
      { x: C.trig, t: 'Trigger' },
      { x: C.orch, t: 'Orchestrator' },
      { x: C.work, t: this.tab() === 'learn' ? 'Learning agents · in sequence' : 'Specialists · in parallel' },
      { x: C.t1, t: this.sentence(t[0][1]) },
      { x: C.t2, t: this.sentence(t[1][1]) },
      { x: C.exit, t: 'Outcome' },
    ];
  });

  /** Moving dots on the connectors that lead into the active stage. */
  readonly packets = computed(() => {
    const s = this.stage(), cy = this.cy(), c = this.wf().color;
    const out: { key: string; d: string; color: string; begin: string }[] = [];
    const add = (d: string, i = 0, color = c) => out.push({ key: `${this.tab()}-${s}-${i}`, d, color, begin: (i * 0.12).toFixed(2) + 's' });
    if (s === 1) add(`M ${C.trig + WD.trig} ${cy} H ${C.orch}`);
    if (s === 2) this.nodes().forEach((n, i) => add(`M ${C.orch + WD.orch} ${cy} H ${BUS_A} V ${n.cy} H ${n.x}`, i, n.color));
    if (s === 3) this.nodes().forEach((n, i) => add(`M ${n.x + WD.work} ${n.cy} H ${BUS_B} V ${cy} H ${C.t1}`, i, n.color));
    if (s === 4) add(`M ${C.t1 + WD.tail} ${cy} H ${C.t2}`, 0, this.wf().tail[1][2]);
    if (s === 5) this.exits().forEach((e, i) => add(`M ${C.t2 + WD.tail} ${cy} H ${BUS_C} V ${e.cy} H ${C.exit}`, i, e.color));
    return out;
  });

  busPath(x: number) {
    const n = this.nodes();
    return `M ${x} ${Math.min(n[0].cy, this.cy())} V ${Math.max(n[n.length - 1].cy, this.cy())}`;
  }
  isLinked(id: string) {
    const i = this.hoverX();
    if (i === null) return false;
    const x = this.wf().cross[i];
    return !!x && (x[0] === id || x[1] === id);
  }
  icon(id: string) {
    return agentMeta(id).icon;
  }
  exitColor(e: string) {
    return e.startsWith('GREEN') ? G.green : e.startsWith('AMBER') ? G.amber : e.startsWith('RED') ? G.red : this.wf().color;
  }
  /** "GREEN 84%" → "Green 84%", "POLICY v7.3.2" → "Policy v7.3.2", "score → lanes" → "Score → lanes". */
  sentence(s: string) {
    const l = s.replace(/[A-Z]{2,}/g, (w) => w.toLowerCase());
    return l.charAt(0).toUpperCase() + l.slice(1);
  }
  /** "P2P · INVOICE SCREENING" → "P2P · Invoice screening" (full label in the tooltip) */
  tabLabel(l: string) {
    const [a, b] = l.split(' \xB7 ');
    return b ? `${a.charAt(0) + (a === 'P2P' ? a.slice(1) : a.slice(1).toLowerCase())} \xB7 ${b.charAt(0) + b.slice(1).toLowerCase()}` : l;
  }
}
