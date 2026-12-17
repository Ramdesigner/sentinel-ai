import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MODULES } from '../../core/palette';
import { AGENTS, LANE_COLOR, Lane, SCREEN_AGENTS, Stage } from './monitor.data';

const IDLE: Stage = {
  item: { id: '__idle', amt: '', m: '', k: 'p2p', c: 'var(--sn-text-3)', red: ['', ''], amber: ['', ''] },
  checks: Object.fromEntries(SCREEN_AGENTS.map((a) => [a, { st: 'idle' as const, dur: 0 }])),
  lane: 'green',
  verdict: null,
  leaving: false,
  warnAgent: null,
  warnMsg: null,
};

/** Plain-language role shown under each agent name. */
const PLAIN: Record<string, string> = {
  NIYAM: 'Rules check',
  KHATA: 'Company registry',
  SETU: 'Cross-entity links',
  PARAKH: 'Vendor risk',
  RISHTA: 'Conflict of interest',
  DRISHTI: 'Document forensics',
  GANIT: 'Statistics',
  SAMAY: 'Timing patterns',
  PRAGYA: 'Summary',
};

/** The nine specialists as a 3×3 grid (row-major, roster order). */
const ROWS: string[][] = [SCREEN_AGENTS.slice(0, 3), SCREEN_AGENTS.slice(3, 6), SCREEN_AGENTS.slice(6, 9)];

const EXIT_LANES: { lane: Lane; label: string; sub: string }[] = [
  { lane: 'green', label: 'Green', sub: 'Auto-cleared' },
  { lane: 'amber', label: 'Amber', sub: 'Human review' },
  { lane: 'red', label: 'Red', sub: 'Blocked' },
];

/**
 * Orchestration bay — a staged flow, left to right:
 *   Intake → SUTRADHAR (orchestrator) → nine specialists (3×3) → TULA (verdict) → exit lane.
 * Connectors are straight/orthogonal only, between adjacent stages: a bus bracket fans out to the grid
 * rows and fans back in to TULA. The view is re-created per event (tracked by id) so CSS animations restart.
 */
