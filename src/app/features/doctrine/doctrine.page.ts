import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { PROHIBITIONS } from './doctrine.data';
import { DoctrineFunnel } from './doctrine-funnel.component';

/** Mechanism Doctrine — original `Av`. Rules detect → ML ranks → Agents investigate → Humans decide. */
@Component({
  selector: 'sn-doctrine-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, DoctrineFunnel],
  template: `
    <div class="sn-page">
      <sn-page-header icon="account_tree" [color]="grey" title="Mechanism Doctrine"
        subtitle="Which mechanism runs each of the 36 workflows" />

      <div class="main">
        <sn-doctrine-funnel />

        <div class="sn-card sn-enter" style="--i:3">
          <sn-section-title icon="gpp_bad" title="What agents never do" [color]="red" />
          @for (p of prohibitions; track p) {
            <div class="pro"><mat-icon>block</mat-icon><span>{{ p }}</span></div>
          }
        </div>
      </div>
    </div>
  `,
  styleUrl: './doctrine.page.scss',
})
export class DoctrinePage {
  readonly prohibitions = PROHIBITIONS;
  readonly grey = G.grey;
  readonly red = G.red;
}
