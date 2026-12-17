import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G } from '../../../core/palette';
import { statementsOf } from '../integrity.lib';
import { TriDocModal } from './doc-modal.component';

/** Emails tab: attachments found during the scoped email scan, each matched to the payment ledger. */
@Component({
  selector: 'tri-statement-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, TriDocModal],
  template: `
    @if (docs().length) {
      <section class="sn-card">
        <sn-section-title icon="attach_file" title="Attachments found during the email scan · not password-protected" [color]="red" [count]="docs().length" />
        @for (d of docs(); track d.id; let i = $index) {
          <button class="st" (click)="sel.set(i)">
            <span class="doc">
              <span class="name"><mat-icon>{{ isTax(d) ? 'receipt_long' : 'account_balance' }}</mat-icon>{{ d.docA.name }}</span>
              <span class="amt">{{ d.docA.amount }}</span>
              <span class="find">{{ d.finding }}</span>
            </span>
            <mat-icon class="swap">sync_alt</mat-icon>
            <span class="ledger">
              <span class="sn-label">DIA payment ledger</span>
              <span class="ln">{{ d.docB.name }}</span>
              <span class="lv sn-mono">{{ d.docB.amount }} · match {{ d.similarity }}%</span>
            </span>
          </button>
        }
        <p class="note">Scope approved by Internal Audit (custodian, date window, vendor terms). Personal content outside the match is masked; access is logged. Click a row to open the document.</p>
      </section>
    }
    @if (sel() !== null) {
      <tri-doc-modal [docs]="docs()" [index]="sel()!" (close)="sel.set(null)" (indexChange)="sel.set($event)" />
    }
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    :host:empty { display: none; }
    .st { display: grid; grid-template-columns: minmax(0, 1.4fr) 20px minmax(0, 1fr); gap: 12px; align-items: center; width: 100%; padding: 10px 6px;
      border: 0; border-top: 1px solid var(--sn-border); background: none; text-align: left; font: inherit; color: inherit; cursor: pointer; }
    .st:first-of-type { border-top: 0; }
    .st:hover { background: var(--sn-surface-2); }
    .doc, .ledger { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .name { display: flex; align-items: flex-start; gap: 6px; font: 600 12.5px/1.4 var(--sn-font-display); color: var(--sn-text); overflow-wrap: anywhere; }
    .name mat-icon { flex: none; font-size: 15px; width: 15px; height: 15px; margin-top: 1px; color: var(--sn-text-2); }
    .amt { font-size: 12px; font-weight: 600; color: var(--g-red); }
    .find { font-size: 11.5px; line-height: 1.5; color: var(--sn-text-2); }
    .swap { font-size: 18px; width: 18px; height: 18px; color: var(--g-red); }
    .ledger { padding: 8px 10px; border-radius: 8px; background: var(--sn-surface-2); align-self: center; }
    .ln { font-size: 12px; color: var(--sn-text); }
    .lv { font-size: 11px; color: var(--sn-text-2); }
    .note { font-size: 11.5px; color: var(--sn-text-3); margin-top: 8px; line-height: 1.5; }
    @container (max-width: 560px) { .st { grid-template-columns: minmax(0, 1fr); } .swap { display: none; } }
  `,
})
export class TriStatementPanel {
  it = input.required<any>();
  sel = signal<number | null>(null);
  red = G.red;
  docs = computed(() => statementsOf(this.it()));
  isTax = (d: any) => /26AS|ITR/.test(d.docA.name);

  constructor() {
    effect(() => { this.it().id; untracked(() => this.sel.set(null)); });
  }
}
