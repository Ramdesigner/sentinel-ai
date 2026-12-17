import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { SnModal } from '../../../shared/modal';
import { G, severityColor } from '../../../core/palette';
import { PM_STYLES, TabId, docsOf, emailsOf, verdictAction, verdictColor } from '../triage.lib';

/** Popup for one red flag / finding (opened from Summary → Top findings and the Red flags tab). */
@Component({
  selector: 'tri-finding-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  template: `
    @if (f(); as m) {
      <sn-modal [open]="true" (close)="close.emit()" icon="flag" [color]="sc()" [title]="m.rule"
        [subtitle]="it().id + ' · ' + it().subject" [width]="920">
        <div modal-badges>
          <sn-severity [level]="m.severity" [small]="true" />
          <sn-module-chip [module]="it().module" [small]="true" />
          <span class="sn-chip sn-chip--sm sn-chip--outline">Finding {{ index() + 1 }} of {{ total() }}</span>
        </div>

        <div class="pm-stats">
          <div class="pm-stat"><span class="pm-l">Severity</span><span class="pm-v" [style.color]="sc()">{{ m.severity }}</span><span class="pm-s">how serious this rule breach is</span></div>
          <div class="pm-stat"><span class="pm-l">Rank in this case</span><span class="pm-v">#{{ index() + 1 }}</span><span class="pm-s">of {{ total() }} findings</span></div>
          <div class="pm-stat"><span class="pm-l">Case exposure</span><span class="pm-v">{{ it().monetaryImpact }}</span><span class="pm-s">money at risk</span></div>
          <div class="pm-stat"><span class="pm-l">Supporting evidence</span><span class="pm-v">{{ docs().length + emails().length }}</span><span class="pm-s">{{ docs().length }} documents · {{ emails().length }} emails</span></div>
        </div>

        <div class="pm-grid">
          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">What the agents found</span></div>
            <p class="pm-text">{{ m.detail }}</p>
            <p class="pm-sub">Rule: <b>{{ m.rule }}</b></p>
          </div>
          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Where to look next</span></div>
            <div class="jumps">
              @for (j of jumps(); track j.id) {
                <button class="jump" (click)="goTab.emit(j.id); close.emit()">
                  <mat-icon>{{ j.icon }}</mat-icon><span class="jl">{{ j.l }}</span><span class="jn sn-mono">{{ j.n }}</span><mat-icon class="chev">chevron_right</mat-icon>
                </button>
              }
            </div>
          </div>
        </div>

        <div class="sn-card pm-card pm-action" [style.--c]="vc()">
          <span class="pm-action-ic"><mat-icon class="fill">bolt</mat-icon></span>
          <div>
            <div class="sn-label">Recommended action for this case</div>
            <div class="pm-action-t">{{ action() }}</div>
            <p class="pm-action-p">Based on {{ total() }} findings and {{ it().monetaryImpact }} at risk. See Summary for the full action plan.</p>
          </div>
        </div>

        <div modal-footer>
          <button class="sn-btn" (click)="close.emit()">Close</button>
          <button class="sn-btn" [disabled]="index() <= 0" (click)="indexChange.emit(index() - 1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="index() >= total() - 1" (click)="indexChange.emit(index() + 1)">Next<mat-icon>chevron_right</mat-icon></button>
        </div>
      </sn-modal>
    }
  `,
  styles: PM_STYLES + `
    .jumps { display: flex; flex-direction: column; }
    .jump { display: flex; align-items: center; gap: 10px; padding: 9px 4px; border: 0; border-top: 1px solid var(--sn-border); background: none;
      color: var(--sn-text); font: 500 13px var(--sn-font); cursor: pointer; text-align: left; border-radius: 0; transition: background .15s; }
    .jump:first-child { border-top: 0; }
    .jump:hover { background: var(--sn-surface-2); }
    .jump mat-icon { font-size: 17px; width: 17px; height: 17px; color: var(--sn-text-2); }
    .jl { flex: 1; min-width: 0; }
    .jn { font-size: 11.5px; color: var(--sn-text-3); }
    .jump .chev { color: var(--sn-text-3); }
  `,
})
export class TriFindingModal {
  it = input.required<any>();
  index = input(0);
  close = output<void>();
  indexChange = output<number>();
  goTab = output<TabId>();

  f = computed(() => this.it().flags?.[this.index()] ?? null);
  total = computed(() => this.it().flags?.length ?? 0);
  sc = computed(() => severityColor(this.f()?.severity ?? 'Medium'));
  vc = computed(() => verdictColor(this.it().riskScore));
  action = computed(() => verdictAction(this.it().riskScore));
  docs = computed(() => docsOf(this.it()));
  emails = computed(() => emailsOf(this.it()));
  jumps = computed(() => [
    { id: 'emails' as TabId, icon: 'mail', l: 'Emails', n: this.emails().length },
    { id: 'docs' as TabId, icon: 'description', l: 'Documents', n: this.docs().length },
    { id: 'graph' as TabId, icon: 'hub', l: 'Network', n: this.it().graphNodes?.length ?? 0 },
    { id: 'timeline' as TabId, icon: 'calendar_month', l: 'Timeline', n: this.it().timeline?.length ?? 0 },
    { id: 'txns' as TabId, icon: 'receipt_long', l: 'Transactions', n: this.it().transactions?.length ?? 0 },
  ]);
  red = G.red;
}
