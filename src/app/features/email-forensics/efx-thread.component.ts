import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EFX_BITS } from './efx-bits';
import { EfxInvestigation } from './efx-investigation.service';
import { EfxReport } from './efx-report.component';
import {
  ALERTS, ALLEGATIONS, ATTACHMENTS, BUILDER_USERS, EXHIBITS, INTENT_COLOR, Intent, SUGGESTIONS, WINDOWS, langOf,
} from './email-forensics.data';

/** SHRAVAN investigation thread — brief, plan, review, report. */
@Component({
  selector: 'efx-thread',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, ...EFX_BITS, EfxReport],
  templateUrl: './efx-thread.component.html',
  styleUrl: './efx-thread.component.scss',
})
export class EfxThread {
  inv = inject(EfxInvestigation);
  alerts = ALERTS;
  allegations = ALLEGATIONS;
  builderUsers = BUILDER_USERS;
  windows = WINDOWS;
  suggestions = SUGGESTIONS;
  attachments = ATTACHMENTS;
  exhibits = EXHIBITS;
  langOf = langOf;
  private scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  constructor() {
    // Original: scroll the thread to the bottom whenever it grows.
    effect(() => {
      this.inv.messages();
      this.inv.busy();
      this.inv.locked();
      this.inv.disposition();
      const el = this.scroller()?.nativeElement;
      if (el) setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }), 30);
    });
  }

  color(i: Intent) { return INTENT_COLOR[i]; }
}
