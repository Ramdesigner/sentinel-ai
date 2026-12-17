import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { G } from '../../core/palette';
import { CASE_DEFS, DEALER_COLOR, DEALER_NAME, WNode, inr, lakh } from './warranty.data';
import { WarrantyStore } from './warranty.store';

/** Shared drill-down side panel: a list of claims, one claim, or one evidence cluster. */
@Component({
  selector: 'sn-w-drill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  template: `
    @if (drill(); as d) {
      <sn-modal [open]="true" (close)="s.drill.set(null)" icon="build" [color]="G.amber" [title]="d.title" [subtitle]="d.subtitle" [width]="640">
        <div class="d-amt sn-num">{{ d.amount }}</div>
        @if (d.text) { <p class="lede">{{ d.text }}</p> }
        @if (d.flags) {
          <div class="sn-card sn-card--tight">
            <div class="sn-label">{{ d.flags.length }} red flag{{ d.flags.length === 1 ? '' : 's' }}</div>
            @for (f of d.flags; track f) { <div class="flag"><mat-icon>flag</mat-icon>{{ f }}</div> }
            @empty { <p class="note">No red flag raised on this claim.</p> }
          </div>
        }
        @if (d.cases.length) {
          <div class="d-cases">
            @for (c of d.cases; track c.id) { <button class="sn-btn sn-btn--sm" (click)="pick(c.id)">{{ c.t }}<mat-icon>arrow_forward</mat-icon></button> }
          </div>
        }
        @if (d.claims.length) {
          <div class="sn-card sn-card--tight">
            @for (n of d.claims.slice(0, 60); track n.j) {
              <button class="row" (click)="s.drill.set({ kind: 'claim', node: n })">
                <span class="sn-mono">{{ n.j }}</span>
                <span class="mid"><span class="sn-ellipsis">{{ n.t }}</span>
                  <small><i [style.background]="DC[n.d]"></i>{{ DN[n.d] }} · {{ s.date(n) }} · {{ n.n }} flag{{ n.n === 1 ? '' : 's' }}</small></span>
                <b class="sn-num">{{ inr(n.a) }}</b>
              </button>
            }
            @if (d.claims.length > 60) { <p class="note">Showing the first 60 of {{ d.claims.length }}.</p> }
          </div>
        }
        <div modal-footer><span class="sn-spacer"></span><button class="sn-btn" (click)="s.drill.set(null)">Close</button></div>
      </sn-modal>
    }
  `,
  styles: [`
    .lede { font-size: 13px; line-height: 1.6; color: var(--sn-text-2); }
    .note { font-size: 11.5px; color: var(--sn-text-3); margin-top: 10px; }
    .d-amt { font-size: 28px; font-weight: 600; color: var(--sn-text); }
    .d-cases { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
    .sn-card--tight { margin-top: 12px; }
    .flag { display: flex; gap: 8px; align-items: center; padding: 6px 0; font-size: 12.5px; color: var(--sn-text); }
    .flag mat-icon { font-size: 15px; width: 15px; height: 15px; color: var(--g-red); }
    .row { display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; gap: 10px; width: 100%; align-items: center; text-align: left; border: 0;
      border-bottom: 1px solid var(--sn-border); background: none; padding: 8px 0; font: inherit; font-size: 12px; color: var(--sn-text); cursor: pointer; }
    .row:last-of-type { border-bottom: 0; }
    .row:hover { background: var(--sn-surface-2); }
    .mid { display: flex; flex-direction: column; min-width: 0; }
    .mid small { font-size: 11px; color: var(--sn-text-3); }
    .mid small i { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; }
  `],
})
export class WarrantyDrill {
  protected readonly s = inject(WarrantyStore);
  protected readonly G = G;
  protected readonly DC = DEALER_COLOR;
  protected readonly DN = DEALER_NAME;
  protected readonly inr = inr;

  /** 'triage' hands a chosen case back to the host instead of switching the monitor's view. */
  readonly mode = input<'monitor' | 'triage'>('monitor');
  /** When false, every case link shows without waiting for the Adjudicator agent. */
  readonly gated = input(true);
  readonly caseOpen = output<string>();

  protected pick(id: string) {
    if (this.mode() === 'triage') { this.s.drill.set(null); this.caseOpen.emit(id); }
    else this.s.openCase(id);
  }

  protected readonly drill = computed(() => {
    const d = this.s.drill(), D = this.s.data();
    if (!d || !D) return null;
    const live = !this.gated();
    const casesOf = (claims: WNode[]) => {
      const ids = new Set(claims.map((n) => (n.c >= 0 ? D.clusters[n.c].case : null)).filter(Boolean));
      return live || this.s.has('adjudicator') ? CASE_DEFS.filter((c) => ids.has(c.id)) : [];
    };
    if (d.kind === 'list') {
      const amount = d.claims.reduce((t, n) => t + n.a, 0);
      return { title: d.title, subtitle: `${d.claims.length} claims. ${d.sub}`, amount: lakh(amount), text: '', flags: null as string[] | null, cases: casesOf(d.claims), claims: d.claims };
    }
    if (d.kind === 'claim') {
      const n = d.node;
      const c = n.c >= 0 && (live || this.s.has('network')) ? D.clusters[n.c] : null;
      return {
        title: `Job card ${n.j}`, subtitle: `${DEALER_NAME[n.d]} · ${this.s.date(n)} · ${D.cats[n.k]}`, amount: inr(n.a),
        text: n.t + (c ? ` — part of “${this.s.clusterName(n.c)}”: ${c.n} job cards on ${c.nch} vehicle${c.nch > 1 ? 's' : ''}, ${lakh(c.amt)}.` : ''),
        flags: D.typ.filter((_, i) => (n.fl >> i) & 1).map((t) => t.name), cases: casesOf([n]), claims: [] as WNode[],
      };
    }
    const c = D.clusters[d.index];
    const claims = D.nodes.filter((n) => n.c === d.index).sort((a, b) => a.x - b.x);
    return {
      title: this.s.clusterName(d.index), subtitle: `Evidence cluster at ${DEALER_NAME[c.dealer]}`, amount: lakh(c.amt),
      text: `${c.n} job cards on ${c.nch} vehicle${c.nch > 1 ? 's' : ''}, bound by ${c.nimg} shared photograph${c.nimg !== 1 ? 's' : ''}`
        + (c.nfile ? ` and ${c.nfile} identical document${c.nfile > 1 ? 's' : ''}` : '') + '.'
        + (c.nch === 1 ? ' Same vehicle on repeat visits: reuse may reflect a carried-forward report.' : ''),
      flags: null as string[] | null, cases: casesOf(claims), claims,
    };
  });
}
