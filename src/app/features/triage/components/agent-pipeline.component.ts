import {
  ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, input, viewChild,
} from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G, remap } from '../../../core/palette';
import { AGENT_ICONS, AGENT_NAMES, AGENT_TOOLS } from '../triage.lib';

/** `a` = index of the agent that wrote the line; `k` = routine step or a finding worth showing. */
export interface LogLine { m: string; c: string; t: string; a?: number; k?: 'step' | 'find' }

interface Row { l: string; c: string; i: number; sp: boolean }

/**
 * "Agent activity" tab: SUTRADHAR orchestration (original P1 step list) + the full agent log.
 * Lives inside the case workspace; the compact stepper above the tabs is the main progress indicator.
 */
@Component({
  selector: 'tri-pipeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card">
      <div class="head">
        <span class="sn-avatar-icon sm orb" [class.live]="running()" [style.--c]="indigo"><mat-icon>hub</mat-icon></span>
        <div class="ht">
          <div class="t">SUTRADHAR <span class="role">· Orchestrator</span></div>
          <div class="s">{{ phase() }} · {{ steps().length }}{{ spawned() ? ' + 1 spawned' : '' }} specialist agents · {{ done().length }} reported</div>
        </div>
      </div>
      <div class="progress"><i [style.width.%]="pct()"></i></div>

      <div class="grid">
        <div class="steps">
          <div class="sn-label cap">Agents, in the order they run</div>
          @for (r of rows(); track r.sp ? 'sp' : r.i) {
            @let live = !r.sp && cur() === r.i;
            @let ok = r.sp ? done().includes(spawnAfter) : done().includes(r.i) || complete();
            <div class="step" [class.live]="live" [class.ok]="ok" [class.sp]="r.sp" [class.idle]="!live && !ok && !r.sp" [style.--c]="r.c">
              <span class="badge">
                @if (r.sp) { <mat-icon>add_circle</mat-icon> }
                @else if (ok) { <mat-icon class="fill">check_circle</mat-icon> }
                @else if (live) { <span class="spin"></span> }
                @else { <mat-icon>{{ icons[r.i] }}</mat-icon> }
              </span>
              <div class="sb">
                <div class="sl sn-ellipsis">{{ r.sp ? 'GenAI deep-scan' : r.l }}</div>
                <div class="st sn-mono sn-ellipsis">{{ r.sp ? 'DRISHTI+' : names[r.i] }} · {{ r.sp ? 'genai.detect' : tools[r.i] }}</div>
              </div>
              @if (live) { <span class="tag">Live</span> }
              @if (r.sp) { <span class="tag tag--sp">Spawned</span> }
            </div>
          }
        </div>

        <div class="logcol">
          <div class="loghead">
            <mat-icon class="xs">terminal</mat-icon>
            <span class="sn-label">Agent log</span>
            <span class="sn-spacer"></span>
            @if (running()) { <span class="sn-dot sn-dot--pulse" [style.--c]="green"></span> }
            <span class="sn-mono cnt">{{ log().length }} lines</span>
          </div>
          <div class="log sn-console" #logEl>
            @for (d of log(); track $index) {
              <div class="ln"><span class="ts">{{ d.t }}</span><i class="lc" [style.background]="rc(d.c)"></i><span class="lm">{{ d.m }}</span></div>
            } @empty {
              <div class="await">
                <mat-icon>hourglass_empty</mat-icon>
                {{ complete() ? 'This case was opened from another screen — re-run to see the live log' : 'Awaiting investigation' }}
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; container: tpipe / inline-size; }
    .head { display: flex; align-items: center; gap: 10px; }
    .orb.live mat-icon { animation: sn-spin 3s linear infinite; }
    .ht { min-width: 0; }
    .t { font: 600 13.5px/1.2 var(--sn-font-display); letter-spacing: -0.01em; color: var(--sn-text); }
    .role { font-weight: 400; color: var(--sn-text-2); }
    .s { font-size: 12px; color: var(--sn-text-3); margin-top: 2px; }
    .progress { height: 3px; background: var(--sn-surface-3); margin: 12px 0 14px; border-radius: 3px; overflow: hidden; }
    .progress i { display: block; height: 100%; background: var(--sn-ink); border-radius: 3px; transition: width .4s var(--sn-ease); }
    .grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 16px; align-items: start; }
    @container tpipe (max-width: 760px) { .grid { grid-template-columns: minmax(0, 1fr); } }
    .cap { margin-bottom: 6px; }
    .steps { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .step { --c: var(--g-blue); display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 8px; border: 1px solid transparent;
      transition: background .25s, border-color .25s, opacity .25s; min-width: 0; }
    .step.idle { opacity: .6; }
    .step.live { background: var(--sn-surface-2); border-color: var(--sn-border); }
    .step.sp { border: 1px dashed var(--sn-border-strong); animation: sn-fade-up .4s var(--sn-ease-emph) both; }
    .badge { width: 20px; height: 20px; flex: none; display: grid; place-items: center; color: var(--sn-text-3); }
    .badge mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .step.ok .badge { color: var(--g-green); animation: sn-scale-in .3s var(--sn-ease-emph); }
    .step.sp .badge { color: var(--g-pink); }
    .spin { width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid var(--sn-surface-3); border-top-color: var(--c); animation: sn-spin .8s linear infinite; }
    .sb { flex: 1; min-width: 0; }
    .sl { font-size: 12.5px; color: var(--sn-text); font-weight: 500; }
    .st { font-size: 10.5px; color: var(--sn-text-3); margin-top: 1px; }
    .tag { flex: none; font: 500 10.5px/1 var(--sn-font); padding: 3px 6px; border-radius: 5px;
      color: var(--c); background: color-mix(in srgb, var(--c) 10%, var(--sn-surface)); }
    .tag--sp { --c: var(--g-pink); }
    .logcol { min-width: 0; display: flex; flex-direction: column; }
    .loghead { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; color: var(--sn-text-3); }
    .cnt { font-size: 10.5px; color: var(--sn-text-3); }
    .log { height: 420px; padding: 8px 10px; font-size: 11px; line-height: 1.6; }
    .ln { display: flex; align-items: baseline; gap: 6px; animation: sn-fade-in .2s var(--sn-ease) both; }
    .ts { color: var(--sn-text-3); flex: none; }
    .lc { width: 5px; height: 5px; border-radius: 50%; flex: none; transform: translateY(-1px); }
    .lm { color: var(--sn-text); word-break: break-word; min-width: 0; }
    .await { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center;
      color: var(--sn-text-3); font: 12px var(--sn-font); padding: 0 16px; }
    .await mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `,
})
export class TriPipeline {
  steps = input<{ l: string; c: string }[]>([]);
  cur = input(-1);
  done = input<number[]>([]);
  spawned = input(false);
  running = input(false);
  complete = input(false);
  log = input<LogLine[]>([]);

  readonly spawnAfter = 5;
  names = AGENT_NAMES;
  tools = AGENT_TOOLS;
  icons = AGENT_ICONS;
  indigo = G.indigo;
  green = G.green;
  rc = remap;
  private logEl = viewChild<ElementRef<HTMLElement>>('logEl');

  rows = computed<Row[]>(() => {
    const r: Row[] = this.steps().map((s, i) => ({ l: s.l, c: remap(s.c), i, sp: false }));
    if (this.spawned()) r.splice(this.spawnAfter + 1, 0, { l: 'GenAI Deep-Scan', c: G.pink, i: -1, sp: true });
    return r;
  });
  phase = computed(() => {
    const c = this.cur();
    if (this.running()) return c < 4 ? 'Wave 1' : c < 8 ? 'Wave 2' : 'Synthesizing';
    return this.complete() ? 'Complete' : 'Ready';
  });
  pct = computed(() => (this.complete() ? 100 : (this.done().length / (this.steps().length || 1)) * 100));

  constructor() {
    afterRenderEffect(() => {
      this.log();
      const el = this.logEl()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
