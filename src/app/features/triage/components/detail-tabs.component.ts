/** Smaller investigation tabs: Timeline (q1), Flags, TPRM/Emp checks, COI, Txns, Copilot. */
import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G, severityColor } from '../../../core/palette';
import { TabId, copilotText } from '../triage.lib';
import { TriTypewriter } from './typewriter.component';
import { TriFindingModal } from './finding-modal.component';

const OnPush = ChangeDetectionStrategy.OnPush;

// ── Timeline ────────────────────────────────────────────────────────────────
const TL_COLOR: Record<string, string> = { info: G.periwinkle, warn: G.amber, critical: G.red };
const TL_ICON: Record<string, string> = {
  onboard: 'person_add', contract: 'description', flag: 'flag', case: 'folder_open',
  coi: 'warning', external: 'public', system: 'settings', triage: 'crisis_alert',
};

@Component({
  selector: 'tri-timeline',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card">
      <sn-section-title icon="calendar_month" title="Timeline — How It Happened" [color]="amber">
        <span class="sn-xs sn-faint">{{ events().length }} events</span>
      </sn-section-title>
      @if (!events().length) { <sn-empty icon="event_busy" title="No timeline events." /> }
      <div class="tl">
        @for (n of events(); track $index; let i = $index) {
          <div class="ev sn-enter" [style.--i]="i" [style.--c]="col(n.severity)">
            <div class="node"><mat-icon>{{ icon(n.type) }}</mat-icon></div>
            <div class="box">
              <div class="top">
                <span class="date sn-mono">{{ n.date }}</span>
                <span class="sn-chip sn-chip--sm sev" [style.--c]="col(n.severity)">{{ n.severity }}</span>
              </div>
              <div class="evt">{{ n.event }}</div>
              <div class="det">{{ n.detail }}</div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .tl { position: relative; margin-top: 2px; }
    .tl::before { content: ''; position: absolute; left: 13px; top: 10px; bottom: 10px; width: 1px; background: var(--sn-border-strong); }
    .ev { --c: var(--g-blue); position: relative; display: flex; gap: 12px; padding: 4px 0; }
    .node { position: relative; z-index: 1; width: 28px; height: 28px; flex: none; border-radius: 50%; display: grid; place-items: center;
      color: var(--c); background: var(--sn-surface); border: 1px solid var(--sn-border-strong); margin-top: 6px; }
    .node mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .box { flex: 1; min-width: 0; padding: 8px 12px; border-radius: 10px; background: var(--sn-surface); border: 1px solid var(--sn-border); transition: border-color .2s, box-shadow .2s; }
    .box:hover { border-color: var(--sn-border-strong); box-shadow: var(--sn-shadow-1); }
    .top { display: flex; align-items: center; gap: 8px; }
    .sev { text-transform: capitalize; }
    .date { font-size: 11px; color: var(--sn-text-3); }
    .evt { font: 500 13px var(--sn-font-display); color: var(--sn-text); margin-top: 3px; }
    .det { font-size: 12px; color: var(--sn-text-2); line-height: 1.5; margin-top: 2px; }
  `,
})
export class TriTimeline {
  eventsIn = input<any[] | undefined>(undefined, { alias: 'events' });
  events = computed(() => this.eventsIn() || []);
  amber = G.amber;
  col = (s: string) => TL_COLOR[s] || G.periwinkle;
  icon = (t: string) => TL_ICON[t] || 'push_pin';
}

// ── Flags ───────────────────────────────────────────────────────────────────
@Component({
  selector: 'tri-flags',
  changeDetection: OnPush,
  imports: [...SN_UI, TriFindingModal],
  template: `
    <div class="sum">
      @for (s of sevs(); track s.level) {
        <div class="sv"><span class="sn-dot" [style.--c]="s.c"></span><span class="sn-num">{{ s.n }}</span>{{ s.level }}</div>
      }
      <span class="sn-spacer"></span>
      <span class="hint"><mat-icon class="xs">touch_app</mat-icon>Click a red flag to see its detail</span>
    </div>
    <div class="sn-card list">
      @for (d of it().flags; track $index; let i = $index) {
        <button class="flag sn-enter" [style.--i]="i" (click)="sel.set(i)">
          <span class="sn-avatar-icon xs" [style.--c]="sev(d.severity)"><mat-icon>flag</mat-icon></span>
          <span class="fb">
            <span class="fr">
              <span class="rule">{{ d.rule }}</span>
              <sn-severity [level]="d.severity" [small]="true" />
            </span>
            <span class="det sn-clamp-2">{{ d.detail }}</span>
          </span>
          <mat-icon class="chev">chevron_right</mat-icon>
        </button>
      }
    </div>
    @if (sel() !== null) {
      <tri-finding-modal [it]="it()" [index]="sel()!" (close)="sel.set(null)" (indexChange)="sel.set($event)" (goTab)="openTab.emit($event)" />
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 10px; }
    .sum { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .sv { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 8px; font-size: 12px; color: var(--sn-text-2);
      background: var(--sn-surface); border: 1px solid var(--sn-border); }
    .sv .sn-num { font-size: 13.5px; color: var(--sn-text); }
    .hint { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--sn-text-3); }
    .list { padding: 6px 8px; }
    .flag { display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 10px 6px; border: 0; border-top: 1px solid var(--sn-border); background: none;
      text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: 0; transition: background .15s; }
    .flag:first-child { border-top: 0; }
    .flag:hover { background: var(--sn-surface-2); }
    .fb { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .fr { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .rule { font: 500 13px var(--sn-font-display); color: var(--sn-text); }
    .det { font-size: 12px; color: var(--sn-text-2); line-height: 1.5; }
    .chev { flex: none; align-self: center; color: var(--sn-text-3); font-size: 18px; width: 18px; height: 18px; }
  `,
})
export class TriFlags {
  it = input.required<any>();
  openTab = output<TabId>();
  sel = signal<number | null>(null);
  sev = (s: string) => severityColor(s);
  sevs = computed(() => ['Critical', 'High', 'Medium', 'Low']
    .map((level) => ({ level, c: severityColor(level), n: this.it().flags.filter((f: any) => f.severity === level).length }))
    .filter((x) => x.n > 0));
  constructor() {
    effect(() => { this.it().id; untracked(() => this.sel.set(null)); });
  }
}

// ── TPRM / Employee checks ─────────────────────────────────────────────────
const RED_RX = /(Weak|Below|active|shell|overdue|blacklisted|DPD|warning|never|cash|eroded)/i;
const CHECK_ICON: [RegExp, string][] = [
  [/financ|net|income|salary|cibil|credit/i, 'account_balance_wallet'], [/litig|legal|court/i, 'gavel'], [/director|network|relat/i, 'account_tree'],
  [/black|list|sanction/i, 'block'], [/gst|tax/i, 'receipt'], [/audit/i, 'fact_check'], [/bank/i, 'account_balance'], [/hr|tenure|role|grade/i, 'badge'],
];
const checkRows = (src: Record<string, unknown>) => Object.entries(src).map(([k, v]) => ({
  k, v: String(v), bad: RED_RX.test(String(v)),
  label: k.replace(/([A-Z])/g, ' $1'),
  icon: CHECK_ICON.find(([rx]) => rx.test(k))?.[1] ?? 'policy',
}));
@Component({
  selector: 'tri-checks',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card">
      <sn-section-title [icon]="view().icon" [title]="view().title" [color]="blue">
        <span class="sn-chip sn-chip--sm" [style.--c]="red">{{ redCount() }} adverse</span>
      </sn-section-title>
      @for (g of view().groups; track g.heading) {
        @if (g.heading) { <div class="gh">{{ g.heading }}</div> }
        <div class="grid">
          @for (c of g.rows; track c.k; let i = $index) {
            <div class="chk sn-enter" [style.--i]="i" [class.bad]="c.bad">
              <span class="sn-avatar-icon xs" [style.--c]="c.bad ? red : grey"><mat-icon>{{ c.icon }}</mat-icon></span>
              <div class="cb">
                <div class="sn-overline">{{ c.label }}</div>
                <div class="cv">{{ c.v }}</div>
              </div>
              <mat-icon class="st" [class.fill]="true">{{ c.bad ? 'error' : 'check_circle' }}</mat-icon>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .gh { font: 600 12.5px var(--sn-font-display); color: var(--sn-text); margin: 0 0 8px; }
    .grid + .gh { margin-top: 16px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; }
    .chk { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 10px; background: var(--sn-surface); border: 1px solid var(--sn-border); min-width: 0; }
    .chk.bad { border-color: color-mix(in srgb, var(--g-red) 22%, var(--sn-border)); }
    .cb { flex: 1; min-width: 0; }
    .cv { font-size: 12.5px; color: var(--sn-text); margin-top: 4px; line-height: 1.45; }
    .chk.bad .cv { color: var(--g-red); }
    .st { font-size: 16px; width: 16px; height: 16px; color: var(--g-green); }
    .chk.bad .st { color: var(--g-red); }
  `,
})
export class TriChecks {
  it = input.required<any>();
  red = G.red; green = G.green; blue = G.blue; grey = G.grey;
  view = computed(() => {
    const e = this.it();
    if (e.empChecks && e.tprm) {
      return {
        icon: 'badge', title: 'Emp + TPRM',
        groups: [{ heading: 'Employee', rows: checkRows(e.empChecks) }, { heading: 'Vendor TPRM', rows: checkRows(e.tprm) }],
      };
    }
    const emp = e.module === 'tne' || !!e.empChecks;
    return {
      icon: emp ? 'badge' : 'verified_user', title: emp ? 'Employee Checks' : 'Third-Party Risk (TPRM)',
      groups: [{ heading: '', rows: checkRows((emp ? e.empChecks : e.tprm) || {}) }],
    };
  });
  redCount = computed(() => this.view().groups.reduce((n, g) => n + g.rows.filter((r) => r.bad).length, 0));
}

// ── COI ─────────────────────────────────────────────────────────────────────
@Component({
  selector: 'tri-coi',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    @let coi = it().coi;
    <div class="sn-card sn-card--accent" [style.--accent]="c()">
      <div class="hero" [style.--c]="c()">
        <span class="sn-avatar-icon" [style.--c]="c()"><mat-icon>{{ clean() ? 'verified' : 'diversity_3' }}</mat-icon></span>
        <div>
          <div class="st">{{ coi.status }}</div>
          <div class="dt">{{ coi.detail }}</div>
        </div>
      </div>
      @if (coi.relatedPartyTxn) {
        <div class="rpt"><mat-icon class="xs">warning</mat-icon><b>RELATED-PARTY TXN</b><span class="sn-mono">{{ coi.relatedPartyTxn }}</span></div>
      }
      @if (coi.linkedEntities.length) {
        <div class="sn-overline mt">Linked Entities</div>
        <div class="web">
          <div class="center sn-chip" [style.--c]="c()"><mat-icon>person</mat-icon>{{ it().subject }}</div>
          <div class="links">
            @for (d of coi.linkedEntities; track $index; let i = $index) {
              <span class="sn-chip sn-chip--outline sn-enter-scale" [style.--i]="i"><mat-icon>link</mat-icon>{{ d }}</span>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .hero { --c: var(--g-red); display: flex; gap: 12px; align-items: center; padding: 12px; border-radius: 10px;
      background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); border: 1px solid color-mix(in srgb, var(--c) 22%, var(--sn-border)); }
    .st { font: 600 14px var(--sn-font-display); letter-spacing: -0.01em; color: var(--c); }
    .dt { font-size: 12.5px; color: var(--sn-text-2); margin-top: 3px; line-height: 1.55; }
    .rpt { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 12px; padding: 7px 10px; border-radius: 8px; font-size: 12px; color: var(--g-red);
      border: 1px solid color-mix(in srgb, var(--g-red) 20%, var(--sn-border)); }
    .rpt .sn-mono { color: var(--sn-text); }
    .mt { margin-top: 16px; }
    .web { display: flex; align-items: center; gap: 16px; margin-top: 10px; flex-wrap: wrap; }
    .links { display: flex; gap: 6px; flex-wrap: wrap; padding-left: 14px; border-left: 1px dashed var(--sn-border-strong); }
  `,
})
export class TriCoi {
  it = input.required<any>();
  red = G.red;
  clean = computed(() => this.it().coi.status.includes('NO'));
  c = computed(() => (this.clean() ? G.green : G.red));
}

// ── Transactions ────────────────────────────────────────────────────────────
@Component({
  selector: 'tri-txns',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card" style="padding:0;overflow:hidden">
      <div style="padding:14px 16px 2px"><sn-section-title icon="receipt_long" title="Transactions" color="#007aff" [count]="it().transactions.length" /></div>
      <div style="overflow-x:auto">
        <table class="sn-table">
          <thead><tr>@for (h of heads; track h) { <th>{{ h }}</th> }</tr></thead>
          <tbody>
            @for (d of it().transactions; track $index; let i = $index) {
              <tr class="sn-enter" [style.--i]="i">
                <td class="sn-mono sn-muted">{{ d.date }}</td>
                <td class="sn-mono ref">{{ d.ref }}</td>
                <td class="sn-mono amt">{{ d.amount }}</td>
                <td class="sn-muted">{{ d.desc }}</td>
                <td>
                  @if (d.flag) { <span class="sn-chip sn-chip--sm" [style.--c]="red"><mat-icon>flag</mat-icon>{{ d.flag }}</span> }
                  @else { <span class="sn-faint">—</span> }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `.ref { color: var(--sn-text); font-weight: 500; } .amt { font-weight: 500; white-space: nowrap; }`,
})
export class TriTxns {
  it = input.required<any>();
  red = G.red;
  heads = ['Date', 'Ref', 'Amount', 'Description', 'Flag'];
}

// ── Copilot ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'tri-copilot',
  changeDetection: OnPush,
  imports: [...SN_UI, TriTypewriter],
  template: `
    <div class="acts">
      @for (d of actions(); track d.id; let i = $index) {
        <button class="act sn-enter" [style.--i]="i" [class.on]="sel() === d.id" [style.--c]="d.c" (click)="sel.set(d.id)">
          <span class="sn-avatar-icon sm" [style.--c]="d.c"><mat-icon>{{ d.icon }}</mat-icon></span>
          <span class="al">{{ d.l }}</span>
          <span class="ad">{{ d.d }}</span>
        </button>
      }
    </div>
    @if (sel()) {
      <div class="sn-card doc sn-enter-scale">
        <div class="dh">
          <mat-icon class="sm">smart_toy</mat-icon>
          <span class="sn-overline">Drafted by Sentinel Copilot</span>
          <span class="sn-spacer"></span>
          <span class="sn-chip sn-chip--sm" [style.--c]="green"><mat-icon>edit_note</mat-icon>DRAFT · review before sending</span>
        </div>
        <div class="body sn-mono"><tri-typewriter [text]="text()" [speed]="3" /></div>
      </div>
    } @else {
      <div class="hint"><mat-icon class="sm">touch_app</mat-icon>Choose an action to draft it with Copilot.</div>
    }
  `,
  styles: `
    .acts { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; margin-bottom: 12px; }
    .act { --c: var(--g-blue); display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 12px 10px; border-radius: var(--sn-r);
      border: 1px solid var(--sn-border); background: var(--sn-surface); cursor: pointer; transition: border-color .2s, box-shadow .2s, background .2s; box-shadow: var(--sn-shadow-1); font-family: inherit; }
    .act:hover { border-color: var(--sn-border-strong); box-shadow: var(--sn-shadow-2); }
    .act.on { border-color: var(--sn-ink); box-shadow: 0 0 0 0.5px var(--sn-ink); background: var(--sn-surface-2); }
    .al { font: 600 13px var(--sn-font-display); color: var(--sn-text); }
    .ad { font-size: 11.5px; color: var(--sn-text-3); text-align: center; }
    .doc { padding: 0; overflow: hidden; }
    .dh { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 14px; border-bottom: 1px solid var(--sn-border); color: var(--sn-text-2); background: var(--sn-surface-2); }
    .body { padding: 14px 16px; font-size: 12px; line-height: 1.75; color: var(--sn-text); }
    .hint { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 20px; color: var(--sn-text-3); font-size: 12.5px;
      border: 1px dashed var(--sn-border-strong); border-radius: var(--sn-r); }
  `,
})
export class TriCopilot {
  it = input.required<any>();
  sel = signal<string | null>(null);
  green = G.green;
  actions = computed(() => {
    const m = this.it().module;
    return [
      { id: 'memo', icon: 'assignment', l: 'Memo', c: G.indigo, d: 'Investigation memo to Group CAE' },
      { id: 'email', icon: 'mail', l: 'Email', c: G.blue, d: m === 'tne' ? 'Escalation to HR Head' : 'Escalation to BU Head' },
      { id: 'block', icon: 'block', l: m === 'p2p' ? 'SAP Block' : m === 'tne' ? 'Freeze' : 'Hold', c: G.red, d: 'System action instruction' },
      { id: 'meeting', icon: 'event', l: 'Agenda', c: G.amber, d: 'Enquiry meeting agenda' },
    ];
  });
  text = computed(() => (this.sel() ? copilotText(this.sel()!, this.it()) : ''));

  constructor() {
    // reset when the alert changes (original: ee(null) on selection)
    effect(() => {
      this.it().id;
      untracked(() => this.sel.set(null));
    });
  }
}
