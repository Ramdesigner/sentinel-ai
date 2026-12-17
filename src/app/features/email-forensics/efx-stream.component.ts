import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EFX_BITS } from './efx-bits';
import { EfxState } from './efx-state.service';
import { INTENT_COLOR, INTENT_ICON, Intent, STREAM } from './email-forensics.data';

interface StreamRow { t: string; r: [string, string, Intent]; k: number }

/** Live stream — SHRAVAN screening mail in flight. */
@Component({
  selector: 'efx-stream',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, ...EFX_BITS],
  template: `
    <section class="sn-card card">
      <header class="head">
        <span class="sn-dot sn-dot--pulse" style="--c: var(--g-green)"></span>
        <span class="sn-card__title">Live stream</span>
        <span class="sn-spacer"></span>
        <span class="rate">~19 / sec · sampled</span>
      </header>
      <div class="stream">
        @for (row of rows(); track row.k) {
          <div class="srow" [class.flag]="row.r[2] !== 'Routine'" [style.--c]="color(row.r[2])">
            <span class="t sn-mono">{{ row.t }}</span>
            <mat-icon class="ic">{{ row.r[2] === 'Routine' ? 'mail' : icon(row.r[2]) }}</mat-icon>
            <span class="rt sn-mono sn-ellipsis">{{ s.mask(row.r[0]) }}</span>
            <span class="sb sn-ellipsis">@if (row.r[2] !== 'Routine') {<efx-quote [text]="row.r[1]" [quoted]="false" />} @else { {{ row.r[1] }} }</span>
            @if (row.r[2] === 'Routine') {
              <mat-icon class="okic">check_circle</mat-icon>
            } @else {
              <span class="sn-chip sn-chip--sm tag" [style.--c]="color(row.r[2])">{{ row.r[2] }}</span>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .card { padding: 0; display: flex; flex-direction: column; overflow: hidden; height: 100%; }
    .head { display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--sn-border); }
    .head .sn-card__title { flex: none; }
    .rate { font-size: 11px; color: var(--sn-text-3); white-space: nowrap; }
    .stream { padding: 6px 8px 10px; display: flex; flex-direction: column; flex: 1; min-height: 300px; }
    .srow {
      display: flex; align-items: center; gap: 8px; padding: 7px 8px; font-size: 12px;
      border-bottom: 1px solid var(--sn-border); animation: sn-slide-in-left .35s var(--sn-ease-emph) both; color: var(--sn-text-3);
    }
    .srow:last-child { border-bottom: 0; }
    .srow.flag { color: var(--sn-text); }
    .t { font-size: 11px; color: var(--sn-text-3); flex: none; }
    .ic { font-size: 15px; width: 15px; height: 15px; flex: none; color: var(--sn-text-3); }
    .flag .ic { color: var(--c); }
    .rt { width: 130px; flex: none; font-size: 11.5px; }
    .flag .rt { color: var(--sn-text-2); }
    .sb { flex: 1; min-width: 0; }
    .tag { flex: none; }
    .okic { font-size: 15px; width: 15px; height: 15px; color: var(--g-green); flex: none; }
  `,
})
export class EfxStream {
  s = inject(EfxState);
  rows = signal<StreamRow[]>([]);
  private n = 0;

  constructor() {
    const id = setInterval(() => {
      const r = STREAM[this.n++ % STREAM.length];
      const row: StreamRow = { t: new Date().toLocaleTimeString('en-IN', { hour12: false }), r, k: this.n };
      this.rows.update((rows) => [row, ...rows.slice(0, 8)]);
    }, 1100);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  color(i: Intent) { return INTENT_COLOR[i]; }
  icon(i: Intent) { return INTENT_ICON[i]; }
}
