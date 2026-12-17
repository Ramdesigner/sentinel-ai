import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { MODULES } from '../../core/palette';
import { AmberItem, LANE_COLOR, ModKey, RedItem } from './monitor.data';

export interface InvestigateTarget { mod: ModKey; caseId?: string }

export type Decision = 'reject' | 'approve' | 'invest';

/**
 * The three exit lanes — Green auto-cleared, Amber human gate, Red blocked.
 * Every lane has the same anatomy: header (dot · name · plain subtitle · count), a compact list, and a hint.
 * Amber and Red items open a <sn-modal> with the full details and the decisions.
 */
@Component({
  selector: 'sn-monitor-lanes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  template: `
    <!-- GREEN -->
    <section class="lane sn-card sn-enter" style="--i: 3" [style.--c]="C.green">
      <header>
        <span class="sn-dot" [style.--c]="C.green"></span>
        <div class="h"><b>Green · auto-cleared</b><small>Passed every check · zero human minutes</small></div>
        <span class="count"><b class="sn-num">{{ cleared().toLocaleString('en-IN') }}</b><small>cleared</small></span>
      </header>
      <div class="body">
        @for (c of last(); track c.key; let i = $index) {
          <div class="row static sn-enter-right" [style.opacity]="1 - i * 0.18">
            <mat-icon class="fill lead">check_circle</mat-icon>
            <span class="row-main"><span class="sn-mono id">{{ c.id }}</span></span>
            <span class="meta sn-mono">{{ c.amt }}</span>
          </div>
        } @empty {
          <div class="empty">Auto-cleared events stream in here</div>
        }
      </div>
      <footer>
        <span class="foot-l">Lane split this session</span>
        <div class="split">
          @for (seg of split(); track seg.k) {
            <i [style.flex-grow]="seg.v || 0.0001" [style.background]="seg.c" [matTooltip]="seg.k + ': ' + seg.v"></i>
          }
        </div>
        <div class="legend">
          @for (seg of split(); track seg.k) { <span><b [style.background]="seg.c"></b>{{ seg.label }} <span class="sn-mono">{{ seg.v }}</span></span> }
        </div>
      </footer>
    </section>

    <!-- AMBER -->
    <section class="lane sn-card sn-enter" style="--i: 4" [style.--c]="C.amber" [class.focus]="focus()">
      <header>
        <span class="sn-dot" [style.--c]="C.amber"></span>
        <div class="h"><b>Amber · human gate</b><small>Needs your decision before payment</small></div>
        <span class="count"><b class="sn-num">{{ amber().length }}</b><small>awaiting</small></span>
      </header>
      <div class="body">
        @for (a of amber(); track a.id + $index; let i = $index) {
          <button class="row sn-enter-right" (click)="openAmber(i)">
            <span class="sn-dot lead" [style.--c]="a.c"></span>
            <span class="row-main">
              <span class="row-top"><span class="sn-mono id">{{ a.id }}</span><span class="amt sn-mono">{{ a.amt }}</span></span>
              <span class="why">{{ a.why }}</span>
            </span>
            <span class="meta sla sn-mono" [class.late]="a.sla < 3600"><mat-icon>timer</mat-icon>{{ fmt(a.sla) }}</span>
            <mat-icon class="chev">chevron_right</mat-icon>
          </button>
        } @empty {
          <div class="empty"><mat-icon class="fill">verified_user</mat-icon>Queue clear — the fleet has it</div>
        }
      </div>
      @if (amber().length) { <div class="hint"><mat-icon>touch_app</mat-icon>Click an item to review it and decide</div> }
    </section>

    <!-- RED -->
    <section class="lane sn-card sn-enter" style="--i: 5" [style.--c]="C.red">
      <header>
        <span class="sn-dot" [style.--c]="C.red"></span>
        <div class="h"><b>Red · blocked</b><small>Payment frozen · under investigation</small></div>
        <span class="count"><b class="sn-num">{{ red().length }}</b><small>held</small></span>
      </header>
      <div class="body">
        @for (r of red(); track r.id + $index; let i = $index) {
          <button class="row sn-enter-right" (click)="openRed(i)">
            <mat-icon class="fill lead flag">flag</mat-icon>
            <span class="row-main">
              <span class="row-top"><span class="sn-mono id">{{ r.id }}</span><span class="amt sn-mono">{{ r.amt }}</span></span>
              <span class="why">{{ r.why }}</span>
            </span>
            <span class="meta sn-mono">{{ r.t }}</span>
            <mat-icon class="chev">chevron_right</mat-icon>
          </button>
        } @empty {
          <div class="empty"><mat-icon class="fill">shield</mat-icon>Nothing blocked</div>
        }
      </div>
      @if (red().length) { <div class="hint"><mat-icon>touch_app</mat-icon>Click an item to see why it was blocked</div> }
    </section>

    <!-- ───────────── Amber detail popup ───────────── -->
    @if (amberSel(); as a) {
      <sn-modal [open]="true" (close)="amberId.set(null)" icon="gavel" [color]="C.amber" [title]="a.id + ' · ' + a.amt"
        subtitle="Amber lane · waiting for a human decision before payment" [width]="760">
        <div modal-badges>
          <sn-module-chip [module]="a.mod" [small]="true" />
          <span class="sn-chip sn-chip--sm" [style.--c]="a.sla < 3600 ? C.red : C.amber"><mat-icon>timer</mat-icon>SLA {{ fmt(a.sla) }} left</span>
        </div>

        <div class="pm-stats">
          <div class="pm-stat"><span class="pm-l">Amount</span><span class="pm-v">{{ a.amt }}</span><span class="pm-s">value on hold</span></div>
          <div class="pm-stat"><span class="pm-l">Time left</span><span class="pm-v" [style.color]="a.sla < 3600 ? C.red : null">{{ fmt(a.sla) }}</span><span class="pm-s">before the SLA is breached</span></div>
          <div class="pm-stat"><span class="pm-l">Queue position</span><span class="pm-v">{{ amberIdx() + 1 }}</span><span class="pm-s">of {{ amber().length }} awaiting</span></div>
        </div>

        <div class="sn-card pm-card">
          <div class="sn-card__head"><span class="sn-card__title">Why it was flagged</span><span class="sn-faint sn-xs">{{ modName(a.mod) }}</span></div>
          <p class="pm-text">{{ a.why }}</p>
        </div>

        <div class="sn-card pm-card">
          <div class="sn-card__head"><span class="sn-card__title">Your options</span></div>
          <ul class="opts">
            <li><mat-icon [style.color]="C.red">undo</mat-icon><span><b>Reject & recover</b> — move it to the red lane and draft the recovery. SMRITI logs the verdict.</span></li>
            <li><mat-icon [style.color]="C.green">check</mat-icon><span><b>Approve · override</b> — release it to the green lane as a human override.</span></li>
            <li><mat-icon>balance</mat-icon><span><b>Deep investigation</b> — open it in Triage and let the agents build the evidence.</span></li>
          </ul>
        </div>

        <div modal-footer>
          <button class="sn-btn" [disabled]="amberIdx() <= 0" (click)="stepAmber(-1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="amberIdx() >= amber().length - 1" (click)="stepAmber(1)">Next<mat-icon>chevron_right</mat-icon></button>
          <span class="sn-spacer"></span>
          <button class="sn-btn" (click)="decideSel('reject')"><mat-icon [style.color]="C.red">undo</mat-icon>Reject & recover</button>
          <button class="sn-btn" (click)="decideSel('approve')"><mat-icon [style.color]="C.green">check</mat-icon>Approve · override</button>
          <button class="sn-btn sn-btn--filled" (click)="decideSel('invest')"><mat-icon>balance</mat-icon>Deep investigation<mat-icon>arrow_forward</mat-icon></button>
        </div>
      </sn-modal>
    }

    <!-- ───────────── Red detail popup ───────────── -->
    @if (redSel(); as r) {
      <sn-modal [open]="true" (close)="redId.set(null)" icon="flag" [color]="C.red" [title]="r.id + ' · ' + r.amt"
        subtitle="Red lane · blocked before payment" [width]="760">
        <div modal-badges>
          <sn-module-chip [module]="r.mod" [small]="true" />
          <span class="sn-chip sn-chip--sm" [style.--c]="C.amber"><mat-icon>currency_exchange</mat-icon>{{ r.rec || 'recovery queued' }}</span>
        </div>

        <div class="pm-stats">
          <div class="pm-stat"><span class="pm-l">Amount</span><span class="pm-v" [style.color]="C.red">{{ r.amt }}</span><span class="pm-s">payment frozen</span></div>
          <div class="pm-stat"><span class="pm-l">Blocked at</span><span class="pm-v">{{ r.t }}</span><span class="pm-s">time of the hold</span></div>
          <div class="pm-stat"><span class="pm-l">Recovery</span><span class="pm-v pm-v--sm">{{ r.rec || 'recovery queued' }}</span><span class="pm-s">current status</span></div>
        </div>

        <div class="sn-card pm-card">
          <div class="sn-card__head"><span class="sn-card__title">Why it was blocked</span><span class="sn-faint sn-xs">{{ modName(r.mod) }}</span></div>
          <p class="pm-text">{{ r.why }}</p>
        </div>

        <div class="sn-card pm-card pm-action" [style.--c]="C.red">
          <span class="pm-action-ic"><mat-icon class="fill">lock</mat-icon></span>
          <div>
            <div class="pm-action-l">What happens now</div>
            <div class="pm-action-t">Payout frozen · investigation opened</div>
            <p class="pm-action-p">SMRITI will log the outcome. Open the investigation to see the evidence the agents collected.</p>
          </div>
        </div>

        <div modal-footer>
          <button class="sn-btn" [disabled]="redIdx() <= 0" (click)="stepRed(-1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="redIdx() >= red().length - 1" (click)="stepRed(1)">Next<mat-icon>chevron_right</mat-icon></button>
          <span class="sn-spacer"></span>
          <button class="sn-btn" (click)="redId.set(null)">Close</button>
          <button class="sn-btn sn-btn--filled" (click)="investigateSel(r)"><mat-icon>balance</mat-icon>Open investigation<mat-icon>arrow_forward</mat-icon></button>
        </div>
      </sn-modal>
    }
  `,
  styles: `
    :host { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 1400px) { :host { grid-template-columns: repeat(2, minmax(0, 1fr)); } .lane:first-child { grid-column: 1 / -1; height: auto; } }
    @media (max-width: 900px) { :host { grid-template-columns: 1fr; } }
    .lane { --c: var(--g-green); padding: 0; display: flex; flex-direction: column; height: 360px; overflow: hidden; }
    .lane.focus { animation: sn-fade-up .5s var(--sn-ease-emph) both, lane-focus 2.4s ease-in-out infinite;
      border-color: color-mix(in srgb, var(--c) 45%, var(--sn-border)); }
    @keyframes lane-focus {
      0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--g-amber) 22%, transparent), var(--sn-shadow-1); }
      50% { box-shadow: 0 0 0 4px color-mix(in srgb, var(--g-amber) 12%, transparent), var(--sn-shadow-1); }
    }

    header { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--sn-border); min-height: 56px; }
    header > .sn-dot { width: 8px; height: 8px; flex: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 16%, transparent); }
    .h { flex: 1; display: flex; flex-direction: column; min-width: 0; gap: 1px; }
    .h b { font: 600 13.5px/1.25 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); }
    .h small { font-size: 11.5px; color: var(--sn-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .count { flex: none; display: flex; flex-direction: column; align-items: flex-end; line-height: 1.1; }
    .count b { font: 600 20px/1.1 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); }
    .count small { font-size: 11px; color: var(--sn-text-3); }

    .body { flex: 1; overflow: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
    .lane:first-child .body { min-height: 120px; }
    .row { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px;
      border-radius: var(--sn-r-sm); font-size: 12.5px; color: var(--sn-text); cursor: pointer; transition: background .15s; }
    .row:hover { background: var(--sn-hover); }
    .row:focus-visible { box-shadow: 0 0 0 2px color-mix(in srgb, var(--g-blue) 35%, transparent); }
    .row.static { cursor: default; align-items: center; padding: 7px 10px; }
    .lead { flex: none; margin-top: 5px; }
    .row.static .lead, .row .lead.mat-icon { margin-top: 1px; }
    .lead.sn-dot { width: 7px; height: 7px; }
    .lead.mat-icon { color: var(--c); font-size: 15px; width: 15px; height: 15px; }
    .row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .row-top { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
    .id { font-size: 12px; font-weight: 600; color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .amt { font-size: 11.5px; color: var(--sn-text-2); flex: none; }
    .why { font-size: 12px; line-height: 1.4; color: var(--sn-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta { flex: none; font-size: 11px; color: var(--sn-text-3); margin-top: 1px; }
    .row.static .meta { margin-top: 0; }
    .sla { display: inline-flex; align-items: center; gap: 3px; font-weight: 500; color: var(--g-amber); }
    .sla .mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .sla.late { color: var(--g-red); }
    .chev { flex: none; font-size: 18px; width: 18px; height: 18px; color: var(--sn-text-3); margin-top: 0; transition: transform .15s; }
    .row:hover .chev { transform: translateX(2px); color: var(--sn-text-2); }

    .empty { margin: auto; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px;
      color: var(--sn-text-3); text-align: center; padding: 20px 0; }
    .empty .mat-icon { color: var(--c); font-size: 22px; width: 22px; height: 22px; opacity: .8; }
    .hint { display: flex; align-items: center; gap: 5px; padding: 8px 14px; border-top: 1px solid var(--sn-border); font-size: 11.5px; color: var(--sn-text-3); }
    .hint .mat-icon { font-size: 14px; width: 14px; height: 14px; }

    footer { padding: 10px 14px 12px; border-top: 1px solid var(--sn-border); display: flex; flex-direction: column; gap: 6px; }
    .foot-l { font-size: 11.5px; color: var(--sn-text-2); }
    .split { display: flex; gap: 2px; height: 6px; }
    .split i { display: block; min-width: 4px; border-radius: 3px; transition: flex-grow .6s var(--sn-ease); }
    .legend { display: flex; gap: 14px; font-size: 11.5px; color: var(--sn-text-2); }
    .legend b { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; vertical-align: 1px; }
    .legend .sn-mono { color: var(--sn-text); }

    /* popup content (mirrors the .pm-* reference) */
    .pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: var(--sn-border); border: 1px solid var(--sn-border); border-radius: 12px; overflow: hidden; margin-bottom: 12px; }
    .pm-stat { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; background: var(--sn-surface); min-width: 0; }
    .pm-l { font-size: 12px; color: var(--sn-text-2); }
    .pm-v { font: 600 22px/1.15 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); font-feature-settings: 'tnum'; }
    .pm-v--sm { font-size: 15px; line-height: 1.5; text-transform: capitalize; }
    .pm-s { font-size: 11.5px; color: var(--sn-text-3); }
    .pm-card { box-shadow: none; margin-bottom: 12px; }
    .pm-card:last-child { margin-bottom: 0; }
    .pm-text { font-size: 13px; line-height: 1.55; color: var(--sn-text); }
    .opts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
    .opts li { display: flex; align-items: flex-start; gap: 10px; padding: 9px 0; font-size: 12.5px; line-height: 1.45; color: var(--sn-text-2); }
    .opts li + li { border-top: 1px solid var(--sn-border); }
    .opts li b { color: var(--sn-text); font-weight: 600; }
    .opts .mat-icon { flex: none; font-size: 16px; width: 16px; height: 16px; margin-top: 1px; color: var(--sn-text-2); }
    .pm-action { display: flex; gap: 12px; align-items: flex-start; border-color: color-mix(in srgb, var(--c) 28%, var(--sn-border)); background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); }
    .pm-action-ic { width: 36px; height: 36px; flex: none; border-radius: 10px; display: grid; place-items: center; color: #fff; background: var(--c);
      .mat-icon { font-size: 20px; width: 20px; height: 20px; } }
    .pm-action-l { font-size: 12px; color: var(--sn-text-2); }
    .pm-action-t { font: 600 15px/1.3 var(--sn-font-display); color: var(--sn-text); margin-top: 2px; }
    .pm-action-p { font-size: 12.5px; color: var(--sn-text-2); margin-top: 4px; }
  `,
})
export class MonitorLanesComponent {
  readonly cleared = input(0);
  readonly last = input<{ id: string; amt: string; key: number }[]>([]);
  readonly amber = input<AmberItem[]>([]);
  readonly red = input<RedItem[]>([]);
  readonly focus = input(false);
  readonly session = input<{ green: number; amber: number; red: number }>({ green: 0, amber: 0, red: 0 });
  readonly decide = output<{ index: number; kind: Decision }>();
  readonly investigate = output<InvestigateTarget>();

  protected readonly C = LANE_COLOR;

  /** Selected item, tracked by id so new arrivals at the top don't shift the popup to another item. */
  protected readonly amberId = signal<string | null>(null);
  protected readonly redId = signal<string | null>(null);
  protected readonly amberIdx = computed(() => this.amber().findIndex((a) => a.id === this.amberId()));
  protected readonly redIdx = computed(() => this.red().findIndex((r) => r.id === this.redId()));

  protected readonly amberSel = computed(() => this.amber().find((a) => a.id === this.amberId()) ?? null);
  protected readonly redSel = computed(() => this.red().find((r) => r.id === this.redId()) ?? null);

  protected readonly split = computed(() => {
    const s = this.session();
    return [
      { k: 'green', label: 'Green', v: s.green, c: LANE_COLOR.green },
      { k: 'amber', label: 'Amber', v: s.amber, c: LANE_COLOR.amber },
      { k: 'red', label: 'Red', v: s.red, c: LANE_COLOR.red },
    ];
  });

  protected openAmber(i: number) { this.amberId.set(this.amber()[i]?.id ?? null); }
  protected openRed(i: number) { this.redId.set(this.red()[i]?.id ?? null); }

  protected stepAmber(d: number) { const n = this.amber()[this.amberIdx() + d]; if (n) this.amberId.set(n.id); }
  protected stepRed(d: number) { const n = this.red()[this.redIdx() + d]; if (n) this.redId.set(n.id); }

  protected decideSel(kind: Decision) {
    const index = this.amber().findIndex((a) => a.id === this.amberId());
    if (index < 0) return;
    this.amberId.set(null);
    this.decide.emit({ index, kind });
  }

  protected investigateSel(r: RedItem) {
    this.redId.set(null);
    this.investigate.emit({ mod: r.mod, caseId: r.caseId });
  }

  protected modName(k: ModKey) { return MODULES[k]?.name ?? k; }

  protected fmt(s: number): string {
    return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
  }
}
