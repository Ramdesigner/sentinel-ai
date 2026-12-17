import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SN_UI } from '../../shared/ui';
import { G, MODULES } from '../../core/palette';
import { UiState } from '../../core/ui-state.service';
import { TRIAGE_ITEMS } from '../../data/sentinel.data';
import {
  AGENTS, AmberItem, Check, GENERATORS, LANE_COLOR, Lane, MODULE_FILTERS, ModKey, MonEvent, RedItem,
  SCREEN_AGENTS, SEED_AMBER, SEED_RED, Stage,
} from './monitor.data';
import { OrchestrationComponent } from './orchestration.component';
import { Decision, InvestigateTarget, MonitorLanesComponent } from './lanes.component';
import { MonitorEmployeeLensComponent } from './employee-lens.component';
import { WarrantyModule } from '../warranty/warranty.component';
import { CASE_DEFS } from '../warranty/warranty.data';

const ALL_MODS: ModKey[] = ['p2p', 'tne', 'loans', 'insurance'];
type Filter = 'all' | ModKey | 'warranty';

/** Live Monitor — Always-On continuous integrity screening (original `hv`). */
@Component({
  selector: 'sn-monitor-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, OrchestrationComponent, MonitorLanesComponent, MonitorEmployeeLensComponent, WarrantyModule],
  host: { '(window:keydown)': 'onKey($event)' },
  template: `
    <div class="sn-page">
      <sn-page-header icon="monitor_heart" title="Always-On — Continuous Integrity Monitor" [color]="G.blue" badge="Live" [badgeColor]="G.green"
        subtitle="Every event screened as it happens — act on what gets flagged">
        <div class="sn-tabs mode" role="tablist" aria-label="Operating mode">
          <button class="sn-tab active" role="tab" aria-selected="true">
            <span class="sn-dot sn-dot--pulse" [style.--c]="G.green"></span>Always-on
          </button>
          <button class="sn-tab" role="tab" aria-selected="false" (click)="ui.go('command')">
            <mat-icon>play_arrow</mat-icon>On-demand
          </button>
        </div>
      </sn-page-header>

      <!-- toolbar: module filter + G/A/R showcase -->
      <div class="toolbar sn-enter" style="--i: 1">
        <div class="modbar" role="group" aria-label="Filter by module">
          @for (f of FILTERS; track f.key) {
            @let on = filter() === f.key;
            <button class="mb" [class.on]="on" [style.--c]="f.key === 'all' ? 'var(--sn-accent, #ffe600)' : f.color"
                    [attr.aria-pressed]="on" (click)="setFilter(f.key)">
              <mat-icon [class.fill]="on">{{ f.icon }}</mat-icon>
              <span class="mb-l">{{ f.label }}</span>
              <span class="mb-n sn-num">{{ modCounts()[f.key] }}</span>
            </button>
          }
        </div>
        @if (filter() !== 'warranty') {
        <div class="showcase">
          <span class="sn-label">Stage a showcase</span>
          <div class="sn-tabs" role="group" aria-label="Stage a showcase">
            @for (b of SHOWCASE; track b.lane) {
              <button class="sn-tab gar" [class.active]="forced() === b.lane" [attr.aria-pressed]="forced() === b.lane" (click)="force(b.lane)"
                      [matTooltip]="'Route the next event to the ' + b.lane + ' lane (key ' + b.key + ')'">
                <span class="sn-dot" [style.--c]="b.color"></span>{{ b.label }}<kbd class="sn-kbd">{{ b.key }}</kbd>
              </button>
            }
          </div>
        </div>
        }
      </div>

      @if (filter() === 'warranty') {
        <sn-warranty />
      } @else {
      @if (filter() !== 'all') {
        <div class="scope sn-enter"><span class="sn-dot" [style.--c]="scope().color"></span>Showing <b>{{ scope().label }}</b> only · {{ scope().amber }} awaiting a decision · {{ scope().red }} blocked
          <button class="sn-btn sn-btn--sm sn-btn--text" (click)="setFilter('all')">Show all modules</button></div>
      }

      <!-- employee lens: open flags by actor · overnight · email-attachment scan -->
      <sn-monitor-employee-lens class="elens" [module]="modFilter()" (openCase)="investigate($event)" />

      <!-- orchestration bay -->
      <section class="sn-card bay sn-enter" style="--i: 2" [class.live]="!!stage()">
        <div class="bay-head">
          <span class="sn-avatar-icon sm" [style.--c]="G.blue"><mat-icon>hub</mat-icon></span>
          <div class="bay-title">
            <span class="sn-card__title">Orchestration</span>
          </div>
          @if (stage(); as s) {
            @if (s.verdict !== null) {
              <span class="sn-chip status" [style.--c]="stageColor()"><span class="sn-dot" [style.--c]="stageColor()"></span>TULA {{ s.verdict }} → {{ s.lane }} lane</span>
            } @else {
              <span class="sn-chip sn-chip--outline status"><mat-icon class="sn-spin">progress_activity</mat-icon>Rules + ML screening</span>
            }
          }
        </div>

        <div class="intake">
          <span class="intake-l"><mat-icon>move_to_inbox</mat-icon>Next in queue</span>
          <div class="queue">
            @for (q of queue(); track q.id; let i = $index) {
              <span class="qitem" [style.--c]="q.c" [style.opacity]="1 - i * 0.18">
                <span class="sn-dot" [style.--c]="q.c"></span>
                <b class="sn-mono">{{ q.id }}</b><small>{{ q.m }} · {{ q.amt }}</small>
              </span>
            } @empty {
              <span class="listening"><span class="sn-dot sn-dot--pulse" [style.--c]="G.blue"></span>Listening…</span>
            }
          </div>
          <span class="sn-faint sn-small">{{ processed() }} screened this session</span>
        </div>

        <sn-orchestration [stage]="stage()" />
      </section>

      <!-- lanes -->
      <sn-monitor-lanes class="lanes" [cleared]="cleared()" [last]="visibleCleared()" [amber]="visibleAmber()" [red]="visibleRed()"
        [focus]="ui.focusAmber()" [session]="session()" (decide)="decide($event.index, $event.kind)" (investigate)="investigate($event)" />

      }
    </div>

    @if (flash(); as z) {
      <div class="flash-backdrop" (click)="flash.set(null)">
        <div class="flash sn-card" [style.--c]="LANE.red">
          <div class="flash-k"><span class="sn-chip" [style.--c]="LANE.red"><mat-icon class="fill">flag</mat-icon>Red lane — blocked pre-payment</span></div>
          <div class="flash-id sn-mono">{{ z.id }} · {{ z.amt }}</div>
          <div class="flash-why"><b>[{{ z.red[0] }}]</b> {{ z.red[1] }}</div>
          <div class="flash-foot sn-mono"><mat-icon>lock</mat-icon>payout frozen · investigation opened · SMRITI will log the outcome</div>
        </div>
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
    .showcase { display: flex; align-items: center; gap: 8px; }
    .modbar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .mb { --c: var(--sn-accent); display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 8px 0 12px; border-radius: 10px;
      border: 1px solid var(--sn-border); background: var(--sn-surface); color: var(--sn-text-2); font: 500 13px var(--sn-font-display, inherit);
      cursor: pointer; transition: background .15s, border-color .15s, color .15s; }
    .mb mat-icon { font-size: 17px; width: 17px; height: 17px; color: var(--sn-text-3); transition: color .15s; }
    .mb:hover { background: var(--sn-surface-2); border-color: var(--sn-border-strong); color: var(--sn-text); }
    .mb:hover mat-icon { color: var(--c); }
    .mb-n { min-width: 22px; height: 20px; padding: 0 6px; display: grid; place-items: center; border-radius: 6px; font-size: 11.5px; font-weight: 600;
      background: var(--sn-surface-2); color: var(--sn-text-2); }
    .mb.on { color: var(--sn-text); border-color: color-mix(in srgb, var(--c) 55%, transparent); background: color-mix(in srgb, var(--c) 12%, var(--sn-surface)); }
    .mb.on mat-icon { color: var(--c); }
    .mb.on .mb-n { background: var(--c); color: #111; }
    .mb:focus-visible { outline: 2px solid var(--c); outline-offset: 2px; }
    .gar .sn-kbd { padding: 2px 4px; font-size: 10px; margin-left: 2px; }
    .gar.active .sn-kbd { color: var(--sn-text-2); }

    .bay { padding: 0; overflow: hidden; margin-bottom: 12px; transition: box-shadow .4s; }
    .bay.live { box-shadow: var(--sn-shadow-2); }
    .bay-head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--sn-border); flex-wrap: wrap; }
    .bay-title { flex: 1; min-width: 220px; }
    .status { height: 24px; font-size: 11.5px; }
    .status .sn-dot { width: 6px; height: 6px; }
    .intake { display: flex; align-items: center; gap: 12px; padding: 8px 16px; border-bottom: 1px solid var(--sn-border); min-height: 42px; }
    .intake-l { display: inline-flex; align-items: center; gap: 5px; flex: none; font-size: 12px; color: var(--sn-text-2); }
    .intake-l .mat-icon { font-size: 15px; width: 15px; height: 15px; color: var(--sn-text-3); }
    .queue { flex: 1; display: flex; gap: 14px; overflow: hidden; min-width: 0; }
    .qitem { display: inline-flex; align-items: center; gap: 6px; flex: none; font-size: 12px;
      animation: sn-slide-in-right .35s var(--sn-ease-emph) both; transition: opacity .3s; }
    .qitem .sn-dot { width: 6px; height: 6px; }
    .qitem b { font-size: 11.5px; font-weight: 500; color: var(--sn-text); }
    .qitem small { font-size: 11.5px; color: var(--sn-text-3); }
    .listening { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: var(--sn-text-3); }
    .intake > .sn-faint { flex: none; white-space: nowrap; }
    sn-orchestration { padding: 14px 16px 10px; }

    .elens { margin-bottom: 12px; }
    .scope { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; font-size: 12.5px; color: var(--sn-text-2); }
    .scope b { color: var(--sn-text); font-weight: 600; }
    .lanes { margin-bottom: 12px; }

    .flash-backdrop { position: fixed; inset: 0; z-index: 120; display: grid; place-items: center; background: rgba(0, 0, 0, .28);
      backdrop-filter: blur(6px); animation: sn-fade-in .2s ease both; }
    .flash { --c: var(--g-red); width: min(90vw, 520px); padding: 18px 20px; border-radius: var(--sn-r-lg);
      background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); border: 1px solid color-mix(in srgb, var(--c) 35%, var(--sn-border));
      box-shadow: var(--sn-shadow-3); animation: sn-scale-in .3s var(--sn-ease-emph) both; }
    .flash-k { margin-bottom: 12px; }
    .flash-id { font-size: 18px; font-weight: 600; color: var(--sn-text); margin-bottom: 6px; letter-spacing: -.01em; }
    .flash-why { font-size: 13px; color: var(--sn-text-2); line-height: 1.55; }
    .flash-why b { color: var(--c); font-family: var(--sn-mono); font-weight: 600; }
    .flash-foot { display: flex; align-items: center; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--sn-border); font-size: 11.5px; color: var(--sn-text-3); }
    .flash-foot .mat-icon { font-size: 14px; width: 14px; height: 14px; }
  `,
})
export class MonitorPage {
  protected readonly ui = inject(UiState);
  protected readonly G = G;
  protected readonly MOD = MODULES;
  protected readonly LANE = LANE_COLOR;
  protected readonly FILTERS = MODULE_FILTERS;
  protected readonly SHOWCASE: { lane: Lane; key: string; label: string; color: string }[] = [
    { lane: 'green', key: 'G', label: 'Green', color: LANE_COLOR.green },
    { lane: 'amber', key: 'A', label: 'Amber', color: LANE_COLOR.amber },
    { lane: 'red', key: 'R', label: 'Red', color: LANE_COLOR.red },
  ];

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  /** Kept in the address (?module=warranty) so a reload or a shared link opens the same tab. */
  protected readonly filter = signal<Filter>(this.initialFilter());
  protected readonly queue = signal<MonEvent[]>([]);
  protected readonly stage = signal<Stage | null>(null);
  protected readonly cleared = signal(1171);
  protected readonly lastCleared = signal<{ id: string; amt: string; key: number; mod: ModKey }[]>([]);
  protected readonly amber = signal<AmberItem[]>(SEED_AMBER.map((a) => ({ ...a })));
  protected readonly red = signal<RedItem[]>(SEED_RED.map((r) => ({ ...r })));
  protected readonly flash = signal<MonEvent | null>(null);
  protected readonly forced = signal<Lane | null>(null);
  protected readonly session = signal({ green: 0, amber: 0, red: 0 });
  protected readonly processed = computed(() => {
    const s = this.session();
    return s.green + s.amber + s.red;
  });
  /** The selected module, or null for All / Warranty. */
  protected readonly modFilter = computed<ModKey | null>(() => {
    const f = this.filter();
    return f === 'all' || f === 'warranty' ? null : f;
  });
  private inScope<T extends { mod: ModKey }>(items: T[]): T[] {
    const m = this.modFilter();
    return m ? items.filter((x) => x.mod === m) : items;
  }
  protected readonly visibleAmber = computed(() => this.inScope(this.amber()).slice(0, 5));
  protected readonly visibleRed = computed(() => this.inScope(this.red()).slice(0, 4));
  protected readonly visibleCleared = computed(() => this.inScope(this.lastCleared()).slice(0, 4));
  /** Open flags per module tab (awaiting a decision + blocked); Warranty shows its case files. */
  protected readonly modCounts = computed(() => {
    const a = this.amber(), r = this.red();
    const n = (k: ModKey) => a.filter((x) => x.mod === k).length + r.filter((x) => x.mod === k).length;
    return { all: a.length + r.length, p2p: n('p2p'), tne: n('tne'), loans: n('loans'), insurance: n('insurance'), warranty: CASE_DEFS.length } as Record<string, number>;
  });
  protected readonly scope = computed(() => {
    const f = this.FILTERS.find((x) => x.key === this.filter())!;
    return { label: f.label, color: f.color, amber: this.visibleAmber().length, red: this.visibleRed().length };
  });
  protected readonly stageColor = computed(() => {
    const s = this.stage();
    return s ? LANE_COLOR[s.lane] : G.blue;
  });

