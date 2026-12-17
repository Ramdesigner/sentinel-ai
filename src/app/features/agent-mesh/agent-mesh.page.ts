import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { SnModal } from '../../shared/modal';
import { AUTONOMY, DESCRIPTION, MESH_AGENTS, TECHNIQUE, autonomyColor } from '../agent-fleet/agents.data';
import { AgentState, MeshGraph, WAVE1, WAVE2 } from './mesh-graph.component';

type Phase = 'PLAN' | 'DISPATCH' | 'MONITOR' | 'SYNTHESIZE' | 'COMPLETE';
interface BusMsg { who: string; c: string; msg: string; id: number }
interface LogLine { text: string; id: number }
/** Everything said during a run (log + bus), kept whole for the agent popup. */
interface HistLine { kind: 'log' | 'bus'; who: string; c: string; text: string; t: string; id: number }

const PHASES: { id: Phase; icon: string }[] = [
  { id: 'PLAN', icon: 'psychology' },
  { id: 'DISPATCH', icon: 'call_split' },
  { id: 'MONITOR', icon: 'monitoring' },
  { id: 'SYNTHESIZE', icon: 'merge' },
  { id: 'COMPLETE', icon: 'task_alt' },
];
const color = (id: string) => MESH_AGENTS.find((a) => a.id === id)!.color;

