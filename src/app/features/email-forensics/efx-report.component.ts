import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EfxInvestigation } from './efx-investigation.service';
import { EfxState } from './efx-state.service';
import { Disposition } from './email-forensics.data';

/** STEP 05 · FINAL INVESTIGATION REPORT (generated in thread on disposition). */
@Component({
  selector: 'efx-report',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  host: { '[style.--c]': 'd()[3]' },
  template: `
    <article class="rep">
      <header class="rh">
        <span class="sn-avatar-icon" [style.--c]="d()[3]"><mat-icon>verified</mat-icon></span>
        <div class="tt">
          <div class="sn-overline">Step 05 · Final investigation report</div>
          <h3>Report <span class="sn-mono">{{ inv.caseId }}</span> — Communication Review</h3>
        </div>
        <div class="meta sn-mono">compiled by SHRAVAN · narrative PRAGYA<br />chain 0x3f8a…c2d1 · {{ inv.today }}</div>
      </header>
      <div class="rb">
        <div class="sec"><span class="k"><mat-icon class="xs">report</mat-icon>Allegation</span>
          <p>Kickbacks from Prism Infra Solutions to internal procurement personnel, corroborated by bank-statement evidence provided at intake.</p></div>
        <div class="sec"><span class="k"><mat-icon class="xs">science</mat-icon>Method</span>
          <p><b>{{ inv.custodians().length }}</b> custodians · window Jan–Mar 2025 · <b>{{ inv.rules().length }}</b> ad-hoc rules · Graph API + Purview (incl. deleted-item holds) + Foundry semantic index · legal-hold preserved throughout.</p></div>
        <div class="sec"><span class="k"><mat-icon class="xs">find_in_page</mat-icon>Findings</span>
          <p><b>{{ inv.pickedCount() }}</b> exhibits establish the arc: split instruction (EM-001) → coordinated bank-account change (EM-003) → payment echo matching statement UTR (EM-014, ₹2.4L) → destruction instruction &amp; channel escape (EM-005). Language-pattern arc: coordination → pressure → concealment → destruction across 44 days. (Patterns described by the system; intent concluded by the reviewer.)</p>
          <div class="arc">
            @for (a of arc; track a[0]; let last = $last) {
              <span class="node"><i [style.background]="a[2]"></i><b class="sn-mono">{{ a[0] }}</b>{{ a[1] }}</span>
              @if (!last) { <mat-icon class="arr">arrow_forward</mat-icon> }
            }
          </div>
        </div>
        <div class="sec"><span class="k"><mat-icon class="xs">fact_check</mat-icon>Corroboration</span>
          <p><span class="sn-chip sn-chip--sm" style="--c: var(--g-green)">Strong</span> — independent financial evidence (UTR…4471) matched in-corpus without prompting the custodians.</p></div>
        <div class="disp"><span class="k"><mat-icon class="xs">{{ d()[1] }}</mat-icon>Disposition</span><p>{{ d()[4] }}</p></div>
      </div>
      <footer class="rf">
        <button class="sn-btn sn-btn--filled sn-btn--sm" (click)="flash('pdf')"><mat-icon>{{ done()['pdf'] ? 'check' : 'download' }}</mat-icon>Export PDF · hash-sealed</button>
        <button class="sn-btn sn-btn--sm" (click)="flash('vig')"><mat-icon>{{ done()['vig'] ? 'check' : 'outbox' }}</mat-icon>Send to vigilance committee</button>
        <button class="sn-btn sn-btn--text sn-btn--sm" (click)="s.openCase()"><mat-icon>open_in_new</mat-icon>Open case</button>
        <span class="sn-spacer"></span>
        <span class="note sn-mono"><mat-icon class="xs">psychology</mat-icon>SMRITI logged the outcome — rules will tune tonight</span>
      </footer>
    </article>
  `,
  styles: `
    :host { display: block; align-self: stretch; margin-left: 38px; }
    .rep { border-radius: var(--sn-r); overflow: hidden; border: 1px solid var(--sn-border); background: var(--sn-surface); box-shadow: var(--sn-shadow-2); }
    .rh { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--sn-border); }
    .tt { flex: 1; min-width: 0; }
    h3 { font: 600 15px/1.3 var(--sn-font-display); letter-spacing: -.01em; margin-top: 2px; }
    .meta { text-align: right; font-size: 11px; color: var(--sn-text-3); line-height: 1.6; }
    .rb { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
    .sec, .disp { display: grid; grid-template-columns: 130px minmax(0, 1fr); gap: 12px; align-items: start; }
    .k { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--sn-text); padding-top: 1px; }
    .k .mat-icon { color: var(--sn-text-3); }
    p { font-size: 12.5px; line-height: 1.6; color: var(--sn-text-2); }
    p b { color: var(--sn-text); font-weight: 600; }
    .arc { grid-column: 2; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
    .arc .node {
      display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; height: 24px; padding: 0 8px; border-radius: 6px;
      color: var(--sn-text-2); background: var(--sn-surface-2); border: 1px solid var(--sn-border);
    }
    .arc .node i { width: 6px; height: 6px; border-radius: 50%; }
    .arc .node b { font-size: 11px; font-weight: 600; color: var(--sn-text); }
    .arr { font-size: 15px; width: 15px; height: 15px; color: var(--sn-text-3); }
    .disp { padding: 10px 12px; border-radius: var(--sn-r-sm); background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); border: 1px solid color-mix(in srgb, var(--c) 25%, var(--sn-border)); }
    .disp .k .mat-icon { color: var(--c); }
    .disp p { color: var(--sn-text); }
    .rf { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 10px 16px; border-top: 1px solid var(--sn-border); }
    .note { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--sn-text-3); }
    @media (max-width: 900px) { .sec, .disp { grid-template-columns: 1fr; } .arc { grid-column: 1; } :host { margin-left: 0; } }
  `,
})
export class EfxReport {
  d = input.required<Disposition>();
  inv = inject(EfxInvestigation);
  s = inject(EfxState);
  arc: [string, string, string][] = [
    ['EM-001', 'split instruction', 'var(--g-amber)'],
    ['EM-003', 'bank-account change', 'var(--g-pink)'],
    ['EM-014', '₹2.4L payment echo', 'var(--g-pink)'],
    ['EM-005', 'destruction · channel escape', 'var(--g-red)'],
  ];
  done = signal<Record<string, boolean>>({});
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  flash(k: string) {
    this.done.update((d) => ({ ...d, [k]: true }));
    this.timers.push(setTimeout(() => this.done.update((d) => ({ ...d, [k]: false })), 2200));
  }
}