@Component({
  selector: 'sn-orchestration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, MatTooltipModule],
  template: `
    @for (s of stages(); track s.item.id) {
      @let idle = s === IDLE;
      @let laneC = LANE[s.lane];
      @let running = anyRun(s);
      @let allIn = allDone(s);
      @let scored = s.verdict !== null;
      @let k = laneIndex(s.lane);
      <div class="flow" [class.leaving]="s.leaving" [class.is-idle]="idle" [style.--lane]="laneC">
        <!-- stage labels -->
        <span class="stg" style="grid-column: 1">Intake</span>
        <span class="stg" style="grid-column: 3">Orchestrator</span>
        <span class="stg" style="grid-column: 5 / 8">Specialists
          <span class="stg-n">{{ idle ? '9 checks in parallel' : doneCount(s) + ' of 9 done' }}</span></span>
        <span class="stg" style="grid-column: 9">Verdict</span>
        <span class="stg" style="grid-column: 11">Exit lane</span>

        <!-- 1 · intake -->
        <div class="box event" [style.--c]="s.item.c">
          @if (idle) {
            <span class="tile"><mat-icon>inbox</mat-icon></span>
            <div class="tx"><b>Listening…</b><small>waiting for the next event</small></div>
          } @else {
            <span class="tile mod"><mat-icon class="fill">{{ MOD[s.item.k].icon }}</mat-icon></span>
            <div class="tx"><b class="mono">{{ s.item.id }}</b><small>{{ s.item.m }} · {{ s.item.amt }}</small></div>
          }
        </div>

        <!-- intake → orchestrator -->
        <div class="conn c0"><span class="ln h arrow" [class.on]="!idle"></span></div>

        <!-- 2 · SUTRADHAR -->
        <div class="box hub sutra" [class.active]="running">
          <span class="tile"><mat-icon class="fill">{{ A['SUTRADHAR'].icon }}</mat-icon></span>
          <b>SUTRADHAR</b>
          <small>Orchestrator</small>
          <span class="mini">{{ A['SUTRADHAR'].tool }}</span>
        </div>

        <!-- fan-out bus (orchestrator → 3 rows) -->
        @for (row of ROWS; track $index; let r = $index) {
          <div class="bus bin" [style.grid-row]="r + 2">
            @if (r === 1) { <span class="ln h lead" [class.on]="running">@if (running) { <i class="pulse"></i> }</span> }
            @if (r > 0) { <span class="ln v up" [class.on]="running"></span> }
            @if (r < 2) { <span class="ln v dn" [class.on]="running"></span> }
            <span class="ln h stub arrow" [class.on]="rowRun(s, r)"></span>
          </div>

          <!-- 3 · specialists -->
          @for (id of row; track id; let j = $index) {
            @let st = s.checks[id].st;
            <div [class]="'box agent st-' + st" [style.grid-row]="r + 2" [style.grid-column]="j + 5"
                 [style.--dur]="s.checks[id].dur + 'ms'" [matTooltip]="A[id].role + ' · ' + A[id].tool">
              <span class="tile"><mat-icon class="fill">{{ A[id].icon }}</mat-icon></span>
              <div class="tx"><b>{{ id }}</b><small>{{ PLAIN[id] }}</small></div>
              @if (st === 'done') { <mat-icon class="badge ok fill">check_circle</mat-icon> }
              @if (st === 'warn') { <mat-icon class="badge wn fill">warning</mat-icon> }
              <span class="prog"><i></i></span>
            </div>
          }

          <!-- fan-in bus (3 rows → TULA) -->
          <div class="bus bout" [style.grid-row]="r + 2">
            <span class="ln h stub" [class.done]="rowDone(s, r)" [class.warn]="rowWarn(s, r)"></span>
            @if (r > 0) { <span class="ln v up" [class.done]="allIn"></span> }
            @if (r < 2) { <span class="ln v dn" [class.done]="allIn"></span> }
            @if (r === 1) { <span class="ln h lead arrow" [class.on]="allIn && !scored">@if (allIn && !scored) { <i class="pulse"></i> }</span> }
          </div>

          <!-- exit bus (TULA → lane) -->
          <div class="bus bex" [style.grid-row]="r + 2">
            @if (r === 1) { <span class="ln h lead" [class.lane]="scored"></span> }
            @if (r > 0) { <span class="ln v up" [class.lane]="scored && crossed(k, r - 1)"></span> }
            @if (r < 2) { <span class="ln v dn" [class.lane]="scored && crossed(k, r)"></span> }
            <span class="ln h stub arrow" [class.lane]="scored && k === r">@if (scored && k === r) { <i class="pulse once"></i> }</span>
          </div>

          <!-- 5 · exit lanes -->
          @let L = EXIT[r];
          <div class="lane-pill" [style.grid-row]="r + 2" [style.--c]="LANE[L.lane]"
               [class.chosen]="scored && s.lane === L.lane" [class.dim]="scored && s.lane !== L.lane">
            <span class="dot"></span>
            <div class="tx"><b>{{ L.label }}</b><small>{{ L.sub }}</small></div>
          </div>
        }

        <!-- 4 · TULA -->
        <div class="box hub tula" [class.scored]="scored" [style.--c]="scored ? laneC : 'var(--g-blue)'">
          <span class="tile"><mat-icon class="fill">{{ A['TULA'].icon }}</mat-icon></span>
          <b>TULA</b>
          @if (scored) {
            <span class="score">{{ s.verdict }}</span>
            <small>risk score · out of 100</small>
          } @else if (!idle) {
            <mat-icon class="spin">progress_activity</mat-icon>
            <small>{{ allIn ? 'scoring…' : 'waiting for checks' }}</small>
          } @else {
            <small>Verdict + score</small>
          }
        </div>
      </div>

      <div class="note">
        @if (s.warnAgent && s.checks[s.warnAgent].st === 'warn') {
          <span class="warn" [style.--c]="laneC">
            <mat-icon class="fill">warning</mat-icon><b>{{ s.warnAgent }}</b><span class="role">{{ PLAIN[s.warnAgent] }}</span>{{ s.warnMsg }}
          </span>
        } @else if (idle) {
          <span class="clear"><mat-icon class="sn-spin">progress_activity</mat-icon>Bay clear · next event loading…</span>
        } @else if (scored) {
          <span class="clear">Routed to the <b [style.color]="laneC">{{ s.lane }}</b> lane</span>
        } @else {
          <span class="clear">SUTRADHAR dispatched 9 specialists · TULA scores when they finish</span>
        }
      </div>
    }
  `,
  styles: `
    :host { display: block; position: relative; container-type: inline-size; }

    .flow {
      --cg: 8px; --rg: 10px; --bx: 12px; --line: 1.5px;
      display: grid; align-items: center; column-gap: var(--cg); row-gap: var(--rg);
      grid-template-columns:
        minmax(108px, 150px) 14px minmax(100px, 128px) 22px
        repeat(3, minmax(118px, 1fr))
        22px minmax(92px, 112px) 22px minmax(96px, 120px);
      grid-template-rows: auto repeat(3, minmax(60px, auto));
      max-width: 1320px; margin: 0 auto;
      animation: sn-fade-in .35s var(--sn-ease) backwards;
      transition: opacity .4s var(--sn-ease), transform .4s var(--sn-ease);
    }
    .flow.leaving { opacity: 0; transform: translateX(32px); }
    .flow.is-idle .box, .flow.is-idle .lane-pill { opacity: .65; }

    /* stage labels */
    .stg { grid-row: 1; align-self: end; display: flex; align-items: baseline; gap: 6px; min-width: 0; padding: 0 2px 2px;
      font: 500 11.5px/1.3 var(--sn-font); color: var(--sn-text-2); white-space: nowrap; }
    .stg-n { font: 400 11px var(--sn-mono); color: var(--sn-text-3); overflow: hidden; text-overflow: ellipsis; }

    /* nodes */
    .box { --c: var(--g-blue); position: relative; min-width: 0; border-radius: 10px; background: var(--sn-surface);
      border: 1px solid var(--sn-border); box-shadow: var(--sn-shadow-1); color: var(--sn-text); font-family: var(--sn-font);
      display: flex; align-items: center; gap: 10px; padding: 10px 12px;
      transition: border-color .25s, box-shadow .25s, opacity .3s; }
    .tile { flex: none; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center;
      background: var(--sn-surface-2); color: var(--sn-text-2); transition: color .25s, background .25s; }
    .tile .mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .tile.mod { color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }
    .tx { display: flex; flex-direction: column; gap: 2px; min-width: 0; line-height: 1.25; }
    .tx b { font: 600 12px/1.2 var(--sn-font-display); letter-spacing: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tx b.mono { font-family: var(--sn-mono); font-size: 12px; letter-spacing: 0; }
    .tx small { font-size: 11.5px; color: var(--sn-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .event { grid-column: 1; grid-row: 2 / 5; }
    .hub { grid-row: 2 / 5; flex-direction: column; justify-content: center; gap: 3px; text-align: center; padding: 14px 10px; }
    .hub .tile { margin-bottom: 3px; }
    .hub b { font: 600 12.5px/1.2 var(--sn-font-display); letter-spacing: .03em; }
    .hub small { font-size: 11.5px; color: var(--sn-text-2); }
    .hub .mini { font: 400 10.5px/1.3 var(--sn-mono); color: var(--sn-text-3); }
    .sutra { grid-column: 3; }
    .sutra.active { border-color: var(--g-blue); box-shadow: 0 0 0 3px color-mix(in srgb, var(--g-blue) 14%, transparent), var(--sn-shadow-1); }
    .sutra.active .tile { color: var(--g-blue); background: color-mix(in srgb, var(--g-blue) 10%, transparent); }

    .tula { grid-column: 9; }
    .tula .score { font: 600 24px/1.1 var(--sn-font-display); letter-spacing: -.02em; color: var(--c); animation: sn-scale-in .35s var(--sn-ease-emph) both; }
    .tula .spin { color: var(--sn-text-3); font-size: 18px; width: 18px; height: 18px; animation: sn-spin 1s linear infinite; }
    .tula.scored { border-color: color-mix(in srgb, var(--c) 55%, var(--sn-border)); }
    .tula.scored .tile { color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }

    /* specialists */
    .agent { padding: 8px 18px 8px 8px; gap: 7px; align-self: stretch; overflow: hidden; }
    .agent .tile { width: 24px; height: 24px; }
    .agent .tile .mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .agent .tx { flex: 1; }
    .badge { position: absolute; top: 6px; right: 6px; font-size: 14px; width: 14px; height: 14px; animation: sn-scale-in .25s var(--sn-ease-emph) both; }
    .badge.ok { color: var(--g-green); }
    .badge.wn { color: var(--lane); }
    .st-idle .tx b { color: var(--sn-text-2); }
    .st-run { border-color: var(--g-blue); box-shadow: 0 0 0 3px color-mix(in srgb, var(--g-blue) 14%, transparent), var(--sn-shadow-1); }
    .st-run .tile { color: var(--g-blue); background: color-mix(in srgb, var(--g-blue) 10%, transparent); }
    .st-warn { border-color: color-mix(in srgb, var(--lane) 60%, var(--sn-border)); background: color-mix(in srgb, var(--lane) 5%, var(--sn-surface)); }
    .st-warn .tile { color: var(--lane); background: color-mix(in srgb, var(--lane) 12%, transparent); }
    .prog { position: absolute; left: 10px; right: 10px; bottom: 4px; height: 2px; border-radius: 2px; overflow: hidden; opacity: 0; }
    .prog i { display: block; height: 100%; width: 100%; border-radius: inherit; background: var(--g-blue); transform-origin: left; transform: scaleX(0); }
    .st-run .prog { opacity: 1; background: var(--sn-surface-3); }
    .st-run .prog i { animation: sn-grow var(--dur) linear forwards; }

    /* exit lanes */
    .lane-pill { --c: var(--g-green); grid-column: 11; min-width: 0; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 10px;
      border-radius: 10px; border: 1px solid var(--sn-border); background: var(--sn-surface); box-shadow: var(--sn-shadow-1);
      transition: opacity .3s, border-color .3s, background .3s; }
    .lane-pill .dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    .lane-pill .tx b { font-size: 12px; }
    .lane-pill .tx small { font-size: 11px; }
    .lane-pill.dim { opacity: .45; }
    .lane-pill.chosen { border-color: color-mix(in srgb, var(--c) 55%, var(--sn-border)); background: color-mix(in srgb, var(--c) 6%, var(--sn-surface));
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 12%, transparent); animation: sn-scale-in .3s var(--sn-ease-emph) both; }
    .lane-pill.chosen .dot { box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 20%, transparent); }

    /* connectors — straight / orthogonal only */
    .conn, .bus { position: relative; align-self: stretch; }
    .c0 { grid-column: 2; grid-row: 2 / 5; }
    .bin { grid-column: 4; }
    .bout { grid-column: 8; }
    .bex { grid-column: 10; }
    .ln { position: absolute; display: block; color: var(--sn-border-strong); background: currentColor; transition: color .3s; }
    .ln.h { height: var(--line); top: calc(50% - var(--line) / 2); }
    .ln.v { width: var(--line); }
    .ln.on { color: var(--g-blue); }
    .ln.done { color: var(--sn-text-3); }
    .ln.warn { color: var(--lane); }
    .ln.lane { color: var(--lane); }
    .ln.arrow::after { content: ''; position: absolute; right: -1px; top: 50%; transform: translateY(-50%);
      border-left: 6px solid currentColor; border-top: 4px solid transparent; border-bottom: 4px solid transparent; }

    .c0 .ln { left: calc(-1 * var(--cg)); right: calc(-1 * var(--cg)); }

    /* left-anchored bracket (fan-out): vertical at x = --bx */
    .bin .lead, .bex .lead { left: calc(-1 * var(--cg)); width: calc(var(--cg) + var(--bx)); }
    .bin .stub, .bex .stub { left: var(--bx); right: calc(-1 * var(--cg)); }
    .bin .v, .bex .v { left: calc(var(--bx) - var(--line) / 2); }
    /* right-anchored bracket (fan-in): vertical at right = --bx */
    .bout .stub { left: calc(-1 * var(--cg)); right: var(--bx); }
    .bout .lead { right: calc(-1 * var(--cg)); width: calc(var(--cg) + var(--bx)); }
    .bout .v { right: calc(var(--bx) - var(--line) / 2); }

    .v.up { top: calc(-1 * var(--rg) / 2); height: calc(50% + var(--rg) / 2 + var(--line) / 2); }
    .v.dn { top: calc(50% - var(--line) / 2); height: calc(50% + var(--rg) / 2 + var(--line) / 2); }

    .pulse { position: absolute; top: 50%; left: 0; width: 6px; height: 6px; margin-top: -3px; border-radius: 50%;
      background: currentColor; box-shadow: 0 0 0 2px var(--sn-surface); animation: flow-x .9s linear infinite; }
    .pulse.once { animation: flow-x .45s var(--sn-ease) both; }
    @keyframes flow-x { from { left: 0; } to { left: calc(100% - 6px); } }

    /* footnote under the flow */
    .note { display: flex; justify-content: center; min-height: 28px; margin-top: 12px; }
    .warn, .clear { display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; font-size: 12px; color: var(--sn-text-2);
      animation: sn-fade-up .3s var(--sn-ease-emph) both; }
    .warn { --c: var(--g-red); height: 28px; padding: 0 10px; border-radius: var(--sn-r-sm);
      background: color-mix(in srgb, var(--c) 6%, var(--sn-surface)); border: 1px solid color-mix(in srgb, var(--c) 30%, var(--sn-border)); }
    .warn .mat-icon { font-size: 15px; width: 15px; height: 15px; color: var(--c); flex: none; }
    .warn b { font-family: var(--sn-mono); color: var(--c); font-weight: 600; }
    .warn .role { color: var(--sn-text-3); }
    .warn .role::after { content: '·'; margin-left: 6px; }
    .clear .mat-icon { font-size: 14px; width: 14px; height: 14px; color: var(--sn-text-3); }
    .clear b { font-weight: 600; text-transform: capitalize; }

    @container (max-width: 1040px) {
      .flow { --cg: 6px; grid-template-columns: minmax(112px, 140px) 14px minmax(104px, 124px) 24px repeat(3, minmax(0, 1fr)) 24px minmax(92px, 108px) 24px minmax(96px, 116px); }
      .hub .mini { display: none; }
    }
  `,
})
export class OrchestrationComponent {
  readonly stage = input<Stage | null>(null);
  protected readonly stages = computed(() => [this.stage() ?? IDLE]);

