import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { UiState } from '../../core/ui-state.service';
import { PROACTIVE_ALERTS } from '../../data/sentinel.data';
import { SnModal } from '../../shared/modal';

type Sev = 'all' | 'critical' | 'high' | 'medium' | 'info';

/** Proactive Alerts — original: `e === "proactive"` view inside `gc`. */
@Component({
  selector: 'sn-alerts-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './alerts.page.html',
  styleUrl: './alerts.page.scss',
})
export class AlertsPage {
  private ui = inject(UiState);
  readonly G = G;
  readonly alerts: any[] = PROACTIVE_ALERTS;
  readonly filter = signal<Sev>('all');
  readonly acked = signal<Set<string>>(new Set());
  /** Alert open in the detail popup (by id). */
  readonly selected = signal<string | null>(null);
  readonly sel = computed(() => this.alerts.find((a) => a.id === this.selected()) ?? null);
  readonly selIdx = computed(() => this.visible().findIndex((a) => a.id === this.selected()));

  readonly sevs: { id: Sev; l: string }[] = [
    { id: 'all', l: 'All' },
    { id: 'critical', l: 'Critical' },
    { id: 'high', l: 'High' },
    { id: 'medium', l: 'Medium' },
    { id: 'info', l: 'Info' },
  ];
  count(id: Sev) { return id === 'all' ? this.alerts.length : this.alerts.filter((a) => a.severity === id).length; }

  readonly visible = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.alerts : this.alerts.filter((a) => a.severity === f);
  });
  /** Feed grouped by day ("Today" / "Yesterday"), keeping the original order. */
  readonly groups = computed(() => {
    const out: { day: string; items: any[] }[] = [];
    for (const a of this.visible()) {
      const day = String(a.time).split(',')[0];
      let g = out.find((x) => x.day === day);
      if (!g) out.push((g = { day, items: [] }));
      g.items.push(a);
    }
    return out;
  });

  // ── KPI strip ─────────────────────────────────────────────────────────────
  readonly critical = this.count('critical');
  readonly high = this.count('high');
  readonly today = this.alerts.filter((a) => String(a.time).startsWith('Today')).length;
  readonly openCount = computed(() => this.alerts.length - this.acked().size);

  sevColor(s: string) {
    return s === 'critical' ? G.red : s === 'high' ? G.orange : s === 'medium' ? G.amber : G.indigo;
  }
  sevIcon(s: string) {
    return s === 'critical' ? 'crisis_alert' : s === 'high' ? 'warning' : s === 'medium' ? 'error' : 'auto_awesome';
  }
  clock(t: string) { return String(t).split(',')[1]?.trim() ?? t; }
  /** The sentence in the alert detail that carries Sentinel's recommendation, if any. */
  recommendation(a: any): string | null {
    const m = String(a.detail).match(/(Recommend[^.]*\.)/);
    return m ? m[1] : null;
  }

  isAcked(id: string) { return this.acked().has(id); }
  toggleAck(id: string, ev: Event) {
    ev.stopPropagation();
    this.acked.update((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }
  ackAll() { this.acked.set(new Set(this.alerts.map((a) => a.id))); }
  open(id: string) { this.selected.set(id); }
  step(d: number) {
    const n = this.visible()[this.selIdx() + d];
    if (n) this.selected.set(n.id);
  }
  openTriage(ev: Event) { ev.stopPropagation(); this.selected.set(null); this.ui.go('command'); }
  openCases(ev: Event) { ev.stopPropagation(); this.selected.set(null); this.ui.go('cases'); }

  // ── Popup helpers ─────────────────────────────────────────────────────────
  /** The detail broken into individual signals (sentences), without the recommendation. */
  signals(a: any): string[] {
    const rec = this.recommendation(a);
    return this.sentences(a).filter((x) => x !== rec);
  }
  /** Other alerts raised on the same entity. */
  related(a: any): any[] { return this.alerts.filter((x) => x.id !== a.id && x.entity === a.entity && a.entity !== 'ALL'); }
  private sentences(a: any): string[] {
    const parts = String(a.detail).split(/(?<=[.!?])\s+(?=[A-Z0-9'‘"₹])/);
    const out: string[] = [];
    for (const p of parts) {
      const prev = out[out.length - 1];
      if (prev && /\b(Pvt|Ltd|Co|Inc|No|vs|Mr|Mrs|Dr|Rs)\.$/.test(prev)) out[out.length - 1] = prev + ' ' + p;
      else out.push(p);
    }
    return out;
  }
}
