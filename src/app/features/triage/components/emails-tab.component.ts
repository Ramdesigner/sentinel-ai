import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { SnModal } from '../../../shared/modal';
import { NetEdge, NetNode } from '../../../shared/charts/chart';
import { SnRelationMap } from '../../../shared/relation-map';
import { G } from '../../../core/palette';
import { PM_STYLES, SENTIMENT, emailsOf, highlight } from '../triage.lib';

const INTERNAL = /@(apex|ali|ahf|aut|apx|afl|ahi|awm)\./;

/** original xv — Emails tab (Email Intelligence premium module). */
@Component({
  selector: 'tri-emails',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SnRelationMap, ...SN_UI, SnModal],
  template: `
    <div class="sn-card head">
      <div class="top">
        <div class="ti">
          <div class="sn-row">
            <span class="sn-avatar-icon xs" [style.--c]="red"><mat-icon>mark_email_unread</mat-icon></span>
            <span class="sn-card__title">Email intelligence</span>
            <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon>workspace_premium</mat-icon>Premium module</span>
          </div>
          <div class="by sn-mono">compiled by <b>SHRAVAN</b> (Email review) · graph.mail + language patterns + counterparty graph · corporate mailboxes only · legal-hold aware · DPDP-compliant · privileged threads excluded</div>
        </div>
        <div class="counts">
          @for (c of counters(); track c[0]; let i = $index) {
            <div class="cnt sn-enter" [style.--i]="i">
              <div class="cv sn-num"><span class="sn-dot" [style.--c]="c[2]"></span><sn-count [value]="+c[1]" /></div>
              <div class="cl">{{ c[0] }}</div>
            </div>
          }
        </div>
      </div>
      <div class="split">
        <div class="pane">
          <div class="sn-label">Who emailed whom — internal ↔ external</div>
          @if (rows().length) {
            <sn-relation-map [nodes]="mapNodes()" [edges]="mapEdges()" [categories]="mapCats" />
          } @else {
            <div class="sn-xs sn-faint nomap">No counterparties</div>
          }
        </div>
        <div class="pane">
          <div class="sn-label">Who knew when — escalation arc</div>
          <div class="arc">
            @for (u of sorted(); track u.id; let f = $index) {
              <div class="arc-i sn-enter-right" [style.--i]="f" [style.--c]="sc(u.sentiment)">
                <div class="ad sn-mono">{{ u.date.slice(5, 16) }}</div>
                <div class="as"><span class="sn-dot"></span>{{ u.sentiment }}</div>
              </div>
              @if (f < sorted().length - 1) { <mat-icon class="xs arr">arrow_forward</mat-icon> }
            }
          </div>
          <div class="pragya">
            <mat-icon class="xs">psychology</mat-icon>
            <span><b class="py">PRAGYA (Synthesis):</b> textbook escalation — coordination → pressure → concealment → <b class="dx">destruction instruction</b> across 44 days. The cover-up emails are now the strongest exhibits.</span>
          </div>
        </div>
      </div>
    </div>

    @if (rows().length) {
      <div class="sn-card mails">
        <div class="sn-card__head"><span class="sn-card__title">Relevant emails</span><span class="sn-faint sn-xs">Click an email to read it</span></div>
        @for (u of rows(); track u.id; let i = $index) {
          <button class="mrow sn-enter" [style.--i]="i" (click)="sel.set(i)">
            <span class="avatar" [style.--c]="sc(u.sentiment)">{{ u.from.charAt(0).toUpperCase() }}</span>
            <span class="mm">
              <span class="mt1"><span class="ms sn-ellipsis">{{ u.subject }}</span><span class="md sn-mono">{{ u.date }}</span></span>
              <span class="mt2 sn-mono sn-ellipsis">{{ u.from }} → {{ u.to }}</span>
              <span class="mt3">
                <span class="sn-chip sn-chip--sm" [style.--c]="sc(u.sentiment)">{{ u.sentiment }}</span>
                @if (u.afterHours) { <span class="sn-chip sn-chip--sm" [style.--c]="orange"><mat-icon>schedule</mat-icon>After-hours</span> }
                @if (u.chSwitch) { <span class="sn-chip sn-chip--sm" [style.--c]="pink"><mat-icon>swap_horiz</mat-icon>Channel switch</span> }
                @if (u.destruction) { <span class="sn-chip sn-chip--sm" [style.--c]="red"><mat-icon>delete_forever</mat-icon>Evidence destruction</span> }
              </span>
            </span>
            <span class="rel">
              <b class="sn-num" [style.color]="u.relevance >= 90 ? red : amber">{{ u.relevance }}</b>
              <span class="sn-xs sn-faint">relevance</span>
            </span>
            <mat-icon class="chev">chevron_right</mat-icon>
          </button>
        }
      </div>
    }
    @if (sel() !== null && rows()[sel()!]; as u) {
      <sn-modal [open]="true" (close)="sel.set(null)" icon="mail" [color]="sc(u.sentiment)" [title]="u.subject"
        [subtitle]="u.from + ' → ' + u.to + ' · ' + u.date" [width]="860">
        <div modal-badges>
          <span class="sn-chip sn-chip--sm" [style.--c]="sc(u.sentiment)"><mat-icon>psychology_alt</mat-icon>Pattern: {{ u.sentiment }}</span>
          @if (u.afterHours) { <span class="sn-chip sn-chip--sm" [style.--c]="orange"><mat-icon>schedule</mat-icon>After-hours</span> }
          @if (u.chSwitch) { <span class="sn-chip sn-chip--sm" [style.--c]="pink"><mat-icon>swap_horiz</mat-icon>Channel switch</span> }
          @if (u.destruction) { <span class="sn-chip sn-chip--sm sn-chip--solid" [style.--c]="red"><mat-icon>delete_forever</mat-icon>Evidence destruction</span> }
        </div>
        <div class="pm-stats">
          <div class="pm-stat"><span class="pm-l">Relevance</span><span class="pm-v" [style.color]="u.relevance >= 90 ? red : amber">{{ u.relevance }}</span><span class="pm-s">out of 100 · how strongly it ties to the case</span></div>
          <div class="pm-stat"><span class="pm-l">Language pattern</span><span class="pm-v" [style.color]="sc(u.sentiment)">{{ u.sentiment }}</span><span class="pm-s">detected by SHRAVAN (Email review)</span></div>
          <div class="pm-stat"><span class="pm-l">Sent</span><span class="pm-v sm">{{ u.date }}</span><span class="pm-s">{{ u.afterHours ? 'outside working hours' : 'during working hours' }}</span></div>
          <div class="pm-stat"><span class="pm-l">Exhibit</span><span class="pm-v sm sn-mono">{{ u.id }}</span><span class="pm-s">{{ u.ext ? 'crosses the company boundary' : 'internal thread' }}</span></div>
        </div>
        <div class="sn-card pm-card reader">
          <div class="env">
            <span class="avatar" [style.--c]="sc(u.sentiment)">{{ u.from.charAt(0).toUpperCase() }}</span>
            <div class="envt sn-mono">
              <div><b>From</b> {{ u.from }}</div>
              <div><b>To</b> {{ u.to }} · {{ u.date }}</div>
            </div>
          </div>
          <div class="subj">{{ u.subject }}</div>
          <div class="snip">“@for (p of hl(u); track $index) {@if (p.h) {<mark>{{ p.t }}</mark>} @else {<span>{{ p.t }}</span>}}”</div>
          <div class="why sn-mono"><mat-icon class="xs">subdirectory_arrow_right</mat-icon>{{ u.flagReason }} · <span class="sn-faint">Exhibit {{ u.id }}</span></div>
        </div>
        <div modal-footer>
          <button class="sn-btn" (click)="sel.set(null)">Close</button>
          <button class="sn-btn" [disabled]="sel()! <= 0" (click)="sel.set(sel()! - 1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="sel()! >= rows().length - 1" (click)="sel.set(sel()! + 1)">Next<mat-icon>chevron_right</mat-icon></button>
        </div>
      </sn-modal>
    }
    @if (!rows().length) {
      <div class="sn-card"><sn-empty icon="mail_off" title="No relevant communications" text="no relevant communications surfaced for this case" /></div>
    }
  `,
  styles: PM_STYLES + `
    :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .head { padding: 0; }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 16px; border-bottom: 1px solid var(--sn-border); }
    .ti { flex: 1; min-width: 260px; }
    .by { font-size: 10.5px; color: var(--sn-text-3); margin-top: 6px; line-height: 1.5; }
    .by b { color: var(--sn-text-2); font-weight: 600; }
    .counts { display: flex; gap: 6px; flex-wrap: wrap; }
    .cnt { padding: 6px 10px; border-radius: 8px; min-width: 70px; background: var(--sn-surface); border: 1px solid var(--sn-border); }
    .cv { display: flex; align-items: center; gap: 6px; font-size: 16px; color: var(--sn-text); line-height: 1; }
    .cv .sn-dot { width: 6px; height: 6px; }
    .cl { font-size: 11px; color: var(--sn-text-3); margin-top: 4px; white-space: nowrap; }
    .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .pane { padding: 12px 16px; min-width: 0; border-top: 1px solid var(--sn-border); }
    .nomap { padding: 24px 0; text-align: center; }
    .arc { display: flex; gap: 4px; align-items: center; overflow-x: auto; padding: 8px 0 4px; }
    .arc-i { --c: var(--g-grey); min-width: 86px; padding: 6px 9px; border-radius: 8px; border: 1px solid var(--sn-border); background: var(--sn-surface); flex: none; }
    .ad { font-size: 10.5px; color: var(--sn-text-3); }
    .as { display: flex; align-items: center; gap: 5px; font: 500 10.5px var(--sn-font); color: var(--sn-text); margin-top: 3px; white-space: nowrap; }
    .as .sn-dot { --c: inherit; width: 6px; height: 6px; }
    .arr { color: var(--sn-text-3); flex: none; }
    .pragya { display: flex; gap: 6px; font-size: 12px; color: var(--sn-text-2); margin-top: 10px; line-height: 1.5; }
    .pragya mat-icon { flex: none; color: var(--sn-text-3); }
    .py { color: var(--sn-text); } .dx { color: var(--g-red); }
    .mails { padding-bottom: 6px; }
    .mrow { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 8px; border: 0; border-top: 1px solid var(--sn-border); background: none;
      text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: 0; transition: background .15s; min-width: 0; }
    .mrow:hover { background: var(--sn-surface-2); }
    .mm { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .mt1 { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
    .ms { flex: 1; min-width: 0; font: 500 13px var(--sn-font-display); color: var(--sn-text); }
    .md { flex: none; font-size: 11px; color: var(--sn-text-3); }
    .mt2 { font-size: 11px; color: var(--sn-text-2); }
    .mt3 { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 2px; }
    .rel { flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: 1px; }
    .rel .sn-num { font-size: 15px; }
    .chev { flex: none; color: var(--sn-text-3); font-size: 18px; width: 18px; height: 18px; }
    .pm-v.sm { font-size: 15px; }
    .reader { padding: 16px 18px; }
    .env { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .avatar { --c: var(--g-blue); width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font: 600 12px var(--sn-font-display);
      color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); flex: none; }
    .envt { font-size: 11px; color: var(--sn-text-2); line-height: 1.5; min-width: 0; word-break: break-all; }
    .envt b { color: var(--sn-text-3); font-weight: 500; margin-right: 4px; }
    .subj { font: 500 13.5px var(--sn-font-display); letter-spacing: -0.005em; margin-top: 8px; color: var(--sn-text); }
    .snip { font-size: 12.5px; color: var(--sn-text-2); line-height: 1.65; font-style: italic; margin-top: 4px; }
    mark { background: color-mix(in srgb, var(--g-red) 10%, transparent); color: var(--g-red); padding: 0 3px; border-radius: 3px; font-weight: 500; font-style: normal; }
    .why { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; margin-top: 8px; font-size: 11px; color: var(--sn-text-2); }
  `,
})
export class TriEmails {
  it = input.required<any>();
  sel = signal<number | null>(null);
  red = G.red; blue = G.blue; orange = G.orange; pink = G.pink; amber = G.amber;
  sc = (s: string) => SENTIMENT[s] ?? G.grey;
  hl = (u: any) => highlight(u.snippet, u.keywords);

