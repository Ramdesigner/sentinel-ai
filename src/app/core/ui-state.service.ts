import { Injectable, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { pathFor } from './nav';

export type ThemeMode = 'light' | 'dark';

/** A request from another screen to open a specific triage item. */
export interface TriageIntent {
  module: 'p2p' | 'tne' | 'loans' | 'insurance';
  index: number; // index within TRIAGE_ITEMS[module]
  caseId?: string; // when set, wins over index and picks the module that holds it
  tab?: string; // e.g. 'summary' | 'emails' | 'docs'
  autoRun?: boolean;
}

/** App-wide UI state shared by the shell and every screen. */
@Injectable({ providedIn: 'root' })
export class UiState {
  private router = inject(Router);

  readonly theme = signal<ThemeMode>((localStorage.getItem('sn-theme-choice') as ThemeMode) || 'dark');
  readonly navCollapsed = signal(localStorage.getItem('sn-nav') === 'collapsed');
  /** Shift report shows once per browser session. */
  readonly landingOpen = signal(sessionStorage.getItem('sn-landing-seen') !== '1');
  /** Triage sub-menu in the sidebar: open unless the user closed it. */
  readonly triageMenuOpen = signal(localStorage.getItem('sn-triage-menu') !== 'closed');
  readonly askOpen = signal(false);
  readonly kbOpen = signal(false);
  readonly tourOn = signal(false);
  readonly tourStep = signal(0);
  /** Set by the landing "Continuous Monitoring" card when a verdict is awaiting (amber focus). */
  readonly focusAmber = signal(false);
  /** Consumed (and cleared) by the Triage screen. */
  readonly triageIntent = signal<TriageIntent | null>(null);

  constructor() {
    effect(() => {
      const t = this.theme();
      document.documentElement.classList.toggle('dark', t === 'dark');
    });
    effect(() => localStorage.setItem('sn-nav', this.navCollapsed() ? 'collapsed' : 'open'));
    effect(() => localStorage.setItem('sn-triage-menu', this.triageMenuOpen() ? 'open' : 'closed'));
    effect(() => { if (!this.landingOpen()) sessionStorage.setItem('sn-landing-seen', '1'); });
  }

  /** Dark is the default; only an explicit switch is remembered. */
  toggleTheme() {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
    localStorage.setItem('sn-theme-choice', this.theme());
  }

  /** Navigate using an original screen id ("command", "neural", …) or a route path. */
  go(screen: string) {
    this.router.navigate(['/', pathFor(screen)]);
  }

  openTriage(intent: TriageIntent) {
    this.triageIntent.set(intent);
    this.go('command');
  }
}
