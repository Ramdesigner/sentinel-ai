import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EfxAlerts } from './efx-alerts.component';
import { EfxGraph } from './efx-graph.component';
import { EfxStream } from './efx-stream.component';

/** Continuous · Alerts mode — alerts to act on, the communication graph, and the live screening stream. */
@Component({
  selector: 'efx-continuous',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EfxAlerts, EfxGraph, EfxStream],
  template: `
    <efx-alerts />
    <div class="graph-row">
      <efx-graph />
      <efx-stream />
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 16px; animation: sn-fade-in .35s both; }
    .graph-row { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 12px; align-items: stretch; }
  `,
})
export class EfxContinuous {}
