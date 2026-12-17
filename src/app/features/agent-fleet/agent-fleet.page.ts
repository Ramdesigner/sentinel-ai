import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { SnModal } from '../../shared/modal';
import { barOption } from '../../shared/charts/chart';
import { AgentCard, AgentLive } from './agent-card.component';
import { WorkflowMesh } from './workflow-mesh.component';
import { AUTONOMY_LEVELS, FLEET, MESH_AGENTS, WORKFLOWS, autonomyColor } from './agents.data';

/** Agent Fleet — original `Tv` (embeds the workflow mesh `Sv`). */
@Component({
  selector: 'sn-agent-fleet-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal, AgentCard, WorkflowMesh],
  template: `
    <div class="sn-page">
      <sn-page-header icon="smart_toy" [color]="green" title="Agent Fleet"
        subtitle="Every agent's autonomy, health and live activity" [badge]="fleet.length + ' agents'" [badgeColor]="grey" />

      <div class="sn-kpis">
        <sn-stat class="sn-enter" style="--i:0" label="Agents in the fleet" [value]="fleet.length" icon="groups" [color]="blue" sub="all active" />
        <sn-stat class="sn-enter" style="--i:1" label="Tool calls today" [value]="totalCalls()" icon="build_circle" [color]="green" sub="live" />
        <sn-stat class="sn-enter" style="--i:2" label="Avg tool latency" [value]="avgMs()" suffix=" ms" icon="speed" [color]="purple" sub="live" />
        <sn-stat class="sn-enter" style="--i:3" label="L4 autonomous" [value]="gradeCount('L4')" icon="verified" [color]="green"
          [sub]="gradeCount('L3') + ' supervised · ' + gradeCount('L2') + ' assisted'" />
      </div>

      <sn-section-title icon="badge" title="The roster" [color]="grey" [count]="visible().length">
        @for (lv of levels; track lv.grade) {
          <button class="lv" [class.on]="filter() === lv.grade.slice(0, 2)" (click)="toggle(lv.grade.slice(0, 2))" [matTooltip]="lv.text">
            <span class="sn-dot" [style.--c]="gradeColor(lv.grade)"></span>{{ lv.grade.slice(0, 2) }}<span class="lv-n sn-num">{{ gradeCount(lv.grade.slice(0, 2)) }}</span>
          </button>
        }
      </sn-section-title>
      <div class="roster block">
        @for (a of visible(); track a.id) {
          <sn-agent-card class="sn-enter" [style.--i]="$index" [agent]="a" [live]="live()[a.id]"
            (click)="openAgent(a.id)" (keydown.enter)="openAgent(a.id)" />
        }
      </div>

      <sn-workflow-mesh class="block sn-enter" style="display:block" (pick)="openAgent($event)" />

      <!-- Agent profile popup -->
      @if (selAgent(); as a) {
        @let s = live()[a.id];
        <sn-modal [open]="true" (close)="selId.set(null)" [icon]="a.icon" [color]="a.color" [title]="a.id + ' · ' + a.hi"
          [subtitle]="a.role + ' · ' + a.model" [width]="980">
          <div modal-badges>
            <span class="sn-chip sn-chip--sm" [style.--c]="gradeColor(a.grade)"><mat-icon>{{ gradeIcon(a.grade) }}</mat-icon>{{ gradeLabel(a.grade) }}</span>
            <span class="sn-chip sn-chip--sm sn-chip--outline"><span class="sn-dot sn-dot--pulse" [style.--c]="green"></span>Active</span>
          </div>

          <div class="pm-stats">
            <div class="pm-stat"><span class="pm-l">Autonomy</span><span class="pm-v" [style.color]="gradeColor(a.grade)">{{ a.grade.slice(0, 2) }}</span><span class="pm-s">{{ gradeHint(a.grade) }}</span></div>
            <div class="pm-stat"><span class="pm-l">Tool latency</span><span class="pm-v">{{ s.ms }}<small> ms</small></span><span class="pm-s">average per call · live</span></div>
            <div class="pm-stat"><span class="pm-l">Tool calls today</span><span class="pm-v">{{ s.n.toLocaleString('en-IN') }}</span><span class="pm-s">through the governed registry</span></div>
            <div class="pm-stat"><span class="pm-l">Tools</span><span class="pm-v">{{ toolsOf(a.tool).length }}</span><span class="pm-s">registered for this agent</span></div>
          </div>

          <div class="pm-grid">
            <div class="sn-card pm-card">
              <div class="sn-card__head"><span class="sn-card__title">Tool-call activity</span><span class="sn-faint sn-xs">last 14 samples · % of busiest · updates live</span></div>
              <sn-chart [options]="activityOpts()" [height]="200" />
            </div>
            <div class="sn-card pm-card">
              <div class="sn-card__head"><span class="sn-card__title">What it does</span></div>
              <p class="pm-p">{{ a.d }}</p>
              <dl class="pm-dl">
                <dt>Role</dt><dd>{{ a.role }}</dd>
                <dt>Model</dt><dd>{{ a.model }}</dd>
                <dt>Tools</dt>
                <dd class="pm-tools">@for (t of toolsOf(a.tool); track t) { <span class="tool-chip sn-mono">{{ t }}</span> }</dd>
              </dl>
            </div>
          </div>

          <div class="pm-grid pm-grid--2">
            <div class="sn-card pm-card">
              <div class="sn-card__head"><span class="sn-card__title">Workflows it runs in</span><span class="sn-chip sn-chip--sm sn-chip--outline">{{ selWorkflows().length }}</span></div>
              @if (selWorkflows().length) {
                <ul class="pm-list">
                  @for (w of selWorkflows(); track w.key) {
                    <li><span class="sn-avatar-icon xs" [style.--c]="w.color"><mat-icon class="fill">{{ w.icon }}</mat-icon></span>{{ wfLabel(w.l) }}</li>
                  }
                </ul>
              } @else {
                <p class="pm-p pm-p--muted">Not part of a module workflow mesh — works on gated cases only.</p>
              }
            </div>
            <div class="sn-card pm-card pm-action" [style.--c]="gradeColor(a.grade)">
              <span class="pm-action-ic"><mat-icon class="fill">{{ gradeIcon(a.grade) }}</mat-icon></span>
              <div>
                <div class="sn-label">{{ selFind() ? 'In the live case (ALT-2401) it reported' : 'How far it may act alone' }}</div>
                <div class="pm-action-t">{{ selFind() || gradeHint(a.grade) }}</div>
                <p class="pm-action-p">@if (selFind()) { {{ gradeLabel(a.grade) }} — {{ gradeHint(a.grade).toLowerCase() }}. } Every action is signed and chain-anchored.</p>
              </div>
            </div>
          </div>

          <div modal-footer>
            <button class="sn-btn" (click)="selId.set(null)">Close</button>
            <button class="sn-btn" [disabled]="selIdx() <= 0" (click)="step(-1)"><mat-icon>chevron_left</mat-icon>Previous</button>
            <button class="sn-btn" [disabled]="selIdx() >= visible().length - 1" (click)="step(1)">Next<mat-icon>chevron_right</mat-icon></button>
          </div>
        </sn-modal>
      }
    </div>
  `,
  styles: `
    .block { margin-bottom: 16px; }
    .tool-chip { display: inline-flex; align-items: center; height: 20px; padding: 0 6px; border-radius: 5px; font-size: 10.5px; background: var(--sn-surface); border: 1px solid var(--sn-border); color: var(--sn-text-2); }
    .lv { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 9px; border-radius: var(--sn-r-sm); border: 1px solid var(--sn-border); background: var(--sn-surface); cursor: pointer; font: 500 12px var(--sn-font); color: var(--sn-text-2); transition: background .15s, border-color .15s; }
    .lv:hover { background: var(--sn-hover); }
    .lv.on { border-color: var(--sn-ink); box-shadow: 0 0 0 1px var(--sn-ink) inset; color: var(--sn-text); }
    .lv-n { color: var(--sn-text-3); }
    .roster { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }

    /* ── Agent popup (structure follows the predictive popups) ── */
    .pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1px; background: var(--sn-border); border: 1px solid var(--sn-border); border-radius: 12px; overflow: hidden; margin-bottom: 12px; }
    .pm-stat { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; background: var(--sn-surface); min-width: 0; }
    .pm-l { font-size: 12px; color: var(--sn-text-2); }
    .pm-v { font: 600 24px/1.15 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); font-feature-settings: 'tnum'; }
    .pm-v small { font-size: 13px; font-weight: 500; color: var(--sn-text-2); }
    .pm-s { font-size: 11.5px; color: var(--sn-text-3); }
    .pm-grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 12px; margin-bottom: 12px; }
    .pm-grid--2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); margin-bottom: 0; }
    @media (max-width: 900px) { .pm-grid, .pm-grid--2 { grid-template-columns: 1fr; } }
    .pm-card { box-shadow: none; }
    .pm-p { font-size: 13px; line-height: 1.55; color: var(--sn-text); }
    .pm-p--muted { color: var(--sn-text-2); font-size: 12.5px; }
    .pm-dl { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 8px 12px; margin: 12px 0 0; padding-top: 12px; border-top: 1px solid var(--sn-border); font-size: 12.5px; }
    .pm-dl dt { color: var(--sn-text-3); }
    .pm-dl dd { margin: 0; color: var(--sn-text); min-width: 0; }
    .pm-tools { display: flex; flex-wrap: wrap; gap: 4px; }
    .pm-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .pm-list li { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--sn-text); }
    .pm-action { display: flex; gap: 12px; align-items: flex-start; border-color: color-mix(in srgb, var(--c) 28%, var(--sn-border)); background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); }
    .pm-action-ic { width: 36px; height: 36px; flex: none; border-radius: 10px; display: grid; place-items: center; color: #fff; background: var(--c); }
    .pm-action-ic .mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .pm-action-t { font: 600 14.5px/1.4 var(--sn-font-display); color: var(--sn-text); margin-top: 2px; }
    .pm-action-p { font-size: 12.5px; color: var(--sn-text-2); margin-top: 4px; }
  `,
})
export class AgentFleetPage {
  readonly fleet = FLEET;
  readonly levels = AUTONOMY_LEVELS;
  readonly green = G.green;
  readonly blue = G.blue;
  readonly purple = G.purple;
  readonly grey = G.grey;

