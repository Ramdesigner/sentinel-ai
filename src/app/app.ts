import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { MatMenuModule } from '@angular/material/menu';
import { SN_UI } from './shared/ui';
import { NAV_GROUPS, NAV_ITEMS, pathFor } from './core/nav';
import { MODULE_LIST } from './core/palette';
import { UiState } from './core/ui-state.service';
import { AskSentinel, KnowledgeBase, TourBar } from './layout/overlays';
import { TOUR_STEPS } from './layout/tour';
import { PROACTIVE_ALERTS, TRIAGE_ITEMS } from './data/sentinel.data';
import { CASE_DEFS, WARRANTY_MODULE } from './features/warranty/warranty.data';
import { PAGE_GUIDES } from './core/page-guides';
import { SnModal } from './shared/modal';
import { SnBrandMark } from './shared/brand-mark';
import { LandingComponent } from './features/landing/landing.component';
import { SplashComponent } from './features/landing/splash.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatMenuModule, SnModal, SnBrandMark, ...SN_UI, AskSentinel, KnowledgeBase, TourBar, LandingComponent, SplashComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '(document:keydown)': 'onKey($event)' },
})
export class App {
  ui = inject(UiState);
  private router = inject(Router);
  groups = NAV_GROUPS;
  criticalAlerts = (PROACTIVE_ALERTS as { severity: string }[]).filter((a) => a.severity === 'critical').length;
  /** Triage modules shown as a sub-menu under Triage, with their open case counts. */
  triageModules = [
    ...MODULE_LIST.map((m) => ({ id: m.id, label: m.id === 'tne' ? 'T&E' : m.id === 'insurance' ? 'Claims' : m.short, color: m.color, count: (TRIAGE_ITEMS[m.id] ?? []).length })),
    { id: WARRANTY_MODULE.id, label: WARRANTY_MODULE.short, color: WARRANTY_MODULE.color, count: CASE_DEFS.length },
  ];
  now = signal(new Date());
  /** Splash animation: on every app open, and again when entering the dashboard. */
  splash = signal<'on' | 'leaving' | 'off'>('on');
  /** Name of the page being entered (empty for the opening splash). */
  splashTo = signal('');
  private pending: { screen: 'i360' | 'monitor' | 'command'; focus: 'amber' | null } | null = null;

  private url = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map((e) => (e as NavigationEnd).urlAfterRedirects)),
    { initialValue: this.router.url },
  );
  current = computed(() => {
    const p = (this.url() || '').split(/[/?#]/).filter(Boolean)[0] || 'monitor';
    return NAV_ITEMS.find((n) => n.path === p) ?? NAV_ITEMS[0];
  });
  /** The Triage module in the address (P2P when none is given), or null away from Triage. */
  triageModule = computed(() => {
    if (this.current().id !== 'command') return null;
    return new URLSearchParams((this.url() || '').split('?')[1] ?? '').get('module') ?? 'p2p';
  });
  toggleTriageMenu(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.ui.triageMenuOpen.update((o) => !o);
  }
  guide = computed(() => PAGE_GUIDES[this.current().path] ?? null);
  guideOpen = signal(false);
  /** Pages where the user turned the guide strip ON (off by default — the Guide button always opens it). */
  private shownGuides = signal<string[]>(JSON.parse(localStorage.getItem('sn-guides-shown') || '[]'));
  guideVisible = computed(() => !!this.guide() && this.shownGuides().includes(this.current().path));
  toggleGuide() {
    const p = this.current().path;
    const list = this.shownGuides();
    const next = list.includes(p) ? list.filter((x) => x !== p) : [...list, p];
    this.shownGuides.set(next);
    localStorage.setItem('sn-guides-shown', JSON.stringify(next));
  }
  currentGroup = computed(() => NAV_GROUPS.find((g) => g.items.includes(this.current()))?.label ?? '');

  constructor() {
    const t = setInterval(() => this.now.set(new Date()), 1000);
    // Below 1280px the side nav collapses to an icon rail so content keeps its room.
    const mq = window.matchMedia('(max-width: 1279px)');
    const apply = () => this.ui.navCollapsed.set(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    // The page scrolls inside .outlet (not the window), so reset it on every navigation.
    const nav = this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      document.querySelector('.outlet')?.scrollTo({ top: 0 });
      this.guideOpen.set(false);
    });
    inject(DestroyRef).onDestroy(() => { clearInterval(t); mq.removeEventListener('change', apply); nav.unsubscribe(); });
  }

  clock = computed(() =>
    this.now().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }),
  );

  /** Landing → dashboard: play the splash, then reveal the chosen page as it fades. */
  onLandingOpen(e: { screen: 'i360' | 'monitor' | 'command'; focus: 'amber' | null }) {
    this.pending = e;
    this.splashTo.set({ i360: 'Integrity 360', monitor: 'Live Monitor', command: 'Triage' }[e.screen]);
    this.splash.set('on');
  }

  onSplashLeaving() {
    this.splash.set('leaving');
    const e = this.pending;
    if (!e) return;
    this.pending = null;
    this.ui.focusAmber.set(e.focus === 'amber');
    this.ui.landingOpen.set(false);
    // On-Demand Triage card features E-2207 (first in the P2P queue) → open it selected.
    if (e.screen === 'command') this.ui.triageIntent.set({ module: 'p2p', index: 0 });
    this.router.navigate(['/', pathFor(e.screen)]);
  }

  onSplashDone() {
    this.splash.set('off');
  }

  startTour() {
    this.ui.askOpen.set(false);
    this.ui.tourStep.set(0);
    this.ui.tourOn.set(true);
    this.ui.go(TOUR_STEPS[0].view);
  }

  onKey(e: KeyboardEvent) {
    if (this.splash() !== 'off') return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
    if (e.key === 'Escape') {
      if (this.ui.landingOpen() && !this.ui.askOpen() && !this.ui.kbOpen()) { this.ui.landingOpen.set(false); return; }
      this.ui.tourOn.set(false);
      this.ui.askOpen.set(false);
      this.ui.kbOpen.set(false);
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.ui.askOpen.update((v) => !v);
      return;
    }
    if (typing || this.ui.landingOpen()) return;
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'p') {
      this.ui.tourOn() ? this.ui.tourOn.set(false) : this.startTour();
    }
    if (this.ui.tourOn() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const i = Math.max(0, Math.min(TOUR_STEPS.length - 1, this.ui.tourStep() + (e.key === 'ArrowRight' ? 1 : -1)));
      this.ui.tourStep.set(i);
      this.ui.go(TOUR_STEPS[i].view);
    }
  }
}
