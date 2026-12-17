import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { TIERS } from './doctrine.data';

const TOTAL = TIERS.reduce((s, t) => s + (t.count ?? 0), 0); // 36 workflows
const ACRONYMS = new Set(['ML', 'E0', 'E1', 'E2', 'E3', 'SQL', 'PDF', 'FP', 'SLA', 'API', 'TULA', 'GENAI']);

/** "RULES — DETERMINISTIC · 16 WORKFLOWS" → "Rules — deterministic · 16 workflows" (acronyms kept). */
export function sentence(s: string): string {
  const out = s
    .split(' ')
    .map((w) => (ACRONYMS.has(w.replace(/[^A-Z0-9]/g, '')) && /[A-Z]/.test(w) ? w : w.toLowerCase()))
    .join(' ');
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/**
 * The four tiers, top to bottom: RULES → ML → AGENTS → HUMANS, then the label feedback loop.
 * One card, hairline-separated rows; a share bar shows agents are the thin waist.
 */
@Component({
  selector: 'sn-doctrine-funnel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card tiers">
      <div class="head">
        <div class="sn-card__title">How every workflow runs</div>
        <div class="sn-card__sub">each tier only sees what the one above lets through</div>
      </div>

      @for (t of tiers; track t.key; let i = $index; let last = $last) {
        <div class="tier sn-enter" [style.--c]="t.color" [style.--i]="i * 2">
          <div class="rail">
            <span class="sn-avatar-icon sm" [style.--c]="t.color"><mat-icon class="fill">{{ t.icon }}</mat-icon></span>
            @if (!last) { <span class="down" aria-hidden="true"></span> }
          </div>
          <div class="who">
            <div class="verb">{{ sentence(t.verb) }}</div>
            @if (t.count !== null) {
              <div class="count"><b class="sn-num"><sn-count [value]="t.count" /></b> {{ t.unit }}</div>
              <div class="share" [matTooltip]="t.count + ' of ' + total + ' platform workflows'"><i [style.width.%]="(t.count / total) * 100"></i></div>
            } @else {
              <div class="count">the decision</div>
            }
          </div>
          <div class="body">
            @if (t.zones) {
              <div class="zones">
                @for (z of t.zones; track z.z) {
                  <div class="zone">
                    <mat-icon [style.color]="t.color">{{ z.icon }}</mat-icon>
                    <div class="zt"><span class="z sn-mono">{{ z.z }}</span>{{ z.t }}</div>
                  </div>
                }
              </div>
            } @else {
              <div class="chips">
                @for (w of t.items; track w) { <span class="wf">{{ w }}</span> }
              </div>
            }
            <div class="foot"><mat-icon [style.color]="t.color">{{ t.footIcon }}</mat-icon>{{ t.foot }}</div>
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './doctrine-funnel.component.scss',
})
export class DoctrineFunnel {
  readonly tiers = TIERS;
  readonly total = TOTAL;
  readonly sentence = sentence;
}
