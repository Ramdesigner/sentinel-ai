import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G, MODULES } from '../../core/palette';
import { MONITOR_LENS } from '../../data/integrity.data';
import { InvestigateTarget } from './lanes.component';
import { ModKey } from './monitor.data';

const ACTOR_COLORS = [G.blue, G.purple, G.amber];

/** The employee-led case behind each module, and the employee implicated overnight. */
const NIGHT: Record<ModKey, { who: string; caseId: string }> = {
  p2p: { who: 'E-2207 · Legal', caseId: 'SEN-P2P-0870' },
  tne: { who: 'E-5521 · Sales', caseId: 'SEN-TNE-1001' },
  loans: { who: 'E-7730 · Credit', caseId: 'SEN-LN-1990' },
  insurance: { who: 'E-8814 · Claims', caseId: 'SEN-INS-2990' },
};

/** Live Monitor — employee involvement by module and overnight count. */
@Component({
  selector: 'sn-monitor-employee-lens',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <section class="sn-card sn-enter" style="--i: 2">
      <div class="head">
        <span class="sn-avatar-icon sm" [style.--c]="G.amber"><mat-icon>person_search</mat-icon></span>
        <div class="ht">
          <span class="sn-card__title">Employee lens · open flags by actor</span>
        </div>
        <div class="night"><b class="sn-num">{{ shown().length }}</b><span>{{ shown().length === 1 ? 'employee' : 'employees' }} implicated<br />overnight</span></div>
      </div>

      <div class="legend">
        @for (a of tiles[0].actors; track a.name) { <span><i [style.background]="a.c"></i>{{ a.name }}</span> }
        <span class="hint"><mat-icon>touch_app</mat-icon>Click {{ shown().length === 1 ? 'the card' : 'a module' }} to open its employee case in Triage</span>
      </div>

      <div class="tiles" [class.one]="shown().length === 1">
        @for (m of shown(); track m.key) {
          <button class="tile" (click)="openCase.emit({ mod: m.key, caseId: m.caseId })" [matTooltip]="m.line">
            <span class="th">
              <span class="sn-chip sn-chip--sm" [style.--c]="m.color">{{ m.label }}</span>
              <span class="who sn-mono">{{ m.who }}</span>
              <mat-icon class="chev">chevron_right</mat-icon>
            </span>
            <span class="stack">
              @for (a of m.actors; track a.name) { <i [style.flex-grow]="a.n" [style.background]="a.c" [hidden]="!a.n"></i> }
            </span>
            <span class="counts">
              @for (a of m.actors; track a.name) { <span><i [style.background]="a.c"></i><b class="sn-num">{{ a.n }}</b> {{ a.name }}</span> }
            </span>
            <span class="line sn-clamp-2">{{ m.line }}</span>
          </button>
        }
      </div>

    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    .head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .ht { flex: 1; min-width: 240px; display: flex; flex-direction: column; }
    .night { display: flex; align-items: center; gap: 8px; }
    .night b { font-size: 24px; line-height: 1; color: var(--g-red); }
    .night span { font-size: 11.5px; line-height: 1.3; color: var(--sn-text-2); }
    .legend { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin: 12px 0 8px; font-size: 11.5px; color: var(--sn-text-2); }
    .legend i, .counts i { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; vertical-align: 1px; }
    .hint { margin-left: auto; display: inline-flex; align-items: center; gap: 5px; color: var(--sn-text-3); }
    .hint mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
    .tile { display: flex; flex-direction: column; gap: 7px; min-width: 0; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--sn-border);
      background: var(--sn-surface); text-align: left; font: inherit; color: inherit; cursor: pointer; transition: background .15s, border-color .15s; }
    .tile:hover { background: var(--sn-surface-2); border-color: var(--sn-border-strong); }
    .th { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .who { flex: 1; min-width: 0; font-size: 11.5px; font-weight: 600; color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .chev { flex: none; font-size: 16px; width: 16px; height: 16px; color: var(--sn-text-3); }
    .stack { display: flex; gap: 2px; height: 6px; }
    .stack i { flex-basis: 0; border-radius: 3px; }
    .counts { display: flex; flex-wrap: wrap; gap: 2px 10px; font-size: 11px; color: var(--sn-text-2); }
    .counts b { color: var(--sn-text); font-weight: 600; }
    .line { font-size: 11.5px; line-height: 1.45; color: var(--sn-text-2); }
    .tiles.one { grid-template-columns: minmax(0, 1fr) !important; }
    .tiles.one .line { -webkit-line-clamp: unset; }
    @container (max-width: 1100px) { .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @container (max-width: 520px) { .tiles { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class MonitorEmployeeLensComponent {
  /** Show one module only; null shows all four. */
  readonly module = input<ModKey | null>(null);
  readonly openCase = output<InvestigateTarget>();
  protected readonly G = G;
  protected readonly tiles = (MONITOR_LENS as [ModKey, string, string, [string, number][], string][]).map(([key, label, , actors, line]) => ({
    key,
    label: key === 'loans' ? 'Loans' : key === 'insurance' ? 'Claims' : label,
    color: MODULES[key].color,
    actors: actors.map(([name, n], i) => ({ name, n, c: ACTOR_COLORS[i] })),
    line,
    ...NIGHT[key],
  }));
  protected readonly shown = computed(() => (this.module() ? this.tiles.filter((t) => t.key === this.module()) : this.tiles));
}
