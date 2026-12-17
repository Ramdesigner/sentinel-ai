import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { CASES, TRIAGE_ITEMS } from '../../data/sentinel.data';
import { BriefingPrintStyles } from './briefing-print';

/** Executive Briefing — Audit Committee Pack (original `gc`, screen "briefing"). */
@Component({
  selector: 'sn-briefing-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, BriefingPrintStyles],
  template: `
    <sn-briefing-print-styles />
    <div class="sn-page">
      <sn-page-header
        icon="summarize"
        [color]="G.blue"
        title="Executive Briefing"
        [subtitle]="'Audit Committee pack · ' + today"
      >
        <button type="button" class="sn-btn sn-btn--filled" (click)="exportPdf()">
          <mat-icon>picture_as_pdf</mat-icon>Export PDF
        </button>
      </sn-page-header>

      <article #doc class="paper sn-print-root sn-enter-scale">
        <header class="doc-head">
          <div class="doc-head__top">
            <sn-logo [size]="26" tagline="Integrity Command Centre" />
            <span class="sn-chip sn-chip--sm" [style.--c]="G.red"><mat-icon>lock</mat-icon>Confidential</span>
          </div>
          <h1>Executive Briefing · March 2025</h1>
        </header>

        <section>
          <h2><span class="num sn-mono">1</span>Period summary</h2>
          <div class="summary">
            @for (s of summary; track s.l; let i = $index) {
              <div class="summary__tile sn-enter" [style.--i]="i + 2">
                <div class="summary__top">
                  <mat-icon [style.color]="s.c">{{ s.icon }}</mat-icon>
                  <span class="summary__l">{{ s.l }}</span>
                </div>
                <div class="summary__v sn-num">{{ s.v }}</div>
              </div>
            }
          </div>
        </section>

        <section>
          <h2><span class="num sn-mono">2</span>Top critical alerts</h2>
          <div class="rows">
            @for (a of critical; track a.id; let i = $index) {
              <div class="alert sn-enter" [style.--i]="i + 4">
                <sn-risk-gauge [score]="a.riskScore" [size]="38" />
                <sn-module-chip [module]="a.module" [small]="true" />
                <span class="alert__subject">{{ a.subject }}</span>
                <span class="sn-spacer"></span>
                <span class="sn-mono alert__meta">{{ a.monetaryImpact }} · {{ a.entity }}</span>
              </div>
            }
          </div>
        </section>

        <section>
          <h2><span class="num sn-mono">3</span>Investigation pipeline</h2>
          <div class="rows">
            @for (c of pipeline; track c.id; let i = $index) {
              <div class="case sn-enter" [style.--i]="i + 8">
                <span class="sn-chip sn-chip--sm" [style.--c]="c.status === 'Escalated' ? G.red : G.amber">
                  <mat-icon>{{ c.status === 'Escalated' ? 'priority_high' : 'manage_search' }}</mat-icon>{{ c.status }}
                </span>
                <span class="case__subject">{{ c.subject }}</span>
                <span class="sn-spacer"></span>
                <div class="sn-meter case__meter" [style.--c]="c.status === 'Escalated' ? G.red : G.amber" [matTooltip]="c.progress + '% complete'">
                  <i [style.--v]="c.progress + '%'"></i>
                </div>
                <span class="sn-mono case__pct">{{ c.progress }}%</span>
                <span class="sn-mono case__meta">{{ c.exposure }} · day {{ c.daysOpen }}</span>
              </div>
            }
          </div>
        </section>
      </article>
    </div>
  `,
  styles: `
    /* Paper */
    .paper {
      width: 100%; max-width: 920px; min-width: 0; margin: 0 auto;
      background: var(--sn-surface); border: 1px solid var(--sn-border); border-radius: var(--sn-r);
      box-shadow: var(--sn-shadow-1); padding: 32px 48px 24px;
      container-type: inline-size;
    }
    @media (max-width: 720px) { .paper { padding: 28px 20px; } }

    .doc-head { padding-bottom: 16px; border-bottom: 1px solid var(--sn-border); }
    .doc-head__top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .doc-head h1 { font: 600 24px/1.15 var(--sn-font-display); color: var(--sn-text); margin-top: 20px; letter-spacing: -.02em; }

    section { padding: 24px 0 8px; }
    section + section { border-top: 1px solid var(--sn-border); }
    h2 { display: flex; align-items: center; gap: 10px; font: 600 16px/1.3 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); margin-bottom: 14px; }
    .num {
      display: grid; place-items: center; width: 22px; height: 22px; border-radius: 6px; flex: none;
      font-size: 11px; font-weight: 500; color: var(--sn-text-2); border: 1px solid var(--sn-border-strong); background: var(--sn-surface-2);
    }

    /* Summary */
    /* No inner boxes: four columns separated by hairlines. */
    .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
    @container (max-width: 640px) { .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 16px; } }
    .summary__tile { padding: 2px 16px; min-width: 0; border-left: 1px solid var(--sn-border); }
    .summary__tile:first-child { padding-left: 0; border-left: 0; }
    @container (max-width: 640px) { .summary__tile:nth-child(odd) { padding-left: 0; border-left: 0; } }
    .summary__top { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .summary__top mat-icon { font-size: 16px; width: 16px; height: 16px; flex: none; }
    .summary__l { font-size: 12px; line-height: 1.3; color: var(--sn-text-2); }
    .summary__v { font-size: 20px; line-height: 1.15; color: var(--sn-text); margin-top: 6px; }

    /* Rows */
    .rows { display: flex; flex-direction: column; }
    .alert, .case { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--sn-border); min-width: 0; }
    .alert:last-child, .case:last-child { border-bottom: 0; }
    .alert__subject, .case__subject { font: 500 13.5px/1.35 var(--sn-font-display); color: var(--sn-text); min-width: 0; }
    .alert__meta, .case__meta { font-size: 11.5px; color: var(--sn-text-2); white-space: nowrap; }
    .case__meta { min-width: 130px; text-align: right; }
    .case__meter { width: 80px; flex: none; }
    .case__pct { width: 34px; font-size: 11.5px; color: var(--sn-text-2); text-align: right; }
  `,
})
export class BriefingPage {
  protected readonly G = G;
  private readonly document = inject(DOCUMENT);
  private readonly doc = viewChild.required<ElementRef<HTMLElement>>('doc');