  rows = computed(() =>
    emailsOf(this.it()).map((u: any) => {
      const f = parseInt((u.date.split(' ')[1] || '12:00').split(':')[0], 10);
      const v = (u.snippet + ' ' + (u.keywords || []).join(' ')).toLowerCase();
      return {
        ...u,
        afterHours: f >= 20 || f < 7,
        chSwitch: /whatsapp|call me|on call|offline|delete/.test(v),
        destruction: u.sentiment === 'Destruction',
        ext: !INTERNAL.test(u.from) || !INTERNAL.test(u.to),
      };
    }),
  );
  counters = computed<[string, number, string][]>(() => {
    const a = this.rows();
    return [
      ['Emails', a.length, G.blue],
      ['High relevance', a.filter((u) => u.relevance >= 90).length, G.amber],
      ['After-hours', a.filter((u) => u.afterHours).length, G.orange],
      ['Channel switch', a.filter((u) => u.chSwitch).length, G.pink],
      ['Destruction', a.filter((u) => u.destruction).length, G.red],
    ];
  });
  private parties = computed(() => {
    const u: Record<string, { id: string; int: boolean; n: number }> = {};
    this.rows().forEach((f) => [f.from, f.to].forEach((v: string) => {
      if (!u[v]) u[v] = { id: v, int: INTERNAL.test(v), n: 0 };
      u[v].n++;
    }));
    return Object.values(u);
  });
  sorted = computed(() => [...this.rows()].sort((u, f) => u.date.localeCompare(f.date)));
  /** "Who emailed whom" — internal mailboxes vs external counterparties. */
  readonly mapCats = [{ name: 'Internal', color: G.blue, icon: 'person' }, { name: 'External', color: G.red, icon: 'public' }];
  mapNodes = computed<NetNode[]>(() => this.parties().map((p) => ({
    id: p.id, label: p.id.split('@')[0], category: p.int ? 0 : 1,
    sub: (p.int ? 'Internal' : 'External') + ' · ' + p.n + ' email' + (p.n === 1 ? '' : 's'),
  })));
  mapEdges = computed<NetEdge[]>(() => {
    const seen = new Map<string, NetEdge>();
    this.rows().forEach((r) => {
      const k = r.from + '→' + r.to;
      const e = seen.get(k);
      if (e) e.weight = Math.min(5, (e.weight ?? 1) + 1);
      else seen.set(k, { source: r.from, target: r.to, weight: 1.8, color: this.sc(r.sentiment), label: r.sentiment });
    });
    return [...seen.values()];
  });

  constructor() {
    effect(() => { this.it(); untracked(() => this.sel.set(null)); });
  }
}
