import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { SnModal } from '../../../shared/modal';
import { G } from '../../../core/palette';
import { CONTROL_FAILURES, EMPLOYEE_360, INTERVIEW_PLAN, MONEY_TRAIL } from '../../../data/integrity.data';

const DOT: Record<string, string> = { r: G.red, a: G.amber, g: G.green };

export const hasMoneyBlocks = (id: string) => !!(MONEY_TRAIL[id] || EMPLOYEE_360[id] || CONTROL_FAILURES[id] || INTERVIEW_PLAN[id]);

/** Money trail, employee 360 across modules, "what would have stopped it" and the Vigilance interview plan. */
@Component({
  selector: 'tri-money-trail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  template: `
    @if (money(); as m) {
      <section class="sn-card sn-enter">
        <sn-section-title icon="currency_exchange" title="Money comes back — Group payment → credit to employee / family (from unprotected statements in email)" [color]="amber" />
        <div class="trail">
          <div class="axis"><span class="a-top">Group pays</span><span class="a-bot">Family gets</span></div>
          @for (r of m.rows; track $index) {
            <div class="hop">
              <div class="end pay">
                <b class="sn-num">{{ r[1] }}</b>
                <span class="sn-mono">{{ r[0] }}</span>
                <span>{{ r[2] }}</span>
              </div>
              <div class="link"><span class="lag sn-mono" [matTooltip]="r[6] + ' days from payment to credit'">+{{ r[6] }}d</span></div>
              <div class="end got">
                <b class="sn-num">{{ r[4] }}</b>
                <span class="sn-mono">{{ r[3] }}</span>
                <span>{{ r[5] }}</span>
              </div>
            </div>
          }
        </div>
        <p class="note">Every credit follows a Group payment to the same counterparty by {{ m.lag }} days. Payments from DIA's ledger; credits from statements found in the scoped mailbox.</p>
      </section>
    }

    <div class="two">
      @if (e360(); as x) {
        <section class="sn-card sn-enter" style="--i:1">
          <sn-section-title icon="person_search" [title]="'Employee 360 · ' + x[0] + ' across all four modules'" [color]="teal" />
          @for (r of x[1]; track $index) {
            <div class="row">
              <span class="mod"><span class="sn-dot" [style.--c]="dot(r[2])"></span>{{ r[0] }}</span>
              <span class="txt">{{ r[1] }}</span>
            </div>
          }
          <p class="note">Collusion rarely stays in one module.</p>
        </section>
      }
      @if (stop().length) {
        <section class="sn-card sn-enter" style="--i:2">
          <sn-section-title icon="shield" title="What would have stopped it → proposed DIA rule (IA ratifies, DIA ships)" [color]="green" />
          @for (r of stop(); track $index) {
            <div class="fix">
              <div class="gap"><mat-icon>close</mat-icon><span>{{ r[0] }}</span></div>
              <div class="rule"><mat-icon>check</mat-icon><span>{{ r[1] }}</span></div>
            </div>
          }
        </section>
      }
    </div>

    @if (plan().length) {
      <button class="sn-card plan sn-enter" style="--i:3" (click)="planOpen.set(true)">
        <span class="sn-avatar-icon sm" [style.--c]="purple"><mat-icon>record_voice_over</mat-icon></span>
        <span class="pl">
          <b>Vigilance interview plan — {{ plan().length }} questions, exhibits in order</b>
          <span>Click to open the questions</span>
        </span>
        <mat-icon class="chev">chevron_right</mat-icon>
      </button>
    }

    @if (planOpen()) {
      <sn-modal [open]="true" (close)="planOpen.set(false)" icon="record_voice_over" [color]="purple" [width]="860"
        title="Vigilance interview plan" [subtitle]="it().id + ' · ' + plan().length + ' questions, exhibits in order'">
        <div class="sn-card">
          <div class="scroll">
            <table class="sn-table">
              <thead><tr><th>#</th><th>Stage</th><th>Question (drafted by PRAGYA, edited by a person)</th><th>Show exhibit</th></tr></thead>
              <tbody>
                @for (r of plan(); track $index; let i = $index) {
                  <tr>
                    <td class="sn-mono sn-faint">{{ i + 1 }}</td>
                    <td class="stage">{{ r[0] }}</td>
                    <td>{{ r[1] }}</td>
                    <td class="sn-mono ex">{{ r[2] }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <p class="note">Order: facts first, money last. Sentinel never contacts the employee; Vigilance conducts the interview.</p>
        </div>
        <div modal-footer><button class="sn-btn" (click)="planOpen.set(false)">Close</button></div>
      </sn-modal>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .trail { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
    .axis { flex: none; display: flex; flex-direction: column; justify-content: space-between; padding: 10px 6px 10px 0; font: 600 12px var(--sn-font); }
    .a-top { color: var(--g-teal); }
    .a-bot { color: var(--g-red); }
    .hop { flex: 1 0 112px; display: flex; flex-direction: column; align-items: center; min-width: 0; }
    .end { align-self: stretch; display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 8px 6px; border-radius: 10px; text-align: center;
      background: var(--sn-surface-2); border-top: 3px solid var(--g-teal); }
    .end.got { border-top: 0; border-bottom: 3px solid var(--g-red); }
    .end b { font-size: 14px; color: var(--sn-text); }
    .got b { color: var(--g-red); }
    .end span { font-size: 11px; color: var(--sn-text-2); }
    .link { position: relative; height: 38px; display: grid; place-items: center; align-self: stretch; }
    .link::before { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; border-left: 1.5px dashed var(--g-amber); }
    .lag { position: relative; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 600; color: var(--sn-on-ink); background: var(--sn-accent); }
    .note { font-size: 11.5px; color: var(--sn-text-3); margin-top: 8px; line-height: 1.5; }
    .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 12px; }
    .two:empty { display: none; }
    .row { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 10px; padding: 8px 0; border-top: 1px solid var(--sn-border); }
    .row:first-of-type { border-top: 0; }
    .mod { display: flex; align-items: center; gap: 6px; align-self: start; font: 600 12px/1.5 var(--sn-font); color: var(--sn-text); }
    .txt { font-size: 12px; line-height: 1.5; color: var(--sn-text-2); }
    .fix { padding: 8px 0; border-top: 1px solid var(--sn-border); }
    .fix:first-of-type { border-top: 0; }
    .gap, .rule { display: flex; gap: 6px; font-size: 12px; line-height: 1.5; color: var(--sn-text); }
    .gap mat-icon, .rule mat-icon { flex: none; font-size: 14px; width: 14px; height: 14px; margin-top: 2px; }
    .gap mat-icon { color: var(--g-red); }
    .rule mat-icon { color: var(--g-green); }
    .rule { margin-top: 3px; color: var(--sn-text-2); }
    .plan { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; font: inherit; color: inherit; cursor: pointer; }
    .plan:hover { background: var(--sn-surface-2); }
    .pl { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .pl b { font: 600 13px var(--sn-font-display); color: var(--sn-text); }
    .pl span { font-size: 11.5px; color: var(--sn-text-3); }
    .chev { flex: none; color: var(--sn-text-3); }
    .scroll { overflow-x: auto; }
    .stage { color: var(--g-purple); font-weight: 600; white-space: nowrap; }
    .ex { font-size: 11px; color: var(--sn-primary); }
  `,
})
export class TriMoneyTrail {
  it = input.required<any>();
  planOpen = signal(false);
  amber = G.amber; teal = G.teal; green = G.green; purple = G.purple;
  dot = (k: string) => DOT[k] ?? G.green;

  money = computed(() => {
    const rows: any[][] | undefined = MONEY_TRAIL[this.it().id];
    if (!rows) return null;
    const days = rows.map((r) => r[6] as number);
    const min = Math.min(...days), max = Math.max(...days);
    return { rows, lag: min === max ? `${min}` : `${min}–${max}` };
  });
  e360 = computed<[string, [string, string, string][]] | null>(() => EMPLOYEE_360[this.it().id] ?? null);
  stop = computed<[string, string][]>(() => CONTROL_FAILURES[this.it().id] ?? []);
  plan = computed<[string, string, string][]>(() => INTERVIEW_PLAN[this.it().id] ?? []);

  constructor() {
    effect(() => { this.it().id; untracked(() => this.planOpen.set(false)); });
  }
}
