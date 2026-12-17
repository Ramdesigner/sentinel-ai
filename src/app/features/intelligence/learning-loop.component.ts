import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal } from '@angular/core';
import { G } from '../../core/palette';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { linesOption } from '../../shared/charts/chart';
import { LIVE_RULES, LOOP_STAGES, PROPOSED_RULES } from './intelligence.data';

/** Intelligence — the learning loop, live rules and proposals awaiting ratification (original component `Fv`). */
@Component({
  selector: 'sn-learning-loop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './learning-loop.component.html',
  styleUrl: './learning-loop.component.scss',
})
export class LearningLoop {
  readonly engine = output<void>();
  readonly G = G;
  readonly stages = LOOP_STAGES;
  readonly rules = LIVE_RULES;
  readonly proposals = PROPOSED_RULES;

  /** original: t — ratified proposals */
  readonly ratified = signal<Record<string, boolean>>({});
  /** "Request more evidence" acknowledgement (visual only) */
  readonly evidence = signal<Record<string, boolean>>({});
  /** Which loop stage the travelling highlight is on */
  readonly active = signal(0);

  // ── Live-rule popup ────────────────────────────────────────────────────────
  readonly selRule = signal(-1);
  readonly rule = computed(() => (this.selRule() >= 0 ? LIVE_RULES[this.selRule()] : null));
  /** Precision last quarter → this quarter (the data holds the current value and the q/q change). */
  readonly ruleTrendOpts = computed(() => {
    const r = this.rule();
    if (!r) return null;
    const prev = +(r.prec - r.dp).toFixed(1);
    return linesOption(['Last quarter', 'This quarter'], [{ name: 'Precision', data: [prev, r.prec], color: r.oc, area: true, smooth: false }], {
      suffix: '%', yMin: Math.floor(prev - 3), yMax: 100, legend: false,
    });
  });

  constructor() {
    const id = setInterval(() => this.active.update((a) => (a + 1) % this.stages.length), 1500);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  ratify(id: string) {
    this.ratified.update((r) => ({ ...r, [id]: true }));
  }
  requestEvidence(id: string) {
    this.evidence.update((r) => ({ ...r, [id]: true }));
  }
  /** "LIVE · v3" → "v3" */
  version(st: string) {
    return st.split(' \xB7 ')[1] ?? st;
  }
}