  protected readonly today = new Date().toLocaleDateString('en-IN');

  protected readonly summary = [
    { l: 'Alerts processed', v: '377', c: G.blue, icon: 'notifications' },
    { l: 'Closed by AI', v: '131 (34.7%)', c: G.green, icon: 'smart_toy' },
    { l: 'Critical investigations', v: '4', c: G.red, icon: 'crisis_alert' },
    { l: 'Fraud detected (est.)', v: '₹52.4 Cr', c: G.pink, icon: 'currency_rupee' },
  ];

  /** The five highest-scoring alerts at risk score 80 or above. */
  protected readonly critical = (Object.values(TRIAGE_ITEMS) as any[][])
    .flat()
    .filter((d) => d.riskScore >= 80)
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 5);

  protected readonly pipeline = CASES.slice(0, 4);

  private readonly before = () => this.preparePrint();
  private readonly after = () => this.cleanupPrint();

  constructor() {
    const win = this.document.defaultView;
    win?.addEventListener('beforeprint', this.before);
    win?.addEventListener('afterprint', this.after);
    inject(DestroyRef).onDestroy(() => {
      win?.removeEventListener('beforeprint', this.before);
      win?.removeEventListener('afterprint', this.after);
      this.cleanupPrint();
    });
  }

  protected exportPdf() {
    this.preparePrint();
    this.document.defaultView?.print();
  }

  /** Isolate the document for printing: flag <html>, and stop every ancestor from clipping. */
  private preparePrint() {
    this.document.documentElement.classList.add('sn-print-briefing');
    let el = this.doc().nativeElement.parentElement;
    while (el && el !== this.document.body) {
      el.classList.add('sn-print-ancestor');
      el = el.parentElement;
    }
  }

  private cleanupPrint() {
    this.document.documentElement.classList.remove('sn-print-briefing');
    this.document.querySelectorAll('.sn-print-ancestor').forEach((e) => e.classList.remove('sn-print-ancestor'));
  }
}
