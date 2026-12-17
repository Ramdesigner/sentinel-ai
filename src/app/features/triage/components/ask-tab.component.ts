import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, effect, inject, input, signal, untracked, viewChild,
} from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { askReply } from '../triage.lib';

/** original Q1 — "Ask Sentinel" conversational investigation. */
@Component({
  selector: 'tri-ask',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <div class="sn-card ask">
      <sn-section-title icon="auto_awesome" title="Ask Sentinel — Conversational Investigation" color="#007aff" />
      @if (!msgs().length) {
        <div class="hero sn-enter">
          <span class="sn-avatar-icon round"><mat-icon>forum</mat-icon></span>
          <div class="ht">Ask anything about <b>{{ item().subject }}</b></div>
          <div class="sugs">
            @for (s of suggestions; track s; let i = $index) {
              <button class="sug sn-enter" [style.--i]="i" (click)="send(s)"><mat-icon class="xs">{{ sugIcons[i] }}</mat-icon>{{ s }}</button>
            }
          </div>
        </div>
      }
      <div class="thread" #thread>
        @for (m of msgs(); track $index) {
          <div class="msg" [class.u]="m.r === 'u'">
            @if (m.r === 's') { <span class="av"><mat-icon class="fill">shield</mat-icon></span> }
            <div class="bub">
              @if (m.r === 's') { <div class="who">SENTINEL AI</div> }
              {{ m.t }}
            </div>
          </div>
        }
        @if (busy()) {
          <div class="msg">
            <span class="av"><mat-icon class="fill">shield</mat-icon></span>
            <div class="bub"><div class="who">SENTINEL AI</div><span class="sn-pulse sn-muted">Analyzing databases...</span></div>
          </div>
        }
      </div>
      <div class="bar">
        <mat-icon class="sm sn-faint">search</mat-icon>
        <input [value]="q()" (input)="q.set($any($event.target).value)" (keydown.enter)="send(q())" placeholder="Ask anything about this case..." />
        <button class="sn-btn sn-btn--filled sn-btn--sm" [disabled]="busy()" (click)="send(q())"><mat-icon>send</mat-icon>Ask</button>
      </div>
    </div>
  `,
  styles: `
    .ask { display: flex; flex-direction: column; min-height: 440px; max-height: 620px; }
    .hero { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 0 6px; text-align: center; }
    .ht { font: 500 14px var(--sn-font-display); letter-spacing: -0.01em; color: var(--sn-text); }
    .sugs { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 6px; }
    .sug { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border-radius: 8px; border: 1px solid var(--sn-border-strong);
      background: var(--sn-surface); color: var(--sn-text); font: 500 12px var(--sn-font); cursor: pointer; transition: background .2s, border-color .2s; }
    .sug mat-icon { color: var(--sn-text-3); }
    .sug:hover { background: var(--sn-surface-2); }
    .thread { flex: 1; overflow: auto; display: flex; flex-direction: column; gap: 10px; padding: 8px 2px; }
    .msg { display: flex; gap: 8px; align-items: flex-start; animation: sn-fade-up .3s var(--sn-ease-emph) both; }
    .msg.u { justify-content: flex-end; }
    .av { width: 26px; height: 26px; flex: none; border-radius: 50%; display: grid; place-items: center; color: var(--sn-on-ink); background: var(--sn-ink); }
    .av mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .bub { max-width: 85%; padding: 9px 12px; border-radius: 12px 12px 12px 4px; font-size: 12.5px; line-height: 1.6; white-space: pre-wrap;
      background: var(--sn-surface-2); border: 1px solid var(--sn-border); color: var(--sn-text); }
    .msg.u .bub { border-radius: 12px 12px 4px 12px; background: var(--sn-ink); border-color: transparent; color: var(--sn-on-ink); }
    .who { font: 500 10.5px var(--sn-mono); letter-spacing: .06em; color: var(--sn-text-3); margin-bottom: 4px; }
    .bar { display: flex; align-items: center; gap: 8px; margin-top: 10px; padding: 4px 4px 4px 12px; border-radius: 10px; background: var(--sn-surface-2); border: 1px solid var(--sn-border); }
    .bar:focus-within { border-color: var(--sn-border-strong); background: var(--sn-surface); box-shadow: 0 0 0 3px var(--sn-hover); }
    input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--sn-text); font: 13px var(--sn-font); height: 30px; }
  `,
})
export class TriAsk {
  item = input.required<any>();
  suggestions = [
    'Show email communications trail',
    'Show similar patterns across entities',
    'What happens if we block/suspend?',
    'What are the regulatory implications?',
  ];
  sugIcons = ['mail', 'join_inner', 'block', 'gavel'];
  msgs = signal<{ r: 'u' | 's'; t: string }[]>([]);
  q = signal('');
  busy = signal(false);
  private thread = viewChild<ElementRef<HTMLElement>>('thread');
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    effect(() => {
      this.item().id;
      untracked(() => { clearTimeout(this.timer); this.msgs.set([]); this.q.set(''); this.busy.set(false); });
    });
    afterRenderEffect(() => {
      this.msgs(); this.busy();
      const el = this.thread()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  send(v: string) {
    if (!v.trim() || this.busy()) return;
    this.msgs.update((m) => [...m, { r: 'u', t: v }]);
    this.q.set('');
    this.busy.set(true);
    const it = this.item();
    this.timer = setTimeout(() => {
      this.msgs.update((m) => [...m, { r: 's', t: askReply(v, it) }]);
      this.busy.set(false);
    }, 900 + Math.random() * 500);
  }
}
