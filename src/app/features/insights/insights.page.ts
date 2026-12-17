import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UiState } from '../../core/ui-state.service';
import { INSIGHT_ENTITIES, INSIGHT_TIMELINES } from '../../data/integrity.data';
import { SnPageHeader } from '../../shared/ui';
import { openCase } from '../decision-matrix/open-case';

type Rag = 'R' | 'A' | 'G';
/** name, id / company, module, score, rating, driver shares (unused here), reason, case id */
type Entity = [string, string, string, number, Rag, number[], string, string];
/** date, event, module, source, severity ('r' | 'a' | '') */
type TimelineEvent = [string, string, string, string, string];

const ENTITIES = INSIGHT_ENTITIES as Record<string, Entity[]>;
const TIMELINES = INSIGHT_TIMELINES as Record<string, TimelineEvent[]>;
const ALL: Entity[] = Object.values(ENTITIES).flat();

const RAG: Record<Rag, { name: string; color: string }> = {
  R: { name: 'Red', color: 'var(--g-red)' },
  A: { name: 'Amber', color: 'var(--g-amber)' },
  G: { name: 'Green', color: 'var(--g-green)' },
};

const MODULE_COLORS: Record<string, string> = {
  P2P: 'var(--g-blue)',
  'T&E': 'var(--g-purple)',
  Loans: 'var(--g-orange)',
  Insurance: 'var(--g-green)',
  DIA: 'var(--g-grey)',
  PURVIEW: 'var(--g-teal)',
  CASE: 'var(--g-red)',
};

@Component({
  selector: 'sn-insights-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, SnPageHeader],
  templateUrl: './insights.page.html',
  styleUrl: './insights.page.scss',
})
export class InsightsPage {
  private ui = inject(UiState);
  private timelineCard = viewChild<ElementRef<HTMLElement>>('timelineCard');

  readonly rag = RAG;
  readonly tabs = Object.keys(ENTITIES).map((name) => ({ name, n: ENTITIES[name].length }));
  readonly tab = signal('Employee');
  readonly selected = signal('E-2207 · Sr Manager, Legal');

  readonly rows = computed(() => ENTITIES[this.tab()]);
  readonly entity = computed(() => ALL.find((x) => x[0] === this.selected()) ?? null);

  /** The entity's recorded history, or a minimal one built from its rating row. */
  readonly timeline = computed<TimelineEvent[]>(() => {
    const e = this.entity();
    return TIMELINES[this.selected()] ?? (e ? [
      ['—', 'First seen in master data', e[2], 'Onboarding record', ''],
      ['Recent', 'Alert raised', e[2], e[6], 'a'],
      ['Now', 'Under review', 'CASE', e[7], 'a'],
    ] : []);
  });

  moduleColor(m: string) {
    return MODULE_COLORS[m] ?? 'var(--g-grey)';
  }
  eventColor(severity: string) {
    return severity === 'r' ? RAG.R.color : severity === 'a' ? RAG.A.color : 'var(--sn-text-3)';
  }
  setTab(name: string) {
    this.tab.set(name);
    this.selected.set(ENTITIES[name][0][0]);
  }

  select(name: string) {
    this.selected.set(name);
    // When the timeline is stacked under the table (narrow screens) bring it into view.
    const card = this.timelineCard()?.nativeElement;
    const table = card?.previousElementSibling as HTMLElement | null;
    if (card && table && card.offsetTop > table.offsetTop) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  open(caseId: string) {
    openCase(this.ui, caseId);
  }
}
