import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { G } from '../../core/palette';
import { MESH_AGENTS, MeshAgent } from '../agent-fleet/agents.data';

export type AgentState = 'idle' | 'working' | 'done';

/** Dispatch waves, in the order SUTRADHAR runs them (same as the replay script). */
export const WAVE1 = ['NIYAM', 'KHATA', 'SETU', 'PARAKH'];
export const WAVE2 = ['RISHTA', 'DRISHTI', 'GANIT', 'SAMAY'];

// ── Grid ────────────────────────────────────────────────────────────────────
const NW = 140; // node width
const NH = 46; // node height
const PITCH = 62; // row pitch inside a wave column
const TOP = 52; // first row's top edge
const COL = [12, 212, 412, 612, 808]; // left edge of each stage column
const ROWS = 4;
const MID = TOP + ((ROWS - 1) * PITCH + NH) / 2; // vertical centre of the waves
const OW = 152; // orchestrator width
const OH = 104; // orchestrator height
const BUS1 = (COL[0] + OW + COL[1]) / 2; // orchestrator → wave 1
const BUS2 = (COL[1] + NW + COL[2]) / 2; // wave 1 → wave 2
const BUS3 = (COL[2] + NW + COL[3]) / 2; // wave 2 → synthesis
const GENAI_Y = TOP + ROWS * PITCH + 6; // spawned task sits under wave 2

interface Placed extends MeshAgent { x: number; y: number; cy: number; wave: 1 | 2 | 3 | 4 }

const rowY = (i: number) => TOP + i * PITCH;
const byId = (id: string) => MESH_AGENTS.find((a) => a.id === id)!;

/**
 * Staged dispatch graph: SUTRADHAR (orchestrator) → wave 1 → wave 2 → PRAGYA (synthesis) → TULA (scoring).
 * Orthogonal bus connectors run only between adjacent stages; the connector into a working agent animates.
 */
