/**
 * Shared pieces for the employee-integrity features.
 *   <sn-pii-panel [caseId]="item.id" />   — identifiers shown as tokens; role-gated, logged reveal
 *   <sn-trigger-badge [caseId]="item.id" /> — what raised the case (DIA · ICAT / Microsoft Purview)
 */
import { ChangeDetectionStrategy, Component, Injectable, computed, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PII_VAULT, PII_VAULT_BY_CASE, TRIGGER_SOURCES } from '../data/integrity.data';

/** original __PIIst — one masked/revealed state for the whole app. */
@Injectable({ providedIn: 'root' })
export class PiiState {
  readonly revealed = signal(false);
  readonly log = signal<string[]>([]);
  set(on: boolean) {
    this.revealed.set(on);
    if (on) {
      const t = new Date().toLocaleTimeString('en-IN', { hour12: false });
      this.log.update((l) => [`${t} · revealed by Vigilance reviewer · reason: case review`, ...l]);
    }
  }
}

@Component({
  selector: 'sn-pii-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <section class="pii" [class.on]="pii.revealed()">
      <div class="head">
        <span class="ic"><mat-icon class="fill">{{ pii.revealed() ? 'lock_open' : 'lock' }}</mat-icon></span>
        <div class="tx">
          <div class="t">{{ pii.revealed() ? 'Personal data revealed — Vigilance role · this action is logged' : 'Personal data masked — identifiers shown as tokens' }}</div>
          <div class="s">AI models only ever see tokens. Matching works on tokens, so the evidence is complete without exposing personal data.</div>
        </div>
        <button class="sn-btn sn-btn--sm" (click)="pii.set(!pii.revealed())">
          <mat-icon>{{ pii.revealed() ? 'visibility_off' : 'key' }}</mat-icon>{{ pii.revealed() ? 'Mask again' : 'Reveal (Vigilance role)' }}
        </button>
      </div>
      <div class="grid">
        @for (v of vault(); track v[0]) {
          <div class="cell"><span class="l">{{ v[0] }}</span><span class="v sn-mono">{{ pii.revealed() ? v[2] : v[1] }}</span></div>
        }
      </div>
      @if (pii.revealed() && pii.log().length) {
        <div class="audit sn-mono"><mat-icon class="xs">history</mat-icon>Audit log: {{ pii.log()[0] }}</div>
      }
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    .pii { --c: var(--g-green); background: var(--sn-surface); border: 1px solid color-mix(in srgb, var(--c) 35%, var(--sn-border)); border-radius: var(--sn-r); padding: 14px; transition: border-color .25s; }
    .pii.on { --c: var(--g-amber); }
    .head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .ic { width: 32px; height: 32px; flex: none; border-radius: 9px; display: grid; place-items: center; color: #fff; background: var(--c);
      mat-icon { font-size: 18px; width: 18px; height: 18px; } }
    .tx { flex: 1; min-width: 220px; }
    .t { font: 600 13px/1.35 var(--sn-font-display); color: var(--sn-text); }
    .s { font-size: 12px; color: var(--sn-text-2); margin-top: 2px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; margin-top: 12px; }
    .cell { display: flex; flex-direction: column; gap: 3px; padding: 8px 10px; border-radius: 10px; background: var(--sn-surface-2); min-width: 0; }
    .l { font-size: 11px; color: var(--sn-text-2); }
    .v { font-size: 12px; font-weight: 600; color: var(--sn-text); overflow-wrap: anywhere; }
    .audit { display: flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 11px; color: var(--sn-text-2); }
  `,
})
export class SnPiiPanel {
  caseId = input<string>('');
  pii = inject(PiiState);
  vault = computed<string[][]>(() => (PII_VAULT_BY_CASE as Record<string, string[][]>)[this.caseId()] ?? PII_VAULT);
}

@Component({
  selector: 'sn-trigger-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <span class="l">Triggered by</span>
    @for (s of sources(); track s) {
      <span class="sn-chip sn-chip--sm" [style.--c]="s === 'PURVIEW' ? 'var(--g-purple)' : 'var(--g-blue)'">
        <mat-icon>{{ s === 'PURVIEW' ? 'shield' : 'monitoring' }}</mat-icon>{{ s === 'PURVIEW' ? 'Microsoft Purview' : 'DIA · ICAT' }}
      </span>
    }
  `,
  styles: `:host { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; } .l { font-size: 11.5px; color: var(--sn-text-3); }`,
})
export class SnTriggerBadge {
  caseId = input<string>('');
  sources = computed<string[]>(() => (TRIGGER_SOURCES as Record<string, string[]>)[this.caseId()] ?? ['DIA']);
}
