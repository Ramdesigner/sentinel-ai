import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { WView, WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';
import { WarrantyOverview } from './overview.view';
import { WarrantyNetwork } from './network.view';
import { WarrantyCases } from './cases.view';
import { WarrantyPatterns } from './patterns.view';
import { WarrantyActions } from './actions.view';
import { WarrantyDrill } from './drill.component';

/** Warranty Integrity module: agent run strip, five views and the shared drill-down side panel. */
@Component({
  selector: 'sn-warranty',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, WarrantyOverview, WarrantyNetwork, WarrantyCases, WarrantyPatterns, WarrantyActions, WarrantyDrill],
  template: `
    @if (s.data(); as D) {
      <div class="stack">
        <section class="sn-card agents">
          <div class="top">
            <div class="ttl">
              <span class="sn-card__title">Warranty Integrity Agents</span>
              <span class="sn-card__sub">{{ D.G['d0'] }} – {{ D.G['d1'] }} · {{ D.G['claims'] }} claims · {{ D.G['dealers'] }} dealers</span>
            </div>
            <button class="sn-btn sn-btn--text" (click)="s.reset()"><mat-icon>restart_alt</mat-icon>Reset</button>
            <button class="sn-btn sn-btn--filled" [disabled]="!!s.current()" (click)="s.runAll()"><mat-icon>play_arrow</mat-icon>{{ s.current() ? 'Running…' : 'Run all agents' }}</button>
          </div>
          <div class="dock">
            @for (a of s.agents(); track a.id) {
              <button class="agent" [class.run]="s.current() === a.id" [class.ok]="s.has(a.id)" (click)="s.dispatch(a.id)"
                      [matTooltip]="s.has(a.id) ? a.result : a.does">
                <span class="ring" [style.--p]="s.has(a.id) ? 1 : s.current() === a.id ? s.progress() : 0"><mat-icon>{{ s.has(a.id) ? 'check' : a.icon }}</mat-icon></span>
                <b>{{ a.name.replace(' agent', '') }}</b>
                @if (s.current() === a.id) { <em>{{ now() }}</em> }
              </button>
            }
          </div>
        </section>

        <nav class="sn-utabs" role="tablist" aria-label="Warranty views">
          @for (v of VIEWS; track v.key) {
            <button class="sn-utab" role="tab" [class.active]="s.view() === v.key" [attr.aria-selected]="s.view() === v.key" (click)="s.view.set(v.key)">
              <mat-icon>{{ v.icon }}</mat-icon>{{ v.label }}
            </button>
          }
        </nav>

        @switch (s.view()) {
          @case ('overview') { <sn-w-overview /> }
          @case ('network') { <sn-w-network /> }
          @case ('cases') { <sn-w-cases /> }
          @case ('patterns') { <sn-w-patterns /> }
          @case ('actions') { <sn-w-actions /> }
        }

        <p class="note">Findings are analytical red flags for investigation and do not by themselves establish fraud. Source: claim register
          ({{ D.G['claims'] }} claims) and job-card attachments ({{ D.G['files'] }} files) supplied for this review. Customer and vehicle identifiers are masked.</p>
      </div>

      <sn-w-drill />
    } @else if (s.failed()) {
      <section class="sn-card empty">
        <mat-icon>error</mat-icon><b>Warranty data did not load</b>
        <span>Check that the <code>warranty</code> folder was uploaded next to index.html.</span>
        <button class="sn-btn" (click)="s.load()">Try again</button>
      </section>
    } @else {
      <section class="sn-card empty"><mat-icon class="sn-spin">progress_activity</mat-icon><span>Loading the claim register…</span></section>
    }
  `,
  styles: [W_STYLES, `
    .top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .ttl { flex: 1; min-width: 280px; display: flex; flex-direction: column; }
    .dock { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
    @media (max-width: 1500px) { .dock { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    .agent { display: grid; grid-template-columns: 34px minmax(0, 1fr); column-gap: 9px; align-items: center; min-height: 54px; text-align: left; font: inherit; color: inherit;
      padding: 9px 10px; border: 1px solid var(--sn-border); border-radius: 10px; background: var(--sn-surface); cursor: pointer; transition: border-color .2s, background .2s; }
    .agent:hover { background: var(--sn-surface-2); border-color: var(--sn-border-strong); }
    .agent.run { border-color: var(--sn-accent); position: relative; overflow: hidden; }
    .agent.run::after { content: ''; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, transparent, color-mix(in srgb, #ffe600 22%, transparent), transparent); animation: w-sweep 1.2s linear infinite; }
    @keyframes w-sweep { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
    .ring { grid-row: span 2; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
      background: conic-gradient(var(--sn-accent) calc(var(--p) * 360deg), var(--sn-surface-3) 0); position: relative; }
    .ring::before { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: var(--sn-surface); }
    .ring mat-icon { position: relative; font-size: 16px; width: 16px; height: 16px; color: var(--sn-text-2); }
    .ok .ring mat-icon { color: var(--g-green); }
    .agent b { font-size: 12.5px; font-weight: 600; color: var(--sn-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .agent:not(.run) b { grid-row: span 2; }
    .agent.run b, .agent.ok b { color: var(--sn-text); }
    .agent.run { background: color-mix(in srgb, #ffe600 5%, var(--sn-surface)); }
    .agent em { font-style: normal; font-size: 11px; color: var(--sn-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sn-utab mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 48px 16px; color: var(--sn-text-2); }
  `],
})
export class WarrantyModule {
  /** The running agent's latest step, without the 'agent ›' prefix. */
  protected now() { return (this.s.console().at(-1) ?? 'Running…').replace(/^[^›]*›\s*/, ''); }
  protected readonly s = inject(WarrantyStore);
  protected readonly VIEWS: { key: WView; label: string; icon: string }[] = [
    { key: 'overview', label: 'Command centre', icon: 'dashboard' },
    { key: 'network', label: 'Collusion network', icon: 'hub' },
    { key: 'cases', label: 'Case files', icon: 'folder_open' },
    { key: 'patterns', label: 'Repeat patterns', icon: 'repeat' },
    { key: 'actions', label: 'Action centre', icon: 'task_alt' },
  ];

  constructor() { void this.s.open(); }
}