  private timers: ReturnType<typeof setTimeout>[] = [];
  private seq = 0;

  constructor() {
    const intake = setInterval(() => {
      const f = this.filter();
      if (f === 'warranty') return;
      const mods = f === 'all' ? ALL_MODS : [f];
      if (this.queue().length < 4) {
        this.queue.update((q) => [...q, GENERATORS[mods[Math.floor(Math.random() * mods.length)]]()]);
        this.tryStart();
      }
    }, 1600);
    const sla = setInterval(() => this.amber.update((a) => a.map((x) => ({ ...x, sla: Math.max(0, x.sla - 1) }))), 1000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(intake);
      clearInterval(sla);
      this.timers.forEach(clearTimeout);
    });
  }

  private later(ms: number, fn: () => void) {
    this.timers.push(setTimeout(fn, ms));
  }

  /** Pull the next event into the bay if it is clear (original effect on [stage, queue]). */
  private tryStart() {
    if (this.stage() || !this.queue().length) return;
    const item = this.queue()[0];
    this.queue.update((q) => q.slice(1));

    let lane: Lane;
    const f = this.forced();
    if (f) {
      lane = f;
      this.forced.set(null);
    } else {
      const r = Math.random();
      lane = r < 0.8 ? 'green' : r < 0.94 ? 'amber' : 'red';
    }
    const checks: Record<string, Check> = {};
    SCREEN_AGENTS.forEach((a) => (checks[a] = { st: 'run', dur: 900 + Math.random() * 2100 }));
    const warnAgent = lane === 'red' ? item.red[0] : lane === 'amber' ? item.amber[0] : null;
    const warnMsg = lane === 'red' ? item.red[1] : lane === 'amber' ? item.amber[1] : null;

    this.stage.set({ item, checks, lane, verdict: null, leaving: false, warnAgent, warnMsg });

    Object.entries(checks).forEach(([agent, chk]) => {
      this.later(chk.dur, () => {
        this.stage.update((s) => s && { ...s, checks: { ...s.checks, [agent]: { ...s.checks[agent], st: agent === warnAgent ? 'warn' : 'done' } } });
      });
    });

    this.later(3300, () => {
      const v = lane === 'red' ? 85 + Math.floor(Math.random() * 12)
        : lane === 'amber' ? 55 + Math.floor(Math.random() * 22)
        : Math.floor(Math.random() * 22) + 3;
      this.stage.update((s) => s && { ...s, verdict: v });
    });
    this.later(4100, () => this.stage.update((s) => s && { ...s, leaving: true }));
    this.later(4600, () => {
      this.session.update((s) => ({ ...s, [lane]: s[lane] + 1 }));
      if (lane === 'green') {
        this.cleared.update((n) => n + 1);
        this.lastCleared.update((l) => [{ id: item.id, amt: item.amt, key: ++this.seq, mod: item.k }, ...l.slice(0, 7)]);
      } else if (lane === 'amber') {
        this.amber.update((a) => [{ id: item.id, amt: item.amt, mod: item.k, c: item.c, why: item.amber[1], sla: 12600 }, ...a.slice(0, 11)]);
      } else {
        const t = new Date().toLocaleTimeString('en-IN', { hour12: false }).slice(0, 5);
        this.red.update((r) => [{ id: item.id, amt: item.amt, mod: item.k, why: item.red[1], t, rec: item.amt + ' held' }, ...r.slice(0, 7)]);
        this.flash.set({ ...item });
        this.later(2400, () => this.flash.set(null));
      }
      this.stage.set(null);
      this.tryStart();
    });
  }

  /** Switch module; events of other modules leave the queue so the change shows at once. */
  protected setFilter(f: Filter) {
    this.filter.set(f);
    this.router.navigate([], { relativeTo: this.route, queryParams: { module: f === 'all' ? null : f }, replaceUrl: true });
    if (f !== 'all') this.queue.update((q) => (f === 'warranty' ? [] : q.filter((e) => e.k === f)));
  }

  private initialFilter(): Filter {
    const m = this.route.snapshot.queryParamMap.get('module');
    return MODULE_FILTERS.some((f) => f.key === m) ? (m as Filter) : 'all';
  }

  /** G / A / R stage a showcase: force the lane of the next event. */
  protected force(lane: Lane) {
    this.forced.set(this.forced() === lane ? null : lane);
  }

  protected onKey(e: KeyboardEvent) {
    if (this.filter() === 'warranty') return;
    const el = document.activeElement as HTMLElement | null;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'g') this.forced.set('green');
    if (k === 'a') this.forced.set('amber');
    if (k === 'r') this.forced.set('red');
  }

  protected decide(index: number, kind: Decision) {
    const item = this.visibleAmber()[index];
    if (!item) return;
    this.amber.update((a) => a.filter((x) => x !== item));
    if (kind === 'reject') {
      this.red.update((r) => [
        { id: item.id, amt: item.amt, mod: item.mod, why: 'human verdict: reject & auto-recover · SMRITI logged', t: 'now', rec: 'recovery drafted', caseId: item.caseId },
        ...r.slice(0, 3),
      ]);
    }
    if (kind === 'approve') {
      this.cleared.update((n) => n + 1);
      this.lastCleared.update((l) => [{ id: item.id + ' · override', amt: item.amt, key: ++this.seq, mod: item.mod }, ...l.slice(0, 7)]);
    }
    if (kind === 'invest') this.investigate({ mod: item.mod, caseId: item.caseId });
  }

  /** Jump into Triage and auto-run: the named case, else the first case of the module (original gc onInvestigate). */
  protected investigate({ mod, caseId }: InvestigateTarget) {
    const module: ModKey = TRIAGE_ITEMS?.[mod]?.length ? mod : 'p2p';
    this.ui.openTriage({ module, index: 0, caseId, tab: 'summary', autoRun: true });
  }
}
