import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UiState } from '../../core/ui-state.service';
import { WEIGHT_DEFAULTS, WEIGHT_SIGNALS } from '../../data/integrity.data';
import { SnPageHeader } from '../../shared/ui';
import { openCase } from './open-case';

type Weights = Record<string, number>;

/** What was observed on the sample case; a threshold set above it stops that signal counting. */
const OBSERVED = { docs: 94, email: 78, ent: 93 };

const MATRIX = [
  ['① Proceed after human review', '② Field work needed', '② Field work needed'],
  ['② Field work needed', '② Field work needed', '③ No case · monitor'],
  ['③ No case · correct & recover', '③ No case · monitor', '③ Close'],
];

const BANDS = [
  { name: 'High', range: '75–100', color: 'var(--g-red)' },
  { name: 'Medium', range: '50–74', color: 'var(--g-amber)' },
  { name: 'Low', range: '0–49', color: 'var(--g-green)' },
];

const EVIDENCE_COLS = ['Verified', 'Partial', 'Weak'];
const EVIDENCE_LABEL = ['verified at source', 'partial', 'weak'];

const cellColor = (t: string) => (t[0] === '①' ? 'var(--g-red)' : t[0] === '②' ? 'var(--g-amber)' : 'var(--g-green)');

@Component({
  selector: 'sn-decision-matrix-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, SnPageHeader],
  templateUrl: './decision-matrix.page.html',
  styleUrl: './decision-matrix.page.scss',
})
export class DecisionMatrixPage {
  private ui = inject(UiState);

  readonly signals = WEIGHT_SIGNALS as [string, string, number][];
  readonly cols = EVIDENCE_COLS;
  readonly thresholds = [
    { key: 'simDoc', label: 'Document near-duplicate', min: 60, max: 99 },
    { key: 'simEmail', label: 'Email phrase match', min: 50, max: 95 },
    { key: 'simEnt', label: 'Entity name match', min: 70, max: 99 },
  ];

  readonly w = signal<Weights>({ ...WEIGHT_DEFAULTS });

  /** The sample case's score, band and evidence strength under the current settings. */
  readonly result = computed(() => {
    const W = this.w();
    const docs = OBSERVED.docs >= W['simDoc'] ? 94 : 33;
    const email = OBSERVED.email >= W['simEmail'] ? 74 : 30;
    const coi = OBSERVED.ent >= W['simEnt'] ? 90 : 27;
    const st: Weights = { dia: 82, email, coi, tprm: 55, docs, money: 100 };
    let tw = 0, sum = 0;
    for (const s of this.signals) {
      tw += W[s[0]];
      sum += (W[s[0]] * st[s[0]]) / 100;
    }
    const schema = docs > 50 && email > 40 ? W['schema'] : Math.round(W['schema'] / 3);
    const score = Math.max(0, Math.min(100, Math.round((tw ? (sum / tw) * 100 * 0.88 : 0) + schema)));
    const band = score >= 75 ? 0 : score >= 50 ? 1 : 2;
    const strong = [st['money'], coi, docs].filter((v) => v >= 80).length;
    const ev = strong >= 2 ? 0 : strong === 1 ? 1 : 2;
    return {
      st, schema, score, band, ev,
      color: BANDS[band].color,
      bandName: BANDS[band].name,
      evidence: EVIDENCE_LABEL[ev],
      decision: MATRIX[band][ev],
    };
  });

  readonly rows = computed(() => {
    const { band, ev } = this.result();
    return BANDS.map((b, bi) => ({
      ...b,
      cells: MATRIX[bi].map((text, ei) => ({ text, color: cellColor(text), on: bi === band && ei === ev })),
    }));
  });

  strengthColor(v: number) {
    return v >= 80 ? 'var(--g-red)' : v >= 50 ? 'var(--g-amber)' : 'var(--g-green)';
  }
  set(key: string, ev: Event) {
    const value = +(ev.target as HTMLInputElement).value;
    this.w.update((w) => ({ ...w, [key]: value }));
  }
  reset() {
    this.w.set({ ...WEIGHT_DEFAULTS });
  }
  open(caseId: string) {
    openCase(this.ui, caseId);
  }
}