/** Agent Mesh — original `uv`: SUTRADHAR decomposes ALT-2401 and orchestrates the fleet live. */
@Component({
  selector: 'sn-agent-mesh-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal, MeshGraph],
  template: `
    <div class="sn-page">
      <sn-page-header icon="lan" [color]="blue" title="Agent Mesh"
        subtitle="Live orchestration of case ALT-2401">
        <span class="sn-chip" [style.--c]="phase() === 'COMPLETE' ? green : blue">
          <span class="sn-dot" [class.sn-dot--pulse]="phase() !== 'COMPLETE'" [style.--c]="phase() === 'COMPLETE' ? green : blue"></span>
          {{ active() }} working · {{ done() }}/10 reported{{ spawned() ? ' · +1 spawned' : '' }}
        </span>
        <span class="sn-chip sn-chip--outline sn-mono"><mat-icon>timer</mat-icon>T+{{ clock() }}</span>
        <button class="sn-btn sn-btn--filled" (click)="replay()"><mat-icon>replay</mat-icon>Replay</button>
      </sn-page-header>

      <div class="top block">
        <!-- Orchestrator -->
        <div class="sn-card orch">
          <div class="orch-head">
            <span class="sn-avatar-icon" [style.--c]="blue"><mat-icon class="fill">hub</mat-icon></span>
            <div class="sn-spacer">
              <div class="nm">SUTRADHAR <span class="dev">सूत्रधार</span></div>
              <div class="hi">Orchestrator</div>
            </div>
            <span class="ph-chip sn-chip sn-chip--sm" [style.--c]="phase() === 'COMPLETE' ? green : blue">
              <span class="sn-dot" [class.sn-dot--pulse]="phase() !== 'COMPLETE'" [style.--c]="phase() === 'COMPLETE' ? green : blue"></span>{{ phase().charAt(0) + phase().slice(1).toLowerCase() }}
            </span>
          </div>

          <div class="steps">
            @for (p of phases; track p.id; let i = $index) {
              <div class="step" [class.on]="i === phaseIdx()" [class.past]="i < phaseIdx() || phase() === 'COMPLETE'">
                <span class="dot"><mat-icon>{{ i < phaseIdx() || phase() === 'COMPLETE' ? 'check' : p.icon }}</mat-icon></span>
                <span class="lbl">{{ p.id.charAt(0) + p.id.slice(1).toLowerCase() }}</span>
              </div>
            }
          </div>

          <div class="log">
            @for (l of log(); track l.id; let last = $last) {
              <div class="line sn-enter-right" [class.cur]="last"><mat-icon>chevron_right</mat-icon>{{ l.text }}</div>
            }
          </div>

          @if (verdict(); as v) {
            <div class="verdict sn-enter-scale">
              <sn-risk-gauge [score]="v" [size]="60" />
              <div>
                <div><b class="crit">Critical</b> · splitting + fabricated bids + family COI</div>
                <div class="sn-muted">block · freeze ₹2.8 Cr · Sec 143(12) drafted</div>
              </div>
            </div>
          }
        </div>

        <!-- Live graph -->
        <div class="sn-card graph">
          <div class="graph-head">
            <div class="sn-card__title">Dispatch graph</div>
            <div class="sn-card__sub">click an agent for details</div>
          </div>
          <sn-mesh-graph [states]="states()" [phase]="phase()" [din]="din()" [genai]="genai()" (pick)="openAgent($event)" />
        </div>
      </div>

      <!-- Agent bus -->
      <div class="sn-card bus">
        <div class="bus-head">
          <span class="sn-avatar-icon xs" [style.--c]="indigo"><mat-icon class="fill">swap_calls</mat-icon></span>
          <span class="sn-card__title">Agent bus</span>
        </div>
        <div class="sn-console msgs">
          @for (m of bus(); track m.id; let i = $index) {
            <div class="msg sn-enter-right" [class.old]="i < bus().length - 4">
              <span class="who" [style.color]="m.c">[{{ m.who }}]</span> {{ m.msg }}
            </div>
          } @empty {
            <div class="sn-faint">— bus idle · dispatch pending —</div>
          }
        </div>
      </div>

      <!-- Agent detail popup -->
      @if (selAgent(); as a) {
        @let s = st(a.id);
        <sn-modal [open]="true" (close)="sel.set(-1)" [icon]="a.icon" [color]="a.color" [title]="a.id + ' · ' + a.hi"
          [subtitle]="a.role + ' · ' + stageOf(a.id) + ' · tool ' + a.tool" [width]="960">
          <div modal-badges>
            <span class="sn-chip sn-chip--sm" [style.--c]="stateColor(s)"><mat-icon>{{ stateIcon(s) }}</mat-icon>{{ stateLabel(s) }}</span>
            <span class="sn-chip sn-chip--sm" [style.--c]="autonomyColor(autonomy[a.id])">{{ gradeLabel(autonomy[a.id]) }}</span>
          </div>

          <div class="pm-stats">
            <div class="pm-stat"><span class="pm-l">Status</span><span class="pm-v" [style.color]="stateColor(s)">{{ stateLabel(s) }}</span><span class="pm-s">in this replay of ALT-2401</span></div>
            <div class="pm-stat"><span class="pm-l">Stage</span><span class="pm-v">{{ stageOf(a.id) }}</span><span class="pm-s">{{ stageHint(a.id) }}</span></div>
            <div class="pm-stat"><span class="pm-l">Run time</span><span class="pm-v">{{ (a.dur / 1000).toFixed(1) }}<small> s</small></span><span class="pm-s">from dispatch to report</span></div>
          </div>

          <div class="pm-grid">
            <div class="sn-card pm-card">
              <div class="sn-card__head"><span class="sn-card__title">What it does</span></div>
              <p class="pm-p">{{ description[a.id] }}</p>
              <dl class="pm-dl">
                <dt>Role</dt><dd>{{ a.role }}</dd>
                <dt>Tool</dt><dd class="sn-mono">{{ a.tool }}</dd>
                <dt>Model</dt><dd>{{ technique[a.id] }}</dd>
                <dt>Autonomy</dt><dd>{{ gradeLabel(autonomy[a.id]) }} · {{ gradeHint(autonomy[a.id]) }}</dd>
              </dl>
            </div>
            <div class="sn-card pm-card pm-find" [class.on]="s === 'done'" [style.--c]="stateColor(s)">
              <div class="sn-card__head"><span class="sn-card__title">What it reported</span></div>
              @if (s === 'done') {
                <div class="pm-find-row"><span class="pm-find-ic"><mat-icon>check</mat-icon></span><p class="pm-find-t">{{ a.find }}</p></div>
              } @else if (s === 'working') {
                <p class="pm-p pm-p--muted">Working now — the finding appears here as soon as {{ a.id }} reports on the bus.</p>
                <div class="pm-bar"><i [style.animation-duration.ms]="a.dur"></i></div>
              } @else {
                <p class="pm-p pm-p--muted">Standby — {{ a.id }} has not been dispatched yet in this run. {{ stageHint(a.id) }}.</p>
              }
            </div>
          </div>

          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Log for {{ a.id }}</span><span class="sn-chip sn-chip--sm sn-chip--outline">{{ selLog().length }}</span></div>
            @if (selLog().length) {
              <ul class="pm-log">
                @for (l of selLog(); track l.id) {
                  <li>
                    <span class="pm-t sn-mono">T+{{ l.t }}</span>
                    <span class="pm-who sn-mono" [style.color]="l.c">{{ l.kind === 'bus' ? '[' + l.who + ']' : 'SUTRADHAR' }}</span>
                    <span class="pm-msg">{{ l.text }}</span>
                  </li>
                }
              </ul>
            } @else {
              <p class="pm-p pm-p--muted">Nothing logged for {{ a.id }} yet — press Replay or wait for its wave.</p>
            }
          </div>

          <div modal-footer>
            <button class="sn-btn" (click)="sel.set(-1)">Close</button>
            <button class="sn-btn" [disabled]="sel() <= 0" (click)="sel.set(sel() - 1)"><mat-icon>chevron_left</mat-icon>Previous</button>
            <button class="sn-btn" [disabled]="sel() >= agents.length - 1" (click)="sel.set(sel() + 1)">Next<mat-icon>chevron_right</mat-icon></button>
          </div>
        </sn-modal>
      }
    </div>
  `,
  styleUrl: './agent-mesh.page.scss',
})
export class AgentMeshPage {
  readonly agents = MESH_AGENTS;
  readonly phases = PHASES;
  readonly blue = G.blue;
  readonly green = G.green;
  readonly indigo = G.indigo;

