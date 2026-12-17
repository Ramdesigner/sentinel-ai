import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { FleetAgent, autonomyColor } from './agents.data';

export interface AgentLive { n: number; ms: number; bars: number[] }

/** One fleet member (compact): avatar, name, role, autonomy chip and live tool-call activity. Click opens the detail popup (handled by the page). */
@Component({
  selector: 'sn-agent-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  host: {
    class: 'sn-card sn-card--hover',
    role: 'button',
    tabindex: '0',
    '[attr.aria-label]': "'Open ' + agent().id + ' details'",
  },
  template: `
    <div class="top">
      <span class="sn-avatar-icon sm" [style.--c]="agent().color">
        <mat-icon class="fill">{{ agent().icon }}</mat-icon>
      </span>
      <div class="name">
        <div class="id">
          <span>{{ agent().id }}</span>
          <span class="hi">{{ agent().hi }}</span>
        </div>
        <div class="role" [matTooltip]="agent().role" matTooltipShowDelay="500">{{ agent().role }}</div>
      </div>
      <span class="sn-chip sn-chip--sm grade" [style.--c]="gradeColor()" [matTooltip]="gradeLabel() + ' · ' + gradeHint()">
        <mat-icon>{{ gradeIcon() }}</mat-icon>{{ agent().grade.slice(0, 2) }}
      </span>
    </div>

    @if (live(); as s) {
      <div class="foot">
        <span class="sn-dot sn-dot--pulse" [matTooltip]="'Active · ' + gradeHint().toLowerCase()"></span>
        <span class="meta"><b class="sn-mono">{{ s.n.toLocaleString('en-IN') }}</b> calls today</span>
        <span class="bars" aria-hidden="true" [style.--c]="agent().color">
          @for (b of s.bars; track $index) {
            <i [style.height.px]="2 + b * 12" [style.opacity]="0.35 + b * 0.55"></i>
          }
        </span>
      </div>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; cursor: pointer; outline: none; }
    :host(:focus-visible) { border-color: var(--sn-ink); }
    .top { display: flex; align-items: flex-start; gap: 10px; }
    .name { flex: 1; min-width: 0; }
    .id { display: flex; align-items: baseline; gap: 6px; font: 600 13.5px/1.25 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); white-space: nowrap; }
    .hi { font: 400 12.5px var(--sn-font); color: var(--sn-text-3); overflow: hidden; text-overflow: ellipsis; }
    .role { font: 500 10px/1.3 var(--sn-mono); letter-spacing: .06em; text-transform: none; color: var(--sn-text-3); margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .grade { flex: none; margin-top: 1px; }
    .foot { display: flex; align-items: center; gap: 8px; margin-top: auto; font-size: 11.5px; color: var(--sn-text-3); }
    .meta { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta b { font-weight: 500; color: var(--sn-text); }
    .bars { display: flex; align-items: flex-end; gap: 1.5px; height: 14px; flex: none; }
    .bars i { width: 2.5px; border-radius: 1.5px; background: var(--c); transition: height .8s var(--sn-ease), opacity .8s; }
  `,
})
export class AgentCard {
  agent = input.required<FleetAgent>();
  live = input<AgentLive | undefined>(undefined);
  /** "L4 AUTONOMOUS" → "L4 Autonomous" */
  gradeLabel = computed(() => this.agent().grade.replace(/ (\w)(\w+)/, (_, a: string, b: string) => ' ' + a + b.toLowerCase()));
  gradeColor = computed(() => autonomyColor(this.agent().grade));
  gradeIcon = computed(() => (this.agent().grade.startsWith('L4') ? 'verified' : this.agent().grade.startsWith('L3') ? 'visibility' : 'lightbulb'));
  gradeHint = computed(() =>
    this.agent().grade.startsWith('L4')
      ? 'Acts within a signed policy envelope'
      : this.agent().grade.startsWith('L3')
        ? 'Acts with async human review'
        : 'Only recommends',
  );
}
