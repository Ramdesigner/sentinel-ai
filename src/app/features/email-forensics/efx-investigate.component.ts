import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EfxState } from './efx-state.service';
import { EfxInvestigation } from './efx-investigation.service';
import { EfxThread } from './efx-thread.component';
import { EfxCasePanel } from './efx-case-panel.component';
import { ALERTS } from './email-forensics.data';

/**
 * On-Demand · Investigate mode (original `Nv`). Consumes the seed from an alert / hunt hit.
 * EfxInvestigation is provided by the page so the popup and the On-demand tab share one case.
 */
@Component({
  selector: 'efx-investigate',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, EfxThread, EfxCasePanel],
  template: `
    @if (inv.messages().length > 0) {
      <div class="strip">
        <span class="lbl sn-label"><span class="sn-dot" style="--c: var(--g-red)"></span>Open alerts · {{ alerts.length }}</span>
        @for (a of alerts; track a.id) {
          <button class="pill" (click)="inv.startFromAlert(a)" [matTooltip]="a.ruleName + ' · ' + a.who">
            <span class="sn-dot" [style.--c]="a.sev"></span>
            <b class="sn-mono">{{ a.rule }}</b>
            <span class="q">"{{ a.snip }}"</span>
            <mat-icon>play_arrow</mat-icon>
          </button>
        }
        <button class="sn-btn sn-btn--filled sn-btn--sm new" (click)="inv.reset()"><mat-icon>add</mat-icon>New investigation</button>
      </div>
    }
    <div class="grid">
      <efx-thread />
      <efx-case-panel />
    </div>
  `,
  styles: `
    :host { display: block; animation: sn-fade-in .35s both; }
    .strip { display: flex; gap: 6px; align-items: center; margin-bottom: 12px; overflow-x: auto; padding-bottom: 4px; }
    .lbl { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; margin-right: 4px; }
    .pill {
      display: inline-flex; align-items: center; gap: 6px; flex: none; height: 28px; padding: 0 6px 0 10px;
      border-radius: var(--sn-r-sm); border: 1px solid var(--sn-border-strong); background: var(--sn-surface);
      cursor: pointer; white-space: nowrap; transition: background .2s; font: 400 12px var(--sn-font); color: var(--sn-text);
    }
    .pill:hover { background: var(--sn-surface-2); }
    .pill b { font-size: 11px; font-weight: 600; }
    .pill .q { color: var(--sn-text-2); max-width: 190px; overflow: hidden; text-overflow: ellipsis; }
    .pill .mat-icon { font-size: 16px; width: 16px; height: 16px; color: var(--sn-text-3); }
    .new { flex: none; }
    .grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 12px; align-items: start; }
    @media (max-width: 1240px) { .grid { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class EfxInvestigate {
  inv = inject(EfxInvestigation);
  private s = inject(EfxState);
  alerts = ALERTS;

  constructor() {
    effect(() => {
      const seed = this.s.seed();
      if (!seed) return;
      untracked(() => {
        this.s.seed.set(null);
        if (seed.type === 'alert') this.inv.startFromAlert(seed.alert);
        else this.inv.start(seed.text, seed.att || []);
      });
    });
  }
}
