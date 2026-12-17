import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, input, output, signal } from '@angular/core';
import { SnBrandMark } from '../../shared/brand-mark';

const HOLD_MS = 2100;
/** Shorter run when entering the dashboard from the shift report. */
const ENTER_MS = 1500;
const EXIT_MS = 380;

/**
 * Opening splash: the brand logo flips in, then the wordmark.
 * `leaving` fires as the exit starts (render what comes next underneath), `done` when it can be removed.
 * While it is up it swallows every key press, so app shortcuts cannot fire; click or any key skips.
 */
@Component({
  selector: 'sn-splash',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SnBrandMark],
  host: {
    '[class.exit]': 'exiting()',
    '[class.reduced]': 'reduced',
    '(click)': 'leave()',
  },
  template: `
    <div class="stage">
      <div class="logo" aria-hidden="true"><sn-brand-mark [size]="132" /></div>
      <div class="word"><span>Sentinel <b>AI</b></span></div>
      <div class="sub">Integrity Command Centre</div>

      <div class="progress" aria-hidden="true"><i [style.animation-duration.ms]="holdMs()"></i></div>
      <div class="status" role="status">
        @for (s of [step()]; track s) { <span>{{ lines()[s] }}</span> }
      </div>
    </div>
    <span class="skip">Click or press any key to skip</span>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 300; display: grid; place-items: center; overflow: hidden; cursor: pointer; user-select: none;
      color: var(--sn-text); transition: opacity ${EXIT_MS}ms var(--sn-ease);
      background:
        radial-gradient(720px 420px at 50% 40%, light-dark(rgba(255, 184, 0, .20), rgba(255, 138, 0, .16)), transparent 70%),
        light-dark(#fbf9f4, #0a0908); }
    :host.exit { opacity: 0; }
    .stage { display: flex; flex-direction: column; align-items: center; text-align: center; perspective: 900px;
      transition: transform ${EXIT_MS}ms var(--sn-ease); }
    :host.exit .stage { transform: scale(1.08); }

    /* Brand artwork is shown as supplied; only its container is animated. */
    .logo { animation: flip-in 1s cubic-bezier(.2, 1.15, .35, 1) .1s both; }
    .word { margin-top: 26px; overflow: hidden; padding: 0 4px 3px; font: 600 34px/1.15 var(--sn-font-display); letter-spacing: -.025em; }
    .word span { display: block; animation: rise .6s var(--sn-ease-emph) .65s both; }
    .word b { font-weight: 700; background: linear-gradient(100deg, light-dark(#d99500, #ffe600), #ff8a00); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .sub { margin-top: 4px; font-size: 13px; color: var(--sn-text-2); animation: sn-fade-up .5s var(--sn-ease-emph) .85s both; }
    .progress { width: 240px; height: 3px; margin-top: 28px; border-radius: 3px; overflow: hidden; background: var(--sn-surface-3); }
    .progress i { display: block; height: 100%; background: linear-gradient(90deg, #ffe600, #ffb800 55%, #ff7a00); transform-origin: left;
      animation: sn-grow ${HOLD_MS}ms cubic-bezier(.45, .05, .35, 1) both; }
    .status { height: 18px; margin-top: 12px; font-size: 12px; color: var(--sn-text-3); }
    .status span { display: block; animation: sn-fade-up .3s var(--sn-ease-emph) both; }
    .skip { position: absolute; bottom: 22px; font-size: 11px; color: var(--sn-text-3); animation: sn-fade-in .6s ease 1s both; }

    @keyframes flip-in { from { opacity: 0; transform: rotateY(-110deg) scale(.6); } }
    @keyframes rise { from { transform: translateY(105%); } }

    /* Reduced motion: a still mark and a very short fade (beats the global 0.01ms override). */
    :host.reduced, :host.reduced .stage { transition-duration: 160ms !important; }
    :host.reduced * { animation: none !important; }
    :host.reduced.exit .stage { transform: none; }
  `,
})
export class SplashComponent implements OnInit {
  /** Set when entering the dashboard, e.g. "Integrity 360"; empty on first open. */
  readonly destination = input('');
  readonly leaving = output<void>();
  readonly done = output<void>();

  private readonly statuses = ['Waking the agent fleet…', 'Loading 400+ rules…', 'Screening overnight events…'];
  protected readonly lines = signal<string[]>(this.statuses);
  protected readonly holdMs = signal(HOLD_MS);
  protected readonly step = signal(0);
  protected readonly exiting = signal(false);
  protected readonly reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private ticker?: ReturnType<typeof setInterval>;
  private hold?: ReturnType<typeof setTimeout>;
  private end?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    const to = this.destination();
    if (to) {
      this.holdMs.set(ENTER_MS);
      this.lines.set([`Opening ${to}…`, 'Preparing your view…']);
    }
    const count = this.lines().length;
    this.ticker = setInterval(() => this.step.update((s) => Math.min(s + 1, count - 1)), this.holdMs() / count);
    this.hold = setTimeout(() => this.leave(), this.reduced ? 300 : this.holdMs());
  }

  constructor() {
    // Capture phase on window runs before every document/window shortcut handler, and stops them.
    const onKey = (e: KeyboardEvent) => {
      e.stopImmediatePropagation();
      // Leave browser shortcuts (reload, address bar…) alone.
      if (!e.metaKey && !e.ctrlKey && !e.altKey) e.preventDefault();
      if (!e.repeat) this.leave();
    };
    window.addEventListener('keydown', onKey, true);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('keydown', onKey, true);
      clearInterval(this.ticker);
      clearTimeout(this.hold);
      clearTimeout(this.end);
    });
  }

  protected leave() {
    if (this.exiting()) return;
    clearTimeout(this.hold);
    clearInterval(this.ticker);
    this.exiting.set(true);
    this.leaving.emit();
    this.end = setTimeout(() => this.done.emit(), this.reduced ? 160 : EXIT_MS);
  }
}