  protected readonly IDLE = IDLE;
  protected readonly ROWS = ROWS;
  protected readonly EXIT = EXIT_LANES;
  protected readonly PLAIN = PLAIN;
  protected readonly A = AGENTS;
  protected readonly MOD = MODULES;
  protected readonly LANE = LANE_COLOR;

  protected anyRun(s: Stage) { return SCREEN_AGENTS.some((a) => s.checks[a].st === 'run'); }
  protected allDone(s: Stage) { return SCREEN_AGENTS.every((a) => s.checks[a].st === 'done' || s.checks[a].st === 'warn'); }
  protected doneCount(s: Stage) { return SCREEN_AGENTS.filter((a) => s.checks[a].st === 'done' || s.checks[a].st === 'warn').length; }
  protected rowRun(s: Stage, r: number) { return ROWS[r].some((a) => s.checks[a].st === 'run'); }
  protected rowDone(s: Stage, r: number) { return ROWS[r].every((a) => s.checks[a].st === 'done' || s.checks[a].st === 'warn'); }
  protected rowWarn(s: Stage, r: number) { return ROWS[r].some((a) => s.checks[a].st === 'warn'); }
  protected laneIndex(l: Lane) { return l === 'green' ? 0 : l === 'amber' ? 1 : 2; }
  /** Does the exit route from the middle row to lane row `k` pass between rows a and a + 1? */
  protected crossed(k: number, a: number) { return Math.min(1, k) <= a && a + 1 <= Math.max(1, k); }
}
