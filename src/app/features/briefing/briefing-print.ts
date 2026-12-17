import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Print stylesheet for the Executive Briefing (global, unencapsulated).
 * Only active while `html.sn-print-briefing` is set (BriefingPage adds it around
 * window.print() and on beforeprint). Everything but `.sn-print-root` is hidden,
 * ancestors stop clipping, and the page always prints in light mode.
 */
@Component({
  selector: 'sn-briefing-print-styles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: ``,
  styles: `
    sn-briefing-print-styles { display: none; }
    @media print {
      @page { size: A4; margin: 14mm 12mm; }
      html.sn-print-briefing { color-scheme: light !important; background: #fff !important; }
      html.sn-print-briefing body { background: #fff !important; }
      html.sn-print-briefing body * { visibility: hidden; }
      html.sn-print-briefing .sn-print-root,
      html.sn-print-briefing .sn-print-root * { visibility: visible; }
      html.sn-print-briefing .sn-print-ancestor {
        overflow: visible !important; height: auto !important; max-height: none !important; min-height: 0 !important;
        position: static !important; transform: none !important; contain: none !important;
      }
      html.sn-print-briefing .sn-print-root {
        position: absolute !important; left: 0; top: 0; width: 100% !important; max-width: none !important;
        margin: 0 !important; box-shadow: none !important; border: 0 !important; padding: 0 !important;
      }
      html.sn-print-briefing .sn-print-root * { animation: none !important; transition: none !important; }
      html.sn-print-briefing .sn-print-root .sn-no-print { display: none !important; }
      html.sn-print-briefing .sn-print-root section { break-inside: avoid; }
      html.sn-print-briefing .sn-print-root .doc-head { break-after: avoid; }
      html.sn-print-briefing { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  `,
})
export class BriefingPrintStyles {}