  readonly phase = signal<Phase>('PLAN');
  readonly log = signal<LogLine[]>([]);
  readonly states = signal<Record<string, AgentState>>({});
  readonly bus = signal<BusMsg[]>([]);
  readonly spawned = signal(false);
  readonly verdict = signal<number | null>(null);
  readonly din = signal(false);
  readonly genai = signal<'off' | 'working' | 'done'>('off');
  private readonly elapsed = signal(0);
  private readonly history = signal<HistLine[]>([]);

  // popup
  readonly autonomy = AUTONOMY;
  readonly description = DESCRIPTION;
  readonly technique = TECHNIQUE;
  readonly autonomyColor = autonomyColor;
  readonly sel = signal(-1);
  readonly selAgent = computed(() => (this.sel() >= 0 ? MESH_AGENTS[this.sel()] : null));
  readonly selLog = computed(() => {
    const a = this.selAgent();
    if (!a) return [];
    const re = new RegExp('\\b' + a.id + '\\b');
    return this.history().filter((l) => (l.kind === 'bus' ? l.who.split('→').includes(a.id) : re.test(l.text)));
  });

  readonly active = computed(() => Object.values(this.states()).filter((s) => s === 'working').length);
  readonly done = computed(() => Object.values(this.states()).filter((s) => s === 'done').length);
  readonly phaseIdx = computed(() => PHASES.findIndex((p) => p.id === this.phase()));
  readonly clock = computed(() => {
    const s = Math.floor(this.elapsed() / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  });

  private timers: ReturnType<typeof setTimeout>[] = [];
  private tick?: ReturnType<typeof setInterval>;
  private seq = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
    this.run();
  }

  st(id: string): AgentState {
    return this.states()[id] || 'idle';
  }

  replay() {
    this.run();
  }

  openAgent(id: string) {
    this.sel.set(MESH_AGENTS.findIndex((a) => a.id === id));
  }
  stageOf(id: string) {
    return WAVE1.includes(id) ? 'Wave 1' : WAVE2.includes(id) ? 'Wave 2' : id === 'PRAGYA' ? 'Synthesis' : 'Scoring';
  }
  stageHint(id: string) {
    return WAVE1.includes(id)
      ? 'Dispatched first, in parallel with 3 others'
      : WAVE2.includes(id)
        ? 'Elevated once wave 1 surfaces evidence'
        : id === 'PRAGYA'
          ? 'Runs once every wave has reported'
          : 'Runs last, after the case narrative';
  }
  stateLabel(s: AgentState) {
    return s === 'idle' ? 'Standby' : s === 'working' ? 'Working' : 'Reported';
  }
  stateIcon(s: AgentState) {
    return s === 'idle' ? 'radio_button_unchecked' : s === 'working' ? 'progress_activity' : 'check_circle';
  }
  stateColor(s: AgentState) {
    return s === 'idle' ? G.grey : s === 'working' ? G.blue : G.green;
  }
  /** "L4 AUTONOMOUS" → "L4 Autonomous" */
  gradeLabel(g: string) {
    return g.replace(/ (\w)(\w+)/, (_, a: string, b: string) => ' ' + a + b.toLowerCase());
  }
  gradeHint(g: string) {
    return g.startsWith('L4') ? 'acts within a signed policy envelope' : g.startsWith('L3') ? 'acts with async human review' : 'only recommends';
  }

