import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { G } from '../../core/palette';
import { CASES } from '../../data/sentinel.data';

type StatusFilter = 'Under Review' | 'Escalated' | 'Open' | 'All';

/** Investigation Workbench — original: `e === "cases"` view inside `gc`. */
@Component({
  selector: 'sn-cases-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './cases.page.html',
  styleUrl: './cases.page.scss',
})
export class CasesPage {
  readonly G = G;
  readonly cases: any[] = CASES;
  readonly filters: StatusFilter[] = ['Under Review', 'Escalated', 'Open', 'All'];
  readonly filter = signal<StatusFilter>('All');
  /** Case whose detail popup is open (id), or null. */
  readonly selId = signal<string | null>(null);

  count(f: StatusFilter) { return f === 'All' ? this.cases.length : this.cases.filter((c) => c.status === f).length; }
  readonly visible = computed(() => {
    const f = this.filter();
    return f === 'All' ? this.cases : this.cases.filter((c) => c.status === f);
  });

  // ── KPI strip ─────────────────────────────────────────────────────────────
  readonly escalated = this.count('Escalated');
  readonly critical = this.cases.filter((c) => c.priority === 'Critical').length;
  /** Sum of "₹2.8 Cr" / "₹28.4 L" exposures, in crore. */
  readonly totalExposureCr = Math.round(this.cases.reduce((a, c) => a + this.toCr(c.exposure), 0) * 10) / 10;

  isOpen(id: string) { return this.selId() === id; }
  openCase(id: string) { this.selId.set(id); }

  // ── Detail popup ────────────────────────────────────────────────────────
  readonly selIndex = computed(() => this.visible().findIndex((c) => c.id === this.selId()));
  readonly sel = computed(() => this.visible()[this.selIndex()] ?? this.cases.find((c) => c.id === this.selId()) ?? null);
  step(d: number) {
    const c = this.visible()[this.selIndex() + d];
    if (c) this.selId.set(c.id);
  }
  daysLeft(c: any) { return Math.max(0, this.slaDays(c) - c.daysOpen); }

  private toCr(s: string) {
    const n = parseFloat(String(s).replace(/[^\d.]/g, '')) || 0;
    return /L\b|L$/.test(s) ? n / 100 : n;
  }
  statusColor(s: string) { return s === 'Escalated' ? G.red : s === 'Under Review' ? G.amber : G.indigo; }
  statusIcon(s: string) { return s === 'Escalated' ? 'priority_high' : s === 'Under Review' ? 'manage_search' : 'folder_open'; }
  priorityColor(p: string) { return p === 'Critical' ? G.red : G.amber; }
  /** SLA length in days (original: ceil((deadline - opened) / 1 day)). */
  slaDays(c: any) { return Math.ceil((new Date(c.deadline).getTime() - new Date(c.opened).getTime()) / 864e5); }
  slaPct(c: any) { return Math.min(100, (c.daysOpen / this.slaDays(c)) * 100); }
  slaColor(c: any) {
    const p = this.slaPct(c);
    return p >= 75 ? G.red : p >= 50 ? G.amber : G.green;
  }
  initials(name: string) {
    if (!name || name === 'Unassigned') return '?';
    return name.replace(/^Dr\.\s*/, '').split('(')[0].trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
  }
  assigneeName(a: string) { return String(a).split('(')[0].trim(); }
  assigneeRole(a: string) { const m = String(a).match(/\(([^)]+)\)/); return m ? m[1] : ''; }

  actorIcon(by: string) {
    if (by === 'Sentinel AI') return 'auto_awesome';
    if (by === 'System') return 'settings';
    if (by === 'Vendor') return 'storefront';
    return 'person';
  }
  actorColor(by: string) {
    if (by === 'Sentinel AI') return G.indigo;
    if (by === 'System') return G.grey;
    if (by === 'Vendor') return G.orange;
    return G.blue;
  }
}