  /** null = all, otherwise 'L4' | 'L3' | 'L2' */
  readonly filter = signal<string | null>(null);
  readonly visible = computed(() => {
    const f = this.filter();
    return f ? FLEET.filter((a) => a.grade.startsWith(f)) : FLEET;
  });

  /** Live telemetry per agent — random start, drifts every 1.3 s (original behaviour). */
  readonly live = signal<Record<string, AgentLive>>(
    Object.fromEntries(
      FLEET.map((a) => [
        a.id,
        {
          n: 800 + Math.floor(Math.random() * 11000),
          ms: 120 + Math.floor(Math.random() * 380),
          bars: Array.from({ length: 14 }, () => Math.random()),
        },
      ]),
    ),
  );
  readonly totalCalls = computed(() => Object.values(this.live()).reduce((s, x) => s + x.n, 0));
  readonly avgMs = computed(() => {
    const v = Object.values(this.live());
    return Math.round(v.reduce((s, x) => s + x.ms, 0) / v.length);
  });

  constructor() {
    const id = setInterval(() => {
      this.live.update((prev) => {
        const next = { ...prev };
        for (const k in next) {
          if (Math.random() < 0.55) {
            const r = next[k];
            next[k] = {
              n: r.n + Math.floor(Math.random() * 6),
              ms: Math.max(90, r.ms + Math.floor(Math.random() * 41 - 20)),
              bars: [...r.bars.slice(1), Math.random()],
            };
          }
        }
        return next;
      });
    }, 1300);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  // ── Profile popup ──────────────────────────────────────────────────────────
  readonly selId = signal<string | null>(null);
  readonly selAgent = computed(() => FLEET.find((a) => a.id === this.selId()) ?? null);
  readonly selIdx = computed(() => this.visible().findIndex((a) => a.id === this.selId()));
  readonly selWorkflows = computed(() => {
    const id = this.selId();
    if (!id) return [];
    return id === 'SUTRADHAR' ? WORKFLOWS : WORKFLOWS.filter((w) => w.workers.includes(id) || w.tail.some((t) => t[0] === id));
  });
  readonly selFind = computed(() => MESH_AGENTS.find((a) => a.id === this.selId())?.find ?? '');
  /** Live activity bars for the open agent as a small column chart. */
  readonly activityOpts = computed(() => {
    const id = this.selId();
    const a = this.selAgent();
    const bars = id ? this.live()[id].bars : [];
    const n = bars.length;
    return barOption(
      bars.map((b, i) => ({ label: i === n - 1 ? 'now' : `−${n - 1 - i}`, value: Math.round(b * 100) })),
      a?.color ?? G.blue,
      { suffix: '%', barWidth: '55%', gradient: false },
    );
  });

  openAgent(id: string) {
    this.selId.set(id);
  }
  step(d: number) {
    const v = this.visible();
    const i = this.selIdx() + d;
    if (i >= 0 && i < v.length) this.selId.set(v[i].id);
  }
  /** "P2P · INVOICE SCREENING" → "P2P · Invoice screening" */
  wfLabel(l: string) {
    const [a, b] = l.split(' \xB7 ');
    const head = a === 'P2P' ? a : a.charAt(0) + a.slice(1).toLowerCase();
    return b ? `${head} \xB7 ${b.charAt(0) + b.slice(1).toLowerCase()}` : head;
  }
  toolsOf(tool: string) {
    return String(tool).split(' \xB7 ');
  }
  gradeLabel(g: string) {
    return g.replace(/ (\w)(\w+)/, (_, a: string, b: string) => ' ' + a + b.toLowerCase());
  }
  gradeIcon(g: string) {
    return g.startsWith('L4') ? 'verified' : g.startsWith('L3') ? 'visibility' : 'lightbulb';
  }
  gradeHint(g: string) {
    return g.startsWith('L4') ? 'Acts within a signed policy envelope' : g.startsWith('L3') ? 'Acts with async human review' : 'Only recommends';
  }

  gradeColor(g: string) {
    return autonomyColor(g);
  }
  gradeCount(prefix: string) {
    return FLEET.filter((a) => a.grade.startsWith(prefix)).length;
  }
  toggle(prefix: string) {
    this.filter.update((f) => (f === prefix ? null : prefix));
  }
}
