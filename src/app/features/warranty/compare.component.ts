import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { WCase, inr, num } from './warranty.data';

/** Marked areas on the evidence images, in % of the image: left, top, width, height. */
const DASH_BOX = { hours: [[23.5, 48.4, 24.4, 14.9], [23.5, 48.4, 28.1, 14.9]], odo: [31.2, 77, 21.7, 12.7] };
const CIR_BOX = [7.5, 23.6, 85, 20];

/**
 * Side-by-side evidence for cases proven by comparing two filings: a re-used dash photograph with an edited
 * engine-hour reading, or one investigation report filed for two vehicles. Identifiers are synthetic; the dash
 * photograph is a generated close-up of a cluster LCD and the report pages are generated scans.
 */
@Component({
  selector: 'sn-w-compare',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, DecimalPipe],
  template: `
    @let c = case();
    @if (c.cmp?.kind === 'gauge' && gauge(); as g) {
      <section class="sn-card">
        <div class="ph"><b>Same dash photograph, edited reading</b><span>the instrument-cluster photos filed with each job card · differences boxed</span></div>
        <div class="pair">
          @for (s of g.sides; track s.jc; let i = $index) {
            <figure class="shotfig">
              <figcaption><span class="sn-mono">JC {{ s.jc }}</span><b>{{ s.date }}</b></figcaption>
              <div class="shot">
                <img [src]="i === 0 ? 'warranty/img/dash-a.jpg' : 'warranty/img/dash-b.jpg'" [alt]="'Instrument cluster photo filed with job card ' + s.jc" />
                <span class="box" [class.bad]="i === 1" [style.left.%]="box.hours[i][0]" [style.top.%]="box.hours[i][1]" [style.width.%]="box.hours[i][2]" [style.height.%]="box.hours[i][3]">
                  <em>{{ i === 1 ? 'Edited: 4 added' : 'Engine hours' }}</em></span>
                <span class="box same" [style.left.%]="box.odo[0]" [style.top.%]="box.odo[1]" [style.width.%]="box.odo[2]" [style.height.%]="box.odo[3]">
                  <em>Odometer identical</em></span>
              </div>
              <div class="d-foot"><span>Eng hour <b class="sn-num">{{ s.hours | number: '1.1-1' }}</b> · Odometer <b class="sn-num">{{ num(s.km) }} km</b></span>
                <span>Claim <b class="sn-num">{{ inr(s.claim) }}</b> · RO <b class="sn-num">{{ inr(s.ro) }}</b></span></div>
            </figure>
          }
        </div>
        <div class="deltas">
          <div class="dl-bad"><b class="sn-num">+{{ num(g.dh) }} hr</b><span>engine hours in {{ g.days }} days · {{ g.perDay | number: '1.0-0' }} hr a day, in a 24-hour day</span></div>
          <div class="dl-bad"><b class="sn-num">0 km</b><span>odometer change over the same {{ g.days }} days</span></div>
          <div><b class="sn-num">{{ inr(g.sides[1].claim) }} vs {{ inr(g.sides[1].ro) }}</b><span>claim vs repair order on the second visit</span></div>
        </div>
      </section>
    }

    @if (c.cmp?.kind === 'doc' && doc(); as d) {
      <section class="sn-card">
        <div class="ph"><b>Same report, two vehicles</b><span>complaint investigation report compared page by page · select a page</span></div>
        <div class="pair">
          @for (s of d.sides; track s.jc; let k = $index) {
            <div class="dside">
              <div class="fname"><mat-icon>picture_as_pdf</mat-icon><span class="sn-mono">{{ s.file }}</span></div>
              <div class="scan" [class.diffpage]="s.diff.includes(page())">
                <img [src]="src(k, page())" [alt]="'Page ' + page() + ' of ' + s.file" />
                @if (page() === 1) {
                  <span class="box bad" [style.left.%]="cirBox[0]" [style.top.%]="cirBox[1]" [style.width.%]="cirBox[2]" [style.height.%]="cirBox[3]"><em>Differs: job card, chassis, km</em></span>
                }
                @if (s.diff.includes(page())) { <span class="flag bad">Page {{ page() }} differs</span> }
                @else if (page() !== 1) { <span class="flag same">Identical in both reports</span> }
                @else { <span class="flag same">Rest of the page identical</span> }
              </div>
              <div class="pages" role="tablist" [attr.aria-label]="'Pages of ' + s.file">
                @for (pg of d.pageList; track pg) {
                  <button class="pg" role="tab" [class.diff]="s.diff.includes(pg)" [class.on]="page() === pg" [attr.aria-selected]="page() === pg" (click)="page.set(pg)"
                          [matTooltip]="s.diff.includes(pg) ? 'Page ' + pg + ': differs' : 'Page ' + pg + ': identical in both reports'">
                    <img [src]="src(k, pg)" alt="" loading="lazy" /><b>{{ pg }}</b></button>
                }
              </div>
            </div>
          }
        </div>
        <div class="dsum">
          <div class="big"><b class="sn-num">{{ d.pct | number: '1.0-0' }}%</b><span>similarity</span></div>
          <div><b class="sn-num">{{ d.pages }}</b><span>total pages</span></div>
          <div><b class="sn-num">{{ d.common }}</b><span>common pages</span></div>
          <div class="anoms">
            <span class="sn-label">Anomalies found</span>
            <p><mat-icon>error</mat-icon>Job card and chassis number differ between the two reports</p>
            <p><mat-icon>error</mat-icon>Only the attached page differs; every other page is the same</p>
            <small>{{ d.city }}, {{ d.state }} · {{ d.workshop }}</small>
          </div>
        </div>
      </section>
    }
  `,
  styles: `
    :host { display: block; }
    .ph { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
    .ph b { font: 600 13.5px var(--sn-font-display); color: var(--sn-text); } .ph span { font-size: 11.5px; color: var(--sn-text-3); }
    .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; }

    /* marks */
    .box { position: absolute; border: 2.5px dashed #ff3b30; border-radius: 3px; box-shadow: 0 0 0 1px rgba(0, 0, 0, .35); pointer-events: none; }
    .box:not(.bad) { border-color: rgba(255, 59, 48, .7); }
    .box.same { border-color: #34c759; }
    .box em { position: absolute; left: -2px; bottom: calc(100% + 3px); font: 700 10px var(--sn-font); font-style: normal; white-space: nowrap; padding: 1px 6px; border-radius: 3px; color: #fff; background: rgba(255, 59, 48, .92); }
    .box.same em { top: calc(100% + 3px); bottom: auto; background: rgba(36, 138, 61, .95); }
    .box:not(.bad):not(.same) em { background: rgba(80, 80, 80, .85); }

    /* dash */
    .shotfig { margin: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    figcaption { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--sn-text-2); }
    figcaption b { padding: 2px 8px; border-radius: 6px; background: #f5f5f7; color: #1a1a24; font-size: 11.5px; }
    .shot { position: relative; border-radius: 10px; overflow: hidden; background: #000; }
    .shot img { display: block; width: 100%; height: auto; }
    .d-foot { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 11.5px; color: var(--sn-text-3); } .d-foot b { color: var(--sn-text); font-weight: 600; }
    .deltas { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
    .deltas div { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--sn-border); }
    .deltas b { font-size: 17px; font-weight: 700; color: var(--sn-text); } .deltas span { font-size: 11.5px; line-height: 1.4; color: var(--sn-text-3); }
    .deltas .dl-bad { border-color: color-mix(in srgb, var(--g-red) 45%, var(--sn-border)); background: color-mix(in srgb, var(--g-red) 7%, transparent); }
    .deltas .dl-bad b { color: #ff6b5b; }

    /* document */
    .dside { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    .fname { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--sn-text-2); min-width: 0; }
    .fname span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fname mat-icon { flex: none; font-size: 16px; width: 16px; height: 16px; color: #ff6b5b; }
    .scan { position: relative; border-radius: 4px; overflow: hidden; background: #ddd; box-shadow: 0 3px 14px rgba(0, 0, 0, .45); outline: 2px solid transparent; outline-offset: 2px; }
    .scan.diffpage { outline-color: #ff3b30; }
    .scan img { display: block; width: 100%; height: auto; }
    .flag { position: absolute; right: 8px; top: 8px; font: 700 10.5px var(--sn-font); padding: 3px 8px; border-radius: 4px; color: #fff; }
    .flag.bad { background: #ff3b30; } .flag.same { background: rgba(36, 138, 61, .95); }
    .pages { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
    .pg { position: relative; padding: 0; border-radius: 4px; overflow: hidden; cursor: pointer; background: #ddd; border: 2px solid color-mix(in srgb, #34c759 70%, transparent); }
    .pg img { display: block; width: 100%; aspect-ratio: 1240 / 1754; object-fit: cover; opacity: .9; }
    .pg b { position: absolute; right: 3px; bottom: 2px; min-width: 16px; text-align: center; font-size: 10px; border-radius: 3px; color: #fff; background: rgba(36, 138, 61, .95); }
    .pg.diff { border-color: #ff3b30; } .pg.diff b { background: #ff3b30; }
    .pg.on { box-shadow: 0 0 0 2px #ffe600; } .pg:hover img { opacity: 1; }
    .dsum { display: grid; grid-template-columns: auto auto auto minmax(0, 1fr); gap: 10px; margin-top: 14px; align-items: stretch; }
    .dsum > div { display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--sn-border); }
    .dsum b { font-size: 20px; font-weight: 700; color: var(--sn-text); } .dsum span { font-size: 11px; color: var(--sn-text-3); }
    .dsum .big { background: #ffe600; border-color: #ffe600; } .dsum .big b { font-size: 26px; color: #1a1a24; } .dsum .big span { color: #1a1a24; opacity: .7; }
    .anoms p { display: flex; gap: 6px; align-items: center; margin: 3px 0 0; font-size: 12px; color: var(--sn-text); }
    .anoms mat-icon { font-size: 15px; width: 15px; height: 15px; color: #ff6b5b; flex: none; }
    .anoms small { margin-top: 4px; font-size: 11px; color: var(--sn-text-3); }
    @media (max-width: 1300px) { .dsum { grid-template-columns: repeat(3, minmax(0, 1fr)); } .anoms { grid-column: 1 / -1; } }
  `,
})
export class WarrantyCompare {
  readonly case = input.required<WCase>();
  protected readonly inr = inr;
  protected readonly num = num;
  protected readonly box = DASH_BOX;
  protected readonly cirBox = CIR_BOX;

  /** Report page shown on both sides at once; back to page 1 whenever another case opens. */
  protected readonly page = linkedSignal({ source: () => this.case(), computation: () => 1 });

  /** Pages 2–5 are the same scan in both reports; page 1 and the attached page 6 are per vehicle. */
  protected src(side: number, pg: number) {
    const tag = side === 0 ? 'a' : 'b';
    return pg === 1 || pg === 6 ? `warranty/img/cir-${tag}-p${pg}.jpg` : `warranty/img/cir-p${pg}.jpg`;
  }

  protected readonly gauge = computed(() => {
    const c = this.case(), m = c.cmp;
    if (m?.kind !== 'gauge') return null;
    const [a, b] = m.sides, days = Math.round((+new Date(c.claims[1].iso) - +new Date(c.claims[0].iso)) / 864e5);
    const dh = Math.round(b.hours - a.hours);
    return { sides: m.sides, days, dh, perDay: dh / days };
  });

  protected readonly doc = computed(() => {
    const m = this.case().cmp;
    if (m?.kind !== 'doc') return null;
    return { ...m, pct: (m.common / m.pages) * 100, pageList: Array.from({ length: m.pages }, (_, i) => i + 1) };
  });
}