@Component({
  selector: 'sn-mesh-graph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 960 ' + vbH" class="svg" role="img" aria-label="Staged dispatch graph: orchestrator, two parallel waves, synthesis and scoring">
      <!-- stage headers -->
      @for (h of headers(); track h.t) {
        <text [attr.x]="h.x" y="22" class="col-h" [class.col-on]="h.on">{{ h.t }}</text>
        <text [attr.x]="h.x" y="37" class="col-s">{{ h.s }}</text>
      }

      <!-- ── connectors (drawn under the nodes) ───────────────────────── -->
      <!-- orchestrator → bus 1 -->
      <path [attr.d]="trunk1" [attr.class]="'ln ' + colState(wave1)" />
      <path [attr.d]="busPath(BUS1)" [attr.class]="'ln ' + colState(wave1)" />
      <!-- wave 1 out → bus 2 → wave 2 in -->
      @for (a of wave1; track a.id) {
        <path [attr.d]="stubIn(BUS1, a)" [attr.class]="'ln ' + st(a.id)" />
        <path [attr.d]="stubOut(a, BUS2)" [attr.class]="'ln ' + (st(a.id) === 'done' ? 'done' : 'idle')" />
      }
      <path [attr.d]="busPath(BUS2)" [attr.class]="'ln ' + colState(wave2)" />
      @for (a of wave2; track a.id) {
        <path [attr.d]="stubIn(BUS2, a)" [attr.class]="'ln ' + st(a.id)" />
        <path [attr.d]="stubOut(a, BUS3)" [attr.class]="'ln ' + (st(a.id) === 'done' ? 'done' : 'idle')" />
      }
      <!-- bus 3 → synthesis → scoring -->
      <path [attr.d]="busPath(BUS3)" [attr.class]="'ln ' + st('PRAGYA')" />
      <path [attr.d]="trunk3" [attr.class]="'ln ' + st('PRAGYA')" />
      <path [attr.d]="trunk4" [attr.class]="'ln ' + st('TULA')" />

      <!-- runtime-spawned task: bus 2 → GENAI-SCAN → bus 3 -->
      @if (genai() !== 'off') {
        <g class="appear">
          <path [attr.d]="genaiIn" class="ln spawn" />
          <path [attr.d]="genaiOut" class="ln spawn" />
        </g>
      }

      <!-- KHATA → RISHTA bus message (orthogonal, through bus 2) -->
      @if (din()) {
        <g class="appear">
          <path [attr.d]="dinPath" class="ln msg" />
          <circle r="3.2" [attr.fill]="pink"><animateMotion dur="1.6s" repeatCount="indefinite" [attr.path]="dinPath" /></circle>
        </g>
      }

      <!-- travelling packets on the connector into each working agent -->
      @for (a of placed; track a.id) {
        @if (st(a.id) === 'working') {
          <circle r="3.4" [attr.fill]="blue" class="packet">
            <animateMotion dur="1.2s" repeatCount="indefinite" [attr.path]="route(a)" />
          </circle>
        }
      }
      @if (genai() === 'working') {
        <circle r="3.2" [attr.fill]="pink"><animateMotion dur="1.2s" repeatCount="indefinite" [attr.path]="genaiIn" /></circle>
      }

      <!-- ── orchestrator ─────────────────────────────────────────────── -->
      <g class="node" [class.work]="phase() !== 'COMPLETE'" [class.done]="phase() === 'COMPLETE'">
        <title>SUTRADHAR · Orchestrator · {{ phase() }}</title>
        <rect [attr.x]="COL[0]" [attr.y]="MID - OH / 2" [attr.width]="OW" [attr.height]="OH" rx="12" class="box" />
        <text [attr.x]="COL[0] + 14" [attr.y]="MID - OH / 2 + 30" class="msym lg" [attr.fill]="blue">hub</text>
        <text [attr.x]="COL[0] + 46" [attr.y]="MID - OH / 2 + 22" class="nm">SUTRADHAR</text>
        <text [attr.x]="COL[0] + 46" [attr.y]="MID - OH / 2 + 37" class="role">Orchestrator</text>
        <line [attr.x1]="COL[0] + 14" [attr.x2]="COL[0] + OW - 14" [attr.y1]="MID + 2" [attr.y2]="MID + 2" class="hair" />
        <text [attr.x]="COL[0] + 14" [attr.y]="MID + 22" class="phase" [attr.fill]="phase() === 'COMPLETE' ? green : blue">{{ phaseLabel() }}</text>
        <text [attr.x]="COL[0] + 14" [attr.y]="MID + 38" class="role">ALT-2401 · ₹2.8 Cr</text>
      </g>

      <!-- ── agents ───────────────────────────────────────────────────── -->
      @for (a of placed; track a.id) {
        @let s = st(a.id);
        <g class="node clickable" [class.idle]="s === 'idle'" [class.work]="s === 'working'" [class.done]="s === 'done'"
          (click)="pick.emit(a.id)" tabindex="0" role="button" [attr.aria-label]="a.id + ', ' + a.role + ', ' + label(s)" (keydown.enter)="pick.emit(a.id)">
          <title>{{ a.id }} · {{ a.role }} · {{ a.tool }} · {{ label(s) }} — click for details</title>
          <rect [attr.x]="a.x" [attr.y]="a.y" [attr.width]="NW" [attr.height]="NH" rx="10" class="box" />
          <text [attr.x]="a.x + 10" [attr.y]="a.cy + 6" class="msym" [attr.fill]="a.color">{{ a.icon }}</text>
          <text [attr.x]="a.x + 35" [attr.y]="a.cy - 3" class="nm">{{ a.id }}</text>
          <text [attr.x]="a.x + 35" [attr.y]="a.cy + 12" class="role">{{ shortRole(a.role) }}</text>
          <!-- status mark -->
          @if (s === 'done') {
            <circle [attr.cx]="a.x + NW - 14" [attr.cy]="a.cy" r="7.5" [attr.fill]="green" class="appear" />
            <text [attr.x]="a.x + NW - 20" [attr.y]="a.cy + 6" class="msym xs check">check</text>
          } @else if (s === 'working') {
            <circle [attr.cx]="a.x + NW - 14" [attr.cy]="a.cy" r="6" class="spin-track" />
            <circle [attr.cx]="a.x + NW - 14" [attr.cy]="a.cy" r="6" class="spin" />
          } @else {
            <circle [attr.cx]="a.x + NW - 14" [attr.cy]="a.cy" r="5.5" class="standby" />
          }
        </g>
      }

      <!-- ── spawned GENAI-SCAN ───────────────────────────────────────── -->
      @if (genai() !== 'off') {
        <g class="node appear" [class.work]="genai() === 'working'" [class.done]="genai() === 'done'">
          <title>GENAI-SCAN · spawned at runtime by DRISHTI · authorised by SUTRADHAR</title>
          <rect [attr.x]="COL[2]" [attr.y]="GENAI_Y" [attr.width]="NW" [attr.height]="NH" rx="10" class="box spawn-box"
            [attr.stroke-dasharray]="genai() === 'done' ? null : '4 3'" />
          <text [attr.x]="COL[2] + 10" [attr.y]="GENAI_Y + NH / 2 + 6" class="msym" [attr.fill]="pink">image_search</text>
          <text [attr.x]="COL[2] + 35" [attr.y]="GENAI_Y + NH / 2 - 3" class="nm">GENAI-SCAN</text>
          <text [attr.x]="COL[2] + 35" [attr.y]="GENAI_Y + NH / 2 + 12" class="role">Spawned task</text>
          @if (genai() === 'done') {
            <circle [attr.cx]="COL[2] + NW - 14" [attr.cy]="GENAI_Y + NH / 2" r="7.5" [attr.fill]="green" />
            <text [attr.x]="COL[2] + NW - 20" [attr.y]="GENAI_Y + NH / 2 + 6" class="msym xs check">check</text>
          } @else {
            <circle [attr.cx]="COL[2] + NW - 14" [attr.cy]="GENAI_Y + NH / 2" r="6" class="spin-track" />
            <circle [attr.cx]="COL[2] + NW - 14" [attr.cy]="GENAI_Y + NH / 2" r="6" class="spin" />
          }
        </g>
      }
    </svg>
  `,
  styles: `
    :host { display: block; }
    .svg { display: block; width: 100%; height: auto; }
    .col-h { font: 600 12px var(--sn-font-display); fill: var(--sn-text-2); letter-spacing: -.005em; transition: fill .3s; }
    .col-h.col-on { fill: var(--g-blue); }
    .col-s { font: 400 10.5px var(--sn-font); fill: var(--sn-text-3); }

    .ln { fill: none; stroke-width: 1.25; stroke-linejoin: round; transition: stroke .3s, opacity .3s; }
    .ln.idle { stroke: var(--sn-border-strong); }
    .ln.working { stroke: var(--g-blue); stroke-width: 1.6; stroke-dasharray: 5 5; animation: mgDash 2s linear infinite; }
    .ln.done { stroke: var(--sn-text-3); opacity: .7; }
    .ln.spawn { stroke: var(--g-pink); stroke-dasharray: 4 4; }
    .ln.msg { stroke: var(--g-pink); stroke-width: 1.5; stroke-dasharray: 4 4; animation: mgDash 2.8s linear infinite; }

    .box { fill: var(--sn-surface); stroke: var(--sn-border-strong); stroke-width: 1; transition: stroke .3s, stroke-width .3s, filter .3s; }
    .node.idle .msym, .node.idle .nm { opacity: .55; }
    .node.work .box { stroke: var(--g-blue); stroke-width: 1.75; filter: drop-shadow(0 0 6px color-mix(in srgb, var(--g-blue) 45%, transparent)); }
    .node.done .box { stroke: color-mix(in srgb, var(--g-green) 55%, var(--sn-border-strong)); }
    .spawn-box { stroke: color-mix(in srgb, var(--g-pink) 60%, var(--sn-border-strong)); }
    .clickable { cursor: pointer; outline: none; }
    .clickable:hover .box, .clickable:focus-visible .box { stroke: var(--sn-ink); }
    .node.work.clickable:hover .box { stroke: var(--g-blue); }

    .msym { font-family: 'Material Symbols Rounded'; font-size: 18px; font-variation-settings: 'FILL' 1; }
    .msym.lg { font-size: 24px; }
    .msym.xs { font-size: 12px; }
    .check { fill: #fff; }
    .nm { font: 600 11.5px var(--sn-mono); fill: var(--sn-text); }
    .role { font: 400 10.5px var(--sn-font); fill: var(--sn-text-3); }
    .phase { font: 600 11px var(--sn-font); }
    .hair { stroke: var(--sn-border); stroke-width: 1; }

    .standby { fill: none; stroke: var(--sn-border-strong); stroke-width: 1.4; }
    .spin-track { fill: none; stroke: color-mix(in srgb, var(--g-blue) 20%, transparent); stroke-width: 2; }
    .spin { fill: none; stroke: var(--g-blue); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 10 28; transform-box: fill-box; transform-origin: center; animation: sn-spin .9s linear infinite; }
    .appear { animation: sn-fade-in .5s both; }
    @keyframes mgDash { to { stroke-dashoffset: -40; } }
  `,
})
export class MeshGraph {
  states = input<Record<string, AgentState>>({});
  phase = input('PLAN');
  din = input(false);
  genai = input<'off' | 'working' | 'done'>('off');
  /** emits the agent id when a node is clicked */
  pick = output<string>();

  readonly COL = COL;
  readonly NW = NW;
  readonly NH = NH;
  readonly MID = MID;
  readonly OW = OW;
  readonly OH = OH;
  readonly BUS1 = BUS1;
  readonly BUS2 = BUS2;
  readonly BUS3 = BUS3;
  readonly GENAI_Y = GENAI_Y;
  readonly vbH = GENAI_Y + NH + 8;
  readonly blue = G.blue;
  readonly green = G.green;
  readonly pink = G.pink;

  readonly wave1: Placed[] = WAVE1.map((id, i) => ({ ...byId(id), x: COL[1], y: rowY(i), cy: rowY(i) + NH / 2, wave: 1 }));
  readonly wave2: Placed[] = WAVE2.map((id, i) => ({ ...byId(id), x: COL[2], y: rowY(i), cy: rowY(i) + NH / 2, wave: 2 }));
  readonly pragya: Placed = { ...byId('PRAGYA'), x: COL[3], y: MID - NH / 2, cy: MID, wave: 3 };
  readonly tula: Placed = { ...byId('TULA'), x: COL[4], y: MID - NH / 2, cy: MID, wave: 4 };
  readonly placed: Placed[] = [...this.wave1, ...this.wave2, this.pragya, this.tula];

  readonly trunk1 = `M ${COL[0] + OW} ${MID} H ${BUS1}`;
  readonly trunk3 = `M ${BUS3} ${MID} H ${COL[3]}`;
  readonly trunk4 = `M ${COL[3] + NW} ${MID} H ${COL[4]}`;
  readonly genaiIn = `M ${BUS2} ${rowY(ROWS - 1) + NH / 2} V ${GENAI_Y + NH / 2} H ${COL[2]}`;
  readonly genaiOut = `M ${COL[2] + NW} ${GENAI_Y + NH / 2} H ${BUS3} V ${rowY(ROWS - 1) + NH / 2}`;
  readonly dinPath = (() => {
    const k = this.wave1.find((a) => a.id === 'KHATA')!, r = this.wave2.find((a) => a.id === 'RISHTA')!;
    return `M ${k.x + NW} ${k.cy} H ${BUS2} V ${r.cy} H ${r.x}`;
  })();

  /** Stage headers — the active stage's title turns blue. */
  readonly headers = computed(() => {
    const p = this.phase();
    const any = (list: Placed[]) => list.some((a) => this.st(a.id) === 'working');
    return [
      { x: COL[0], t: 'Orchestrator', s: 'plans · dispatches', on: p === 'PLAN' || p === 'DISPATCH' },
      { x: COL[1], t: 'Wave 1', s: '4 agents in parallel', on: any(this.wave1) },
      { x: COL[2], t: 'Wave 2', s: '4 agents in parallel', on: any(this.wave2) || this.genai() === 'working' },
      { x: COL[3], t: 'Synthesis', s: 'writes the case', on: this.st('PRAGYA') === 'working' },
      { x: COL[4], t: 'Scoring', s: 'risk + actions', on: this.st('TULA') === 'working' },
    ];
  });
  readonly phaseLabel = computed(() => {
    const p = this.phase();
    return p.charAt(0) + p.slice(1).toLowerCase() + (p === 'COMPLETE' ? ' ✓' : '…');
  });

  st(id: string): AgentState {
    return this.states()[id] || 'idle';
  }
  /** Column state for a shared bus: working if anyone downstream works, done once all reported. */
  colState(list: Placed[]): AgentState {
    const s = list.map((a) => this.st(a.id));
    return s.includes('working') ? 'working' : s.every((x) => x === 'done') ? 'done' : 'idle';
  }
  label(s: AgentState) {
    return s === 'idle' ? 'standby' : s === 'working' ? 'working' : 'reported';
  }
  /** "Document Forensics" stays; "Rules Agent" → "Rules". */
  shortRole(r: string) {
    return r.replace(/ Agent$/, '');
  }

  busPath(x: number) {
    return `M ${x} ${rowY(0) + NH / 2} V ${rowY(ROWS - 1) + NH / 2}`;
  }
  stubIn(bus: number, a: Placed) {
    return `M ${bus} ${a.cy} H ${a.x}`;
  }
  stubOut(a: Placed, bus: number) {
    return `M ${a.x + NW} ${a.cy} H ${bus}`;
  }
  /** Full orthogonal route a packet travels into an agent, from the previous stage. */
  route(a: Placed) {
    if (a.wave === 1) return `M ${COL[0] + OW} ${MID} H ${BUS1} V ${a.cy} H ${a.x}`;
    if (a.wave === 2) return `M ${COL[1] + NW} ${a.cy} H ${BUS2} V ${a.cy} H ${a.x}`;
    if (a.wave === 3) return `M ${BUS3} ${rowY(0) + NH / 2} V ${MID} H ${a.x}`;
    return this.trunk4;
  }
}
