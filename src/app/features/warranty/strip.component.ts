import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { WarrantyStore } from './warranty.store';

/** Dashboard summary strip: the whole register on the left, claims carrying at least one red flag on the right. */
@Component({
  selector: 'sn-w-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="kgroups">
      @for (g of groups(); track g.label) {
        <div class="kg" [class.risk]="g.risk">
          <span class="kg-l">{{ g.label }}</span>
          <div class="kg-row">
            @for (k of g.items; track k.label) {
              <div class="kpi">
                <mat-icon>{{ k.icon }}</mat-icon>
                <span><small>{{ k.label }}</small>
                  <b class="sn-num">@if (k.ready) { <sn-count [value]="k.value" [decimals]="k.dec" [prefix]="k.pre" [suffix]="k.suf" /> } @else { <i class="dash">–</i> }</b></span>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; container-type: inline-size; }
    .kgroups { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 4fr); gap: 12px; }
    .kg { border: 1px solid var(--sn-border); border-radius: 12px; padding: 9px 14px 10px; background: var(--sn-surface); }
    .kg.risk { border-color: color-mix(in srgb, #ff8a00 45%, var(--sn-border)); background: color-mix(in srgb, #ff8a00 5%, var(--sn-surface)); }
    .kg-l { display: block; font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--sn-text-3); margin-bottom: 6px; }
    .kg.risk .kg-l { color: #ff8a00; }
    .kg-row { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 10px; }
    .kpi { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .kpi mat-icon { flex: none; width: 32px; height: 32px; font-size: 18px; line-height: 32px; text-align: center; border-radius: 8px; color: #ffe600; background: color-mix(in srgb, #ffe600 12%, transparent); }
    .kg.risk .kpi mat-icon { color: #ff8a00; background: color-mix(in srgb, #ff8a00 14%, transparent); }
    .kpi > span { display: flex; flex-direction: column; min-width: 0; }
    .kpi small { font-size: 11.5px; color: var(--sn-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kpi b { font-size: 20px; font-weight: 600; color: var(--sn-text); line-height: 1.2; white-space: nowrap; }
    @container (max-width: 860px) { .kgroups { grid-template-columns: minmax(0, 1fr); gap: 8px; } }
    .kpi .dash { font-style: normal; color: var(--sn-text-3); }
  `],
})
export class WarrantyStrip {
  private readonly s = inject(WarrantyStore);
  /** When true, figures wait for the agents that produce them; Triage shows them straight away. */
  readonly gated = input(true);

  protected readonly groups = computed(() => {
    const D = this.s.data();
    if (!D) return [];
    const live = !this.gated();
    const intake = live || this.s.has('intake'), flags = live || (this.s.has('vision') && this.s.has('document') && this.s.has('pattern'));
    const f = D.nodes.filter((n) => n.n > 0), famt = f.reduce((a, n) => a + n.a, 0);
    const k = (icon: string, label: string, value: number, ready: boolean, dec = 0, pre = '', suf = '') => ({ icon, label, value, ready, dec, pre, suf });
    return [
      { label: 'Overall', risk: false, items: [
        k('storefront', 'Dealers', D.G['dealers'], intake), k('currency_rupee', 'Approved value', D.G['value'] / 1e7, intake, 2, '₹', ' Cr'), k('description', 'Job cards', D.G['claims'], intake)] },
      { label: 'At risk · one or more red flags', risk: true, items: [
        k('storefront', 'Dealers', new Set(f.map((n) => n.d)).size, flags), k('currency_rupee', 'Flagged value', famt / 1e7, flags, 2, '₹', ' Cr'),
        k('description', 'Job cards', f.length, flags), k('percent', 'Risk share', (f.length / D.G['claims']) * 100, flags, 0, '', '%')] },
    ];
  });
}
