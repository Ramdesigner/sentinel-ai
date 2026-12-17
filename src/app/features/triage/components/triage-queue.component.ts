import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G, MODULES } from '../../../core/palette';
import { AUTO_CLEARED } from '../../../data/sentinel.data';
import { queueColor } from '../triage.lib';
import { WARRANTY_MODULE } from '../../warranty/warranty.data';

/** Left column: module switch + ranked case list (inbox) + collapsible auto-cleared list. */
@Component({
  selector: 'tri-queue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="top">
      <div class="title">
        <span class="sn-avatar-icon xs" [style.--c]="mod().color"><mat-icon>{{ mod().icon }}</mat-icon></span>
        <b>{{ mod().name }}</b>
      </div>
      <div class="explain">
        <span class="qt">{{ items().length }} flagged {{ items().length === 1 ? 'case' : 'cases' }}</span>
        <span class="sub">Ranked by risk score · higher = riskier</span>
      </div>
    </div>

    <div class="list" role="listbox" [attr.aria-label]="mod().tLabel + ' cases'">
      @for (d of items(); track d.id; let i = $index) {
        <button class="item sn-enter" role="option" [attr.aria-selected]="selected() === i" [style.--i]="i" [class.sel]="selected() === i"
          [style.--c]="qc(d.riskScore)" (click)="select.emit(i)" [matTooltip]="d.id + ' · rank #' + d.rank" matTooltipPosition="right" [matTooltipShowDelay]="600">
          <span class="pill sn-num">{{ d.riskScore }}</span>
          <span class="meta">
            <span class="r1"><span class="subj sn-clamp-2">{{ d.subject }}</span></span>
            <span class="exp sn-mono">{{ d.monetaryImpact }}</span>
            <span class="r2">
              <span class="ent sn-ellipsis">{{ d.entity }} · {{ d.category }}</span>
              <sn-sparkline class="spark" [data]="d.trajectory" [color]="qc(d.riskScore)" [width]="44" [height]="14" [dot]="false" />
            </span>
          </span>
        </button>
      } @empty {
        <div class="ac-empty">No flagged cases in this module.</div>
      }
    </div>

    <button class="ac-head" (click)="acOpen.set(!acOpen())" [attr.aria-expanded]="acOpen()">
      <mat-icon class="xs ok">task_alt</mat-icon>
      <span>Auto-cleared</span>
      <span class="sn-mono qn">{{ cleared().length }}</span>
      <span class="ac-hint">low risk, closed by AI</span>
      <span class="sn-spacer"></span>
      <mat-icon class="xs">{{ acOpen() ? 'expand_less' : 'expand_more' }}</mat-icon>
    </button>
    @if (acOpen()) {
      <div class="ac-list">
        @for (c of cleared(); track c.id; let i = $index) {
          <div class="ac sn-enter" [style.--i]="i">
            <mat-icon class="ac-ic">check_circle</mat-icon>
            <div class="ac-b">
              <div class="ac-top"><span class="ac-name sn-ellipsis">{{ c.vendor }}</span><span class="sn-num ac-score">{{ c.score }}</span></div>
              <div class="ac-id sn-mono">{{ c.id }} · {{ c.confidence }}% confident</div>
              <div class="ac-reason">{{ c.entity }} · {{ c.reason }}</div>
            </div>
          </div>
        } @empty {
          <div class="ac-empty">No auto-cleared alerts in this module.</div>
        }
      </div>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 0; }
    .top { padding: 10px 10px 8px; border-bottom: 1px solid var(--sn-border); flex: none; }
    :host { container: q / inline-size; }
    .title { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .title b { font: 600 13.5px var(--sn-font-display); color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .explain { display: flex; flex-direction: column; gap: 1px; padding: 0 2px; }
    .qt { font: 600 13px var(--sn-font-display); letter-spacing: -0.01em; color: var(--sn-text); }
    .sub { font-size: 11.5px; color: var(--sn-text-3); }
    .list { flex: 0 1 auto; min-height: 0; overflow: auto; padding: 4px 0; display: flex; flex-direction: column; }
    .item { --c: var(--g-blue); display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 9px 12px; border: 0; background: none;
      text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: 0; position: relative; min-width: 0;
      transition: background .15s; }
    .item + .item::before { content: ''; position: absolute; left: 56px; right: 12px; top: 0; height: 1px; background: var(--sn-border); }
    .item:hover { background: var(--sn-hover); }
    .item.sel { background: var(--sn-surface-3); box-shadow: inset 3px 0 0 var(--sn-ink); }
    .item.sel::before, .item.sel + .item::before { display: none; }
    .pill { flex: none; width: 34px; height: 26px; border-radius: 7px; display: grid; place-items: center; font-size: 13.5px; font-weight: 600;
      color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }
    .meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .r1, .r2 { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .subj { flex: 1; min-width: 0; font: 500 13px/1.3 var(--sn-font-display); letter-spacing: -0.005em; color: var(--sn-text); }
    .exp { min-width: 0; font-size: 11px; color: var(--sn-text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ent { flex: 1; min-width: 0; font-size: 11.5px; color: var(--sn-text-3); }
    .spark { flex: none; display: block; opacity: .9; }
    .ac-head { flex: none; display: flex; align-items: center; gap: 6px; padding: 10px 12px; border: 0; border-top: 1px solid var(--sn-border);
      background: transparent; color: var(--sn-text); font: 600 12.5px var(--sn-font-display); cursor: pointer; border-radius: 0; text-align: left; min-width: 0; }
    .ac-head:hover { background: var(--sn-surface-2); }
    .ac-head mat-icon { color: var(--sn-text-3); flex: none; }
    .ac-head .ok { color: var(--g-green); }
    .qn { font-size: 10.5px; color: var(--sn-text-3); padding: 1px 5px; border-radius: 5px; background: var(--sn-surface-3); font-weight: 400; }
    .ac-hint { font: 400 11.5px var(--sn-font); color: var(--sn-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .ac-list { flex: 0 1 auto; min-height: 0; overflow: auto; padding: 0 0 6px; }
    .ac { display: flex; gap: 10px; padding: 8px 12px; min-width: 0; }
    .ac + .ac { border-top: 1px solid var(--sn-border); }
    .ac-ic { flex: none; font-size: 16px; width: 16px; height: 16px; color: var(--g-green); margin-top: 1px; }
    .ac-b { flex: 1; min-width: 0; }
    .ac-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .ac-name { flex: 1; min-width: 0; font: 500 12.5px var(--sn-font-display); color: var(--sn-text); }
    .ac-score { flex: none; font-size: 12.5px; color: var(--sn-text-2); }
    .ac-id { font-size: 10.5px; color: var(--sn-text-3); margin-top: 1px; }
    .ac-reason { font-size: 11.5px; color: var(--sn-text-2); margin-top: 2px; line-height: 1.45; }
    .ac-empty { font-size: 12px; color: var(--sn-text-3); text-align: center; padding: 12px; }
  `,
})
export class TriQueue {
  module = input<string>('p2p');
  items = input<any[]>([]);
  selected = input<number | null>(null);

  select = output<number>();

  acOpen = signal(false);

  mod = computed(() => MODULES[this.module()] ?? (WARRANTY_MODULE as any));
  cleared = computed(() => (AUTO_CLEARED as any[]).filter((c) => c.module === this.module()));
  qc = queueColor;
  green = G.green;
}
