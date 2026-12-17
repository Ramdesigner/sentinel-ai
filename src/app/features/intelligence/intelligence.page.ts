import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EngineMetrics } from './engine-metrics.component';
import { LearningLoop } from './learning-loop.component';
import { intelView } from './intelligence.state';

/**
 * Intelligence — two views toggled like the original state `s`:
 *  "loop"   → the Learning Loop (original `Fv`)
 *  "engine" → Engine Metrics with six sub-tabs, plus a floating "← Learning Loop" button.
 */
@Component({
  selector: 'sn-intelligence-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, LearningLoop, EngineMetrics],
  template: `
    <div class="sn-page">
      @if (view() === 'loop') {
        <sn-learning-loop (engine)="show('engine')" />
      } @else {
        <sn-engine-metrics class="sn-enter" />
        <div class="fab-dock">
          <button class="fab" (click)="show('loop')" matTooltip="Back to the Learning Loop" matTooltipPosition="left">
            <mat-icon>arrow_back</mat-icon>Learning loop
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 100%; }
    .sn-page { flex: 1; display: flex; flex-direction: column; width: 100%; padding-bottom: 8px; }
    sn-learning-loop { padding-bottom: 24px; }
    /* Sticky (not fixed) so it floats bottom-right inside the scrolling content panel,
       and reserves its own strip so it never covers the last card at the end of the scroll. */
    .fab-dock {
      position: sticky;
      bottom: 0;
      margin-top: auto;
      flex: none;
      height: 80px;
      pointer-events: none;
      z-index: 5;
    }
    .fab {
      pointer-events: auto;
      position: absolute;
      right: 0;
      bottom: 20px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 14px 0 11px;
      border: 1px solid var(--sn-border-strong);
      border-radius: 10px;
      background: var(--sn-surface);
      color: var(--sn-text);
      font: 500 13px var(--sn-font);
      cursor: pointer;
      box-shadow: var(--sn-shadow-3);
      animation: sn-scale-in 0.35s var(--sn-ease-emph) both;
      transition: background 0.2s, box-shadow 0.2s;
    }
    .fab:hover { background: var(--sn-surface-2); }
    .fab mat-icon { font-size: 17px; width: 17px; height: 17px; }
  `,
})
export class IntelligencePage {
  readonly view = intelView;
  private host = inject(ElementRef<HTMLElement>);

  show(v: 'loop' | 'engine') {
    this.view.set(v);
    // Start the new view from the top of the scrolling panel
    let el: HTMLElement | null = this.host.nativeElement.parentElement;
    while (el && el.scrollHeight <= el.clientHeight) el = el.parentElement;
    el?.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
