import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EFX_BITS } from './efx-bits';
import { EfxState } from './efx-state.service';
import { ALERTS, EmailAlert } from './email-forensics.data';

/** LIVE ALERTS — rules fired · awaiting review. */
@Component({
  selector: 'efx-alerts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, ...EFX_BITS],
  template: `
    <section>
      <header class="head">
        <span class="sn-dot sn-dot--pulse" style="--c: var(--g-red)"></span>
        <span class="sn-card__title">Live alerts</span>
        <span class="sub">Awaiting review</span>
        <span class="sn-spacer"></span>
        <span class="sn-chip sn-chip--sm" style="--c: var(--g-red)"><mat-icon>notifications_active</mat-icon>{{ open() }} open</span>
      </header>

      <div class="grid">
        @for (a of alerts; track a.id) {
          @let parties = route(a);
          <article class="sn-card mail sn-enter" [style.--i]="$index" [class.done]="s.triaged()[a.id]">
            <div class="top">
              <span class="rule sn-mono" [matTooltip]="a.ruleName">{{ a.rule }}</span>
              <span class="sn-chip sn-chip--sm" [style.--c]="a.sev">{{ sevLabel(a.sevL) }}</span>
              <span class="sn-spacer"></span>
              <span class="time sn-mono">{{ a.t }}</span>
            </div>

            <div class="rn sn-ellipsis" [matTooltip]="a.ruleName">{{ a.ruleName }}</div>

            <div class="from" [matTooltip]="s.mask(a.who)">
              <efx-avatar [addr]="a.who" [size]="22" [masked]="s.masked()" />
              <span class="addr sn-mono sn-ellipsis">{{ parties[0] }}</span>
              @if (parties[1]) {
                <mat-icon class="arr">arrow_forward</mat-icon>
                <span class="addr to sn-mono sn-ellipsis">{{ parties[1] }}</span>
              }
            </div>

            <p class="snip"><efx-quote [text]="a.snip" /></p>

            <div class="tags"><efx-intent [intent]="a.int" /></div>
            <div class="foot">
              <span class="sn-spacer"></span>
              @if (s.triaged()[a.id]) {
                <button class="sn-btn sn-btn--sm" disabled><mat-icon>check</mat-icon>Triaged</button>
                <button class="sn-icon-btn xs" matTooltip="Open case in Triage" aria-label="Open case in Triage" (click)="s.openCase()"><mat-icon>open_in_new</mat-icon></button>
              } @else {
                <button class="sn-btn sn-btn--sm" (click)="s.triage(a.id)">Triage</button>
              }
              <button class="sn-btn sn-btn--filled sn-btn--sm" (click)="s.investigateAlert(a)">Investigate</button>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; min-height: 24px; }
    .head .sn-card__title { flex: none; }
    .sub { font-size: 12px; color: var(--sn-text-3); }
    .tags { display: flex; margin-top: auto; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .mail {
      display: flex; flex-direction: column; gap: 8px; padding: 12px 14px;
      transition: box-shadow .2s var(--sn-ease), border-color .2s var(--sn-ease), opacity .3s;
    }
    .mail:hover { box-shadow: var(--sn-shadow-2); border-color: var(--sn-border-strong); }
    .mail.done { opacity: .55; }
    .top { display: flex; align-items: center; gap: 6px; }
    .rule { font-size: 12px; font-weight: 600; color: var(--sn-text); }
    .time { font-size: 11px; color: var(--sn-text-3); }
    .rn { font-size: 12px; color: var(--sn-text-2); margin-top: -4px; }
    .from { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .addr { font-size: 11.5px; color: var(--sn-text); min-width: 0; }
    .addr.to { color: var(--sn-text-2); }
    .arr { font-size: 13px; width: 13px; height: 13px; flex: none; color: var(--sn-text-3); }
    .snip { font-size: 13px; line-height: 1.5; color: var(--sn-text); flex: 1; }
    .foot { display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px solid var(--sn-border); flex-wrap: wrap; }
    .sn-icon-btn.xs { width: 28px; height: 28px; }
    .sn-icon-btn.xs .mat-icon { font-size: 16px; width: 16px; height: 16px; }
  `,
})
export class EfxAlerts {
  s = inject(EfxState);
  alerts = ALERTS;
  open = computed(() => ALERTS.filter((a) => !this.s.triaged()[a.id]).length);

  /** Sender / recipient (masked when pseudonymised review is on). */
  route(a: EmailAlert): string[] {
    return this.s.mask(a.who).split('→').map((p) => p.trim());
  }
  sevLabel(l: string) { return l.charAt(0) + l.slice(1).toLowerCase(); }
}