  private stop() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    clearInterval(this.tick);
  }
  private at(ms: number, fn: () => void) {
    this.timers.push(setTimeout(fn, ms));
  }
  private say(text: string) {
    this.log.update((l) => [...l.slice(-5), { text, id: ++this.seq }]);
    this.history.update((h) => [...h, { kind: 'log', who: 'SUTRADHAR', c: G.blue, text, t: this.clock(), id: this.seq }]);
  }
  private post(who: string, c: string, msg: string) {
    this.bus.update((b) => [...b.slice(-11), { who, c, msg, id: ++this.seq }]);
    this.history.update((h) => [...h, { kind: 'bus', who, c, text: msg, t: this.clock(), id: this.seq }]);
  }
  private set(id: string, s: AgentState) {
    this.states.update((m) => ({ ...m, [id]: s }));
  }

  /** Same script and timings as the original. */
  private run() {
    this.stop();
    this.phase.set('PLAN');
    this.log.set([]);
    this.states.set({});
    this.bus.set([]);
    this.history.set([]);
    this.spawned.set(false);
    this.verdict.set(null);
    this.din.set(false);
    this.genai.set('off');
    this.elapsed.set(0);
    const t0 = performance.now();
    this.tick = setInterval(() => {
      if (this.phase() !== 'COMPLETE') this.elapsed.set(performance.now() - t0);
    }, 250);

    this.at(300, () => this.say('Alert ALT-2401 received · Prism Infra Solutions · ₹2.8 Cr'));
    this.at(1100, () => this.say('Decomposing into 10 investigation tasks…'));
    this.at(1900, () => {
      this.say('Dispatching wave 1 — 4 agents in parallel');
      this.phase.set('DISPATCH');
    });
    this.at(2400, () => {
      this.phase.set('MONITOR');
      WAVE1.forEach((id, i) => this.at(i * 260, () => this.set(id, 'working')));
    });
    MESH_AGENTS.filter((a) => WAVE1.includes(a.id)).forEach((a) =>
      this.at(2600 + a.dur, () => {
        this.set(a.id, 'done');
        this.post(a.id, a.color, a.find);
      }),
    );
    this.at(6300, () => {
      this.din.set(true);
      this.post('KHATA→RISHTA', color('KHATA'), 'DIN 09341276 found — map the family graph');
    });
    this.at(6700, () => this.say('KHATA surfaced a director link · elevating RISHTA + DRISHTI'));
    this.at(7000, () => WAVE2.forEach((id, i) => this.at(i * 300, () => this.set(id, 'working'))));
    MESH_AGENTS.filter((a) => WAVE2.includes(a.id)).forEach((a) =>
      this.at(7300 + a.dur, () => {
        this.set(a.id, 'done');
        this.post(a.id, a.color, a.find);
      }),
    );
    this.at(10200, () => {
      this.spawned.set(true);
      this.genai.set('working');
      this.post('DRISHTI→SUTRADHAR', G.pink, 'synthetic artifacts suspected — requesting GenAI deep-scan');
    });
    this.at(10700, () => this.say('Task spawned at runtime: GENAI-SCAN · authorised ✓'));
    this.at(12400, () => {
      this.genai.set('done');
      this.post('GENAI', G.pink, 'salary slip 96.4% synthetic — diffusion fingerprint, no scanner pattern');
    });
    this.at(12900, () => {
      this.phase.set('SYNTHESIZE');
      this.say('All reports in · handing evidence pack to PRAGYA');
    });
    this.at(13200, () => this.set('PRAGYA', 'working'));
    this.at(16200, () => {
      this.set('PRAGYA', 'done');
      this.post('PRAGYA', MESH_AGENTS[8].color, MESH_AGENTS[8].find);
    });
    this.at(16500, () => this.set('TULA', 'working'));
    this.at(18700, () => {
      this.set('TULA', 'done');
      this.post('TULA', MESH_AGENTS[9].color, MESH_AGENTS[9].find);
      this.verdict.set(91);
      this.elapsed.set(19000);
      this.phase.set('COMPLETE');
      this.say('Case closed in 00:19 · narrative + Sec 143(12) draft ready');
    });
  }
}
