import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { EfxState } from './efx-state.service';
import { EfxContinuous } from './efx-continuous.component';
import { EfxInvestigate } from './efx-investigate.component';
import { EfxInvestigation } from './efx-investigation.service';
import { SnModal } from '../../shared/modal';

/**
 * Email Forensics — Communication Intelligence (original `Bv`, with `Nv` for on-demand mode).
 */
@Component({
  selector: 'sn-email-forensics-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, EfxContinuous, EfxInvestigate, SnModal],
  providers: [EfxState, EfxInvestigation],
  template: `
    <div class="sn-page">
      <sn-page-header
        icon="forward_to_inbox"
        title="Email Forensics — Communication Intelligence"
        subtitle="Communications that show intent"
        [color]="pink"
        badge="Premium module"
        [badgeColor]="amber"
      >
        <div class="sn-tabs" role="tablist" aria-label="Email forensics mode">
          <button class="sn-tab" role="tab" [class.active]="s.mode() === 'continuous'"
                  [attr.aria-selected]="s.mode() === 'continuous'" (click)="s.mode.set('continuous')">
            <span class="sn-dot" [class.sn-dot--pulse]="s.mode() === 'continuous'" [style.--c]="s.mode() === 'continuous' ? green : grey"></span>
            Continuous · Alerts
          </button>
          <button class="sn-tab" role="tab" [class.active]="s.mode() === 'ondemand'"
                  [attr.aria-selected]="s.mode() === 'ondemand'" (click)="s.mode.set('ondemand')">
            <mat-icon>play_circle</mat-icon>
            On-demand · Investigate
          </button>
        </div>
      </sn-page-header>

      <div class="sn-kpis">
        <sn-stat class="sn-enter" style="--i:0" label="Mailboxes under watch" [value]="3412" icon="inbox" [color]="blue" />
        <sn-stat class="sn-enter" style="--i:1" label="Emails indexed · live" [value]="s.indexed()" icon="mark_email_read" [color]="indigo"
                 sub="~19 / sec" [spark]="s.indexedSpark()" />
        <sn-stat class="sn-enter" style="--i:2" label="Language flags today" [value]="14" icon="translate" [color]="amber" sub="incl. Hinglish" />
        <sn-stat class="sn-enter" style="--i:3" label="Deletion attempts caught" [value]="2" icon="delete_forever" [color]="red" [colorValue]="true" sub="evidence preserved" />
      </div>

      @if (s.mode() === 'ondemand') {
        <efx-investigate />
      } @else {
        <efx-continuous />
      }

      <!-- Investigation popup: the multi-step on-demand flow, opened from an alert, graph node or hunt hit -->
      @if (s.investigating() && s.mode() === 'continuous') {
        <sn-modal [open]="true" (close)="s.investigating.set(false)" icon="graphic_eq" [color]="blue"
                  [title]="'Investigation ' + inv.caseId" subtitle="brief → scope → sweep → review → report" [width]="1100">
          <div modal-badges>
            <span class="sn-chip sn-chip--sm" [style.--c]="indigo"><mat-icon>play_circle</mat-icon>On-demand</span>
            @if (inv.busy()) { <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon class="sn-spin">progress_activity</mat-icon>Sweeping</span> }
          </div>
          <efx-investigate />
          <div modal-footer>
            <span class="foot-note">The case stays open when you close this window</span>
            <span class="sn-spacer"></span>
            <button class="sn-btn" (click)="s.investigating.set(false)">Close</button>
            <button class="sn-btn sn-btn--filled" (click)="s.continueInOndemand()"><mat-icon>open_in_full</mat-icon>Open in On-demand view</button>
          </div>
        </sn-modal>
      }
    </div>
  `,
  styles: `
    .sn-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    [modal-footer] { display: flex; align-items: center; gap: 8px; flex: 1; }
    .foot-note { font-size: 12px; color: var(--sn-text-3); }
  `,
})
export class EmailForensicsPage {
  s = inject(EfxState);
  inv = inject(EfxInvestigation);
  pink = G.pink; amber = G.amber; blue = G.blue; indigo = G.indigo; green = G.green; red = G.red; grey = G.grey;
}
