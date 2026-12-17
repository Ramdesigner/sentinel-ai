import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MODULES } from '../../core/palette';
import { TriageIntent, UiState } from '../../core/ui-state.service';
import {
  MODULE_NAMES, MONITOR_LENS, PARTY_TYPES, RISKY_PARTIES, SENTINEL_VIEW,
} from '../../data/integrity.data';
import { ENTITIES, TRIAGE_ITEMS } from '../../data/sentinel.data';
import { SN_UI } from '../../shared/ui';

type ModuleId = TriageIntent['module'];

interface TriageCase {
  id: string;
  subject: string;
  entity: string;
  riskScore: number;
  module: ModuleId;
}

interface Party {
  type: string;
  name: string;
  caseId: string;
  why: string;
  score: number;
  module: ModuleId;
  entity: string;
  tier?: number;
}

const MODULE_IDS: ModuleId[] = ['p2p', 'tne', 'loans', 'insurance'];

const MODULE_COLOR: Record<ModuleId, string> = {
  p2p: 'var(--g-blue)',
  tne: 'var(--g-purple)',
  loans: 'var(--g-orange)',
  insurance: 'var(--g-green)',
};

const TYPE_COLOR: Record<string, string> = {
  Employee: 'var(--g-amber)',
  Vendor: 'var(--g-blue)',
  'Agent / intermediary': 'var(--g-purple)',
  'Customer / provider': 'var(--g-pink)',
};

/** Sentinel view tier (1 / 2 / 3) → short label and status colour. */
const TIER: Record<number, { label: string; color: string }> = {
  1: { label: 'Proceed', color: 'var(--g-red)' },
  2: { label: 'Field work', color: 'var(--g-amber)' },
  3: { label: 'No case', color: 'var(--g-green)' },
};

/** original __sc */
function scoreTone(v: number): string {
  return v >= 80 ? 'var(--g-red)' : v >= 60 ? 'var(--g-amber)' : 'var(--g-green)';
}

/** Integrity 360 — Command View (original: `__I360`, screen "i360"). */
@Component({
  selector: 'sn-integrity-360-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  templateUrl: './integrity-360.page.html',
  styleUrl: './integrity-360.page.scss',
})
export class Integrity360Page {
  readonly ui = inject(UiState);

  private readonly items = TRIAGE_ITEMS as Record<ModuleId, TriageCase[]>;
  private readonly views = SENTINEL_VIEW as Record<string, { t: number }>;

  readonly moduleNames = MODULE_NAMES as Record<string, string>;
  readonly moduleColor = MODULE_COLOR;
  readonly typeColor = TYPE_COLOR;
  readonly tierOf = TIER;
  readonly sc = scoreTone;

  readonly parties: Party[] = (RISKY_PARTIES as [string, string, string, string, number][]).map(
    ([type, name, caseId, why, score]) => {
      const found = this.findCase(caseId);
      return {
        type, name, caseId, why, score,
        module: found?.module ?? 'p2p',
        entity: found?.item.entity ?? '',
        tier: this.views[caseId]?.t,
      };
    },
  );

  readonly kpis = [
    { value: '47', label: 'Alerts today', sub: '+12 overnight', icon: 'notifications_active', color: '#007aff', tone: false },
    { value: '8', label: 'Critical flags', sub: '2 new since 06:00', icon: 'priority_high', color: '#ff3b30', tone: true },
    {
      value: String(this.parties.filter((p) => p.type === 'Employee' && p.score >= 80).length),
      label: 'Employees implicated',
      sub: '4 new overnight',
      icon: 'badge', color: '#e88a00', tone: true,
    },
    { value: '₹52.4 Cr', label: 'Fraud detected (est.)', sub: '₹14.8 Cr in recovery', icon: 'currency_rupee', color: '#ff2d55', tone: false },
  ];

  readonly modules = MODULE_IDS.map((id) => {
    const cases = this.items[id] ?? [];
    const lens = (MONITOR_LENS as any[]).find((x) => x[0] === id);
    const act: [string, number][] = lens ? lens[3] : [['Vendor', 0], ['Agent', 0], ['Employee', 0]];
    return {
      id,
      name: MODULES[id].name,
      icon: MODULES[id].icon,
      rules: MODULES[id].rules,
      color: MODULE_COLOR[id],
      open: cases.length,
      critical: cases.filter((c) => c.riskScore >= 80).length,
      employees: act[2][1],
      top: cases[0],
    };
  });

  readonly entities = (ENTITIES as { id: string; name: string; risk: number; alerts: number; critical: number }[]).map(
    (e) => ({
      ...e,
      color: scoreTone(e.risk),
      employees: this.parties.filter((p) => p.entity === e.id && p.type === 'Employee').length,
    }),
  );

  readonly types = (PARTY_TYPES as string[]).map((t) => ({
    id: t,
    count: t === 'All' ? this.parties.length : this.parties.filter((p) => p.type === t).length,
  }));

  readonly ptype = signal('All');
  readonly ent = signal<string | null>(null);
  readonly mod = signal<ModuleId | null>(null);

  readonly shown = computed(() => {
    const type = this.ptype(), ent = this.ent(), mod = this.mod();
    return this.parties
      .filter((p) => (type === 'All' || p.type === type) && (!ent || p.entity === ent) && (!mod || p.module === mod))
      .sort((a, b) => b.score - a.score);
  });

  toggleModule(id: ModuleId) {
    this.mod.update((m) => (m === id ? null : id));
  }

  toggleEntity(id: string) {
    this.ent.update((e) => (e === id ? null : id));
  }

  /** Open a case in Triage and run it. */
  openCase(caseId: string | null) {
    if (!caseId) return;
    const found = this.findCase(caseId);
    if (!found) return;
    this.ui.openTriage({ module: found.module, index: 0, caseId, autoRun: true });
  }

  private findCase(id: string): { module: ModuleId; item: TriageCase } | null {
    for (const module of Object.keys(this.items) as ModuleId[]) {
      const item = this.items[module].find((c) => c.id === id);
      if (item) return { module, item };
    }
    return null;
  }
}
