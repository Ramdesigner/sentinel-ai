import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { UiState } from '../../core/ui-state.service';
import { EmailAlert } from './email-forensics.data';

export type EfxMode = 'continuous' | 'ondemand';
export type EfxSeed =
  | { type: 'alert'; alert: EmailAlert; k: number }
  | { type: 'prompt'; text: string; att?: string[]; k: number };

/** Page-scoped state shared by the Email Forensics sub-components (provided by the page). */
@Injectable()
export class EfxState {
  private ui = inject(UiState);

  readonly mode = signal<EfxMode>('continuous');
  /** Seed handed from continuous mode to the on-demand investigation (original `y`). */
  readonly seed = signal<EfxSeed | null>(null);
  /** Live indexed counter (original `t`, +3..16 every 900ms). */
  readonly indexed = signal(1284312);
  readonly indexedSpark = signal<number[]>([9, 11, 7, 12, 10, 14, 9, 13, 11, 12]);
  /** Triaged alert ids (original `w`). */
  readonly triaged = signal<Record<string, boolean>>({});
  /** Pseudonymised review toggle (original `x`). */
  readonly masked = signal(false);

  constructor() {
    const id = setInterval(() => {
      const d = Math.floor(Math.random() * 14) + 3;
      this.indexed.update((v) => v + d);
      this.indexedSpark.update((s) => [...s.slice(-15), d]);
    }, 900);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  /** Investigation popup (hosts the on-demand flow over the continuous view). */
  readonly investigating = signal(false);

  /** Investigate from continuous mode opens the same multi-step flow in a large popup. */
  investigateAlert(alert: EmailAlert) {
    this.seed.set({ type: 'alert', alert, k: Date.now() });
    if (this.mode() === 'continuous') this.investigating.set(true);
  }
  investigatePrompt(text: string) {
    this.seed.set({ type: 'prompt', text, k: Date.now() });
    if (this.mode() === 'continuous') this.investigating.set(true);
  }
  /** Keep the investigation and move it into the full On-demand view. */
  continueInOndemand() {
    this.investigating.set(false);
    this.mode.set('ondemand');
  }
  triage(id: string) {
    this.triaged.update((t) => ({ ...t, [id]: true }));
  }
  /** Original prop `onOpenCase`. */
  openCase() {
    this.ui.openTriage({ module: 'p2p', index: 0, caseId: 'SEN-P2P-0891', tab: 'emails' });
  }

  /** Original `D(p)`: pseudonymise every party of an "a → b" route when masking is on. */
  mask(route: string): string {
    if (!this.masked()) return route;
    return route
      .split('→')
      .map((part) => {
        const s = part.trim();
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) & 65535;
        return '⬡ cust-' + h.toString(16).padStart(4, '0');
      })
      .join(' → ');
  }
}
