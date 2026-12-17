import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { SnPiiPanel } from '../../../shared/integrity-ui';
import { ACTOR_LENS } from '../../../data/integrity.data';
import { TabId } from '../triage.lib';
import { statementsOf } from '../integrity.lib';
import { TriSummary } from './summary-tab.component';
import { TriSentinelView, ViewDecision } from './sentinel-view.component';
import { TriEmployeeLens } from './employee-lens.component';
import { TriMoneyTrail, hasMoneyBlocks } from './money-trail.component';

type Segment = 'overview' | 'lens' | 'money';

/** Summary tab: Overview (Sentinel view + verdict) · Employee lens · Money trail & controls. */
@Component({
  selector: 'tri-case-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnPiiPanel, TriSummary, TriSentinelView, TriEmployeeLens, TriMoneyTrail],
  template: `
    @if (segments().length > 1) {
      <div class="sn-tabs seg" role="tablist" aria-label="Summary sections">
        @for (s of segments(); track s.id) {
          <button class="sn-tab" role="tab" [class.active]="seg() === s.id" [attr.aria-selected]="seg() === s.id" (click)="seg.set(s.id)">
            <mat-icon>{{ s.icon }}</mat-icon>{{ s.label }}
          </button>
        }
      </div>
    }
    @switch (seg()) {
      @case ('overview') {
        <tri-sentinel-view [caseId]="it().id" [(decision)]="decision" />
        <tri-summary [it]="it()" (openTab)="openTab.emit($event)" />
      }
      @case ('lens') {
        @if (hasPii()) { <sn-pii-panel [caseId]="it().id" /> }
        <tri-employee-lens [it]="it()" />
      }
      @case ('money') { <tri-money-trail [it]="it()" /> }
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .seg { align-self: flex-start; max-width: 100%; }
  `,
})
export class TriCaseSummary {
  it = input.required<any>();
  openTab = output<TabId>();

  private id = computed<string>(() => this.it().id);
  seg = linkedSignal<string, Segment>({ source: this.id, computation: () => 'overview' });
  /** Reviewer's Accept / Override, kept while switching sections of the same case. */
  decision = linkedSignal<string, ViewDecision>({ source: this.id, computation: () => null });
  hasPii = computed(() => statementsOf(this.it()).length > 0);
  segments = computed(() => {
    const list: { id: Segment; label: string; icon: string }[] = [{ id: 'overview', label: 'Overview', icon: 'balance' }];
    if (ACTOR_LENS[this.id()]) list.push({ id: 'lens', label: 'Employee lens', icon: 'person_search' });
    if (hasMoneyBlocks(this.id())) list.push({ id: 'money', label: 'Money trail & controls', icon: 'currency_exchange' });
    return list;
  });
}
