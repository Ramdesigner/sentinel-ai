import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G, remap } from '../../../core/palette';
import { EVIDENCE_SOURCES, SENTINEL_VIEW, VIEW_TIERS } from '../../../data/integrity.data';
import { sentence } from '../integrity.lib';

export type ViewDecision = 'accept' | 'override' | null;

/** "Sentinel view" — which of three dispositions the case falls into. A recommendation; a person decides. */
@Component({
  selector: 'tri-sentinel-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    @if (v(); as v) {
      <section class="sn-card view sn-enter" [style.--c]="tierColor()">
        <div class="head">
          <mat-icon class="sm" [style.color]="tierColor()">balance</mat-icon>
          <span class="sn-card__title">Sentinel view · where this case falls</span>
          <span class="conf">evidence confidence <b class="sn-mono">{{ v.c }}%</b> · recommendation only — a person decides</span>
        </div>

        <div class="tiers">
          @for (t of tiers; track t.n) {
            <div class="tier" [class.on]="t.n === v.t" [style.--t]="t.c" [attr.aria-current]="t.n === v.t ? 'true' : null">
              <div class="th"><span class="tn">{{ t.n }}</span><span class="tt">{{ t.title }}</span></div>
              <p>{{ t.text }}</p>
            </div>
          }
        </div>

        <div class="cols">
          <div class="col">
            <div class="ch">Evidence strength by source</div>
            @for (b of bars(); track b.label) {
              <div class="bar">
                <span class="bl">{{ b.label }}</span>
                <span class="sn-meter" [style.--c]="b.c"><i [style.width.%]="b.v"></i></span>
                <span class="bv sn-mono">{{ b.v }}</span>
              </div>
            }
          </div>
          <div class="col">
            <div class="ch">Established by the analysis</div>
            <ul class="est">
              @for (e of v.est; track $index) { <li><mat-icon>check</mat-icon><span>{{ e }}</span></li> }
            </ul>
          </div>
          <div class="col">
            <div class="ch">Needs people — cannot be done by technology</div>
            @if (v.open.length) {
              <ul class="open">
                @for (e of v.open; track $index) { <li><mat-icon>radio_button_unchecked</mat-icon><span>{{ e }}</span></li> }
              </ul>
            } @else {
              <p class="none">Nothing further required beyond manager review.</p>
            }
          </div>
        </div>

        <div class="next">
          <div class="nt">
            <span class="sn-label">Recommended next step</span>
            <span class="nv">{{ v.next }}</span>
          </div>
          @if (decision() === 'accept') {
            <span class="sn-chip" [style.--c]="green"><mat-icon>check</mat-icon>Reviewer accepted · logged</span>
          } @else if (decision() === 'override') {
            <span class="sn-chip" [style.--c]="amber"><mat-icon>undo</mat-icon>Reviewer override · reason required · logged</span>
          } @else {
            <div class="btns">
              <button class="sn-btn sn-btn--sm sn-btn--filled" (click)="decision.set('accept')"><mat-icon>check</mat-icon>Accept view</button>
              <button class="sn-btn sn-btn--sm" (click)="decision.set('override')"><mat-icon>undo</mat-icon>Override</button>
            </div>
          }
        </div>
      </section>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    .view { border-color: color-mix(in srgb, var(--c) 30%, var(--sn-border)); }
    .head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .conf { margin-left: auto; font-size: 11.5px; color: var(--sn-text-3); }
    .conf b { color: var(--sn-text); font-weight: 600; }
    .tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .tier { padding: 10px 12px; border-radius: 10px; border: 1px solid var(--sn-border); min-width: 0; opacity: .55; }
    .tier.on { opacity: 1; border-color: var(--t); background: color-mix(in srgb, var(--t) 7%, var(--sn-surface)); }
    .th { display: flex; align-items: flex-start; gap: 8px; }
    .tn { width: 20px; height: 20px; flex: none; border-radius: 50%; display: grid; place-items: center; font: 600 11px/1 var(--sn-font);
      color: var(--sn-text-2); background: var(--sn-surface-3); }
    .tier.on .tn { color: #fff; background: var(--t); }
    .tt { font: 600 12.5px/1.35 var(--sn-font-display); color: var(--sn-text); padding-top: 1px; }
    .tier p { font-size: 11.5px; line-height: 1.5; color: var(--sn-text-2); margin-top: 6px; }
    .cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 1.1fr); gap: 16px; margin-top: 14px; }
    .col { min-width: 0; }
    .ch { font: 600 12px/1.35 var(--sn-font-display); color: var(--sn-text); margin-bottom: 8px; }
    .bar { display: grid; grid-template-columns: 92px minmax(0, 1fr) 24px; align-items: center; gap: 8px; margin-bottom: 7px; }
    .bl { font-size: 11.5px; color: var(--sn-text-2); }
    .bv { font-size: 11px; color: var(--sn-text-2); text-align: right; }
    ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
    li { display: flex; gap: 6px; font-size: 12px; line-height: 1.45; color: var(--sn-text); }
    li mat-icon { flex: none; font-size: 14px; width: 14px; height: 14px; margin-top: 1px; }
    .est mat-icon { color: var(--g-green); }
    .open mat-icon { color: var(--g-amber); }
    .none { font-size: 12px; color: var(--sn-text-3); }
    .next { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--sn-border); }
    .nt { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 2px; }
    .nv { font-size: 12.5px; font-weight: 500; color: var(--sn-text); line-height: 1.5; }
    .btns { display: flex; gap: 6px; }
    @container (max-width: 760px) { .cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .cols .col:first-child { grid-column: 1 / -1; } }
    @container (max-width: 620px) { .tiers, .cols { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class TriSentinelView {
  caseId = input.required<string>();
  decision = model<ViewDecision>(null);
  green = G.green;
  amber = G.amber;

  v = computed(() => SENTINEL_VIEW[this.caseId()] ?? null);
  tiers = [1, 2, 3].map((n) => {
    const [title, color, text] = VIEW_TIERS[n];
    return { n, title: sentence(title), c: remap(color), text };
  });
  tierColor = computed(() => this.tiers.find((t) => t.n === this.v()?.t)?.c ?? G.grey);
  bars = computed(() => (EVIDENCE_SOURCES as string[]).map((label, i) => {
    const v: number = this.v()?.p[i] ?? 0;
    return { label, v, c: v >= 75 ? G.red : v >= 45 ? G.amber : G.green };
  }));
}
