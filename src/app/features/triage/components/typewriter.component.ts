import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';

/** original fc — streams text 6 characters per tick with a blinking caret. */
@Component({
  selector: 'tri-typewriter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ shown() }}@if (shown().length < text().length) {<span class="caret">&#9612;</span>}`,
  styles: `
    :host { white-space: pre-wrap; }
    .caret { opacity: .55; animation: sn-pulse .7s infinite; color: var(--sn-primary); }
  `,
})
export class TriTypewriter {
  text = input('');
  speed = input(4);
  shown = signal('');
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    effect(() => {
      const t = this.text();
      const sp = this.speed();
      untracked(() => {
        clearInterval(this.timer);
        this.shown.set('');
        let i = 0;
        this.timer = setInterval(() => {
          if (i < t.length) {
            i += 6;
            this.shown.set(t.slice(0, i));
          } else clearInterval(this.timer);
        }, sp);
      });
    });
  }
}
