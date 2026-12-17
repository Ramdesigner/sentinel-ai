import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { CASE_DEFS, LEVEL_COLOR, LEVEL_NAME, WData, lakh } from './warranty.data';
import { WarrantyCaseFile } from './case-file.component';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

/** Case files: the list of opened cases, and the selected file. */
@Component({
  selector: 'sn-w-cases',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, WarrantyCaseFile],
  template: `
    @if (s.has('adjudicator')) {
      <div class="wrap">
        <nav class="sn-card rail" aria-label="Case files">
          @for (c of list(); track c.id) {
            <button [class.on]="c.id === s.caseId()" (click)="s.caseId.set(c.id)">
              <i [style.background]="c.color"></i><span><b>{{ c.t }}</b><small>{{ c.amt }} · {{ c.level }}</small></span>
            </button>
          }
        </nav>

        <sn-w-case-file [caseId]="s.caseId()" />
      </div>
    } @else {
      <section class="sn-card gate"><mat-icon>lock</mat-icon><span>Case files are opened by the Adjudicator agent.</span>
        <button class="sn-btn sn-btn--filled" (click)="s.dispatch('adjudicator')">Run Adjudicator agent</button></section>
    }
  `,
  styles: [W_STYLES, `
    .wrap { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 12px; align-items: start; }
    .rail { padding: 6px; display: flex; flex-direction: column; gap: 2px; position: sticky; top: 8px; }
    .rail button { display: flex; gap: 8px; align-items: flex-start; text-align: left; border: 0; border-radius: 8px; background: none; padding: 8px; font: inherit; color: inherit; cursor: pointer; }
    .rail button:hover { background: var(--sn-surface-2); } .rail button.on { background: var(--sn-surface-3); }
    .rail i { flex: none; width: 7px; height: 7px; border-radius: 50%; margin-top: 5px; }
    .rail span { display: flex; flex-direction: column; min-width: 0; } .rail b { font-size: 12.5px; font-weight: 500; color: var(--sn-text); } .rail small { font-size: 11px; color: var(--sn-text-3); }
    .gate { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 16px; color: var(--sn-text-2); }

    @media (max-width: 1300px) { .wrap { grid-template-columns: minmax(0, 1fr); } .rail { position: static; flex-direction: row; flex-wrap: wrap; } }
  `],
})
export class WarrantyCases {
  protected readonly s = inject(WarrantyStore);
  private readonly data = computed(() => this.s.data() as WData);

  protected readonly list = computed(() => CASE_DEFS.map((c) => ({
    id: c.id, t: c.t, amt: lakh(this.data().cases[c.id].amt), color: LEVEL_COLOR[c.lvl], level: LEVEL_NAME[c.lvl],
  })));
}
