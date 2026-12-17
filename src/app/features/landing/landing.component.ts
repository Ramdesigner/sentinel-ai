import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';

export interface LandingOpen {
  screen: 'i360' | 'monitor' | 'command';
  focus: 'amber' | null;
}

/**
 * Landing overlay: the overnight result as a headline with the live rate beside it, the rules → ML → agents → you
 * pipeline, then the overnight decisions and the three places to resume. Warm yellow → orange with 3D flips.
 */
@Component({
  selector: 'sn-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    <header class="top">
      <sn-logo tagline="Integrity Command Centre · v10.3" [size]="30" />
      <div class="chips">
        @for (c of chips; track c.t; let i = $index) {
          <span class="chip flip-x" [style.--d]="i" [class.on]="i === 0"><mat-icon>{{ c.icon }}</mat-icon>{{ c.t }}</span>
        }
        <span class="chip flip-x clock" style="--d: 5"><mat-icon>schedule</mat-icon>{{ hh() }}:{{ mm() }}:{{ ss() }} IST</span>
      </div>
    </header>

    <main>
      <!-- ── Hero: the overnight result, and the floor still running ── -->
      <section class="hero">
        <div class="h-left">
          <span class="kicker flip-x" style="--d: 1"><span class="sn-dot sn-dot--pulse" style="--c: var(--g-green)"></span>{{ greeting() }} · shift 21:30 → {{ hh() }}:{{ mm() }} · the fleet held the line</span>
          <h1 class="flip-x" style="--d: 3">
            <span class="warm"><sn-count [value]="12408" [duration]="1500" /> events screened.</span>
            <span class="solid">Zero-Touch Execution.</span>
          </h1>
        </div>
        <div class="live flip-y" style="--d: 4" aria-label="Events screened per hour, live">
          <div class="l-head"><span class="sn-dot sn-dot--pulse" style="--c: var(--g-green)"></span>Live · events per hour</div>
          <b class="l-num">{{ rate().toLocaleString('en-IN') }}</b>
          <div class="spark" aria-hidden="true">
            @for (h of hist(); track $index) { <i [style.height.%]="h"></i> }
          </div>
        </div>
      </section>

      <!-- ── Pipeline: rules → ML → agents → you ── -->
      <section class="pipe" aria-label="Overnight pipeline">
        @for (st of stages; track st.k; let i = $index; let last = $last) {
          @if (last) {
            <button class="stage you flip-x" [style.--d]="6 + i * 2" (click)="open.emit({ screen: 'command', focus: null })">
              <span class="s-k"><em>0{{ i + 1 }}</em>{{ st.k }}</span>
              <b class="s-n"><sn-count [value]="st.n" [duration]="1400" /></b>
              <span class="s-d">{{ st.d }}</span>
              <span class="s-go">Review now <mat-icon>arrow_forward</mat-icon></span>
            </button>
          } @else {
            <div class="stage flip-x" [style.--d]="6 + i * 2">
              <span class="s-k"><em>0{{ i + 1 }}</em><mat-icon>{{ st.icon }}</mat-icon>{{ st.k }}</span>
              <b class="s-n"><sn-count [value]="st.n" [duration]="1400" /></b>
              <span class="s-d">{{ st.d }}</span>
              <span class="s-bar"><i [style.width.%]="st.w"></i></span>
            </div>
            <span class="flow" aria-hidden="true"><i></i><mat-icon>chevron_right</mat-icon></span>
          }
        }
      </section>

      <div class="grid">
        <!-- ── Shift report ── -->
        <section class="panel report flip-y" style="--d: 9">
          <div class="p-head">
            <span class="ic c1"><mat-icon class="fill">summarize</mat-icon></span>
            <div class="p-title"><h2>Overnight decisions</h2><span>taken by the fleet while you were away</span></div>
            <span class="ref mono">SR-2607-114</span>
          </div>
          <ol class="log">
            @for (e of events; track e.time; let i = $index) {
              <li class="ev flip-x" [style.--d]="12 + i * 2" [style.--c]="e.color">
                <time class="mono">{{ e.time }}</time>
                <span class="dot"></span>
                <span>{{ e.text }}@if (e.bold) {&ngsp;<b>{{ e.bold }}</b>}</span>
              </li>
            }
          </ol>
          <div class="signed"><mat-icon class="fill">verified</mat-icon>Signed by <b>SUTRADHAR</b> · anchor <span class="mono">0x8c11…4be2</span> · zero-touch execution</div>
        </section>

        <!-- ── Entry cards ── -->
        <nav class="resume" aria-label="Where would you like to resume?">
          <h2 class="q">Where would you like to resume?</h2>

          <div class="entry primary flip-y" style="--d: 10" role="button" tabindex="0"
               (click)="open.emit({ screen: 'i360', focus: null })" (keydown.enter)="open.emit({ screen: 'i360', focus: null })">
            <span class="ic c1 coin"><mat-icon class="fill">language</mat-icon></span>
            <div class="e-body">
              <div class="e-title"><h3>Integrity 360</h3><span class="tag hot">Start here</span></div>
              <p>Risk by module, entity and party on one screen. Every name opens its case.</p>
            </div>
            <div class="e-fig"><b>₹52.4 Cr</b><span>fraud detected (est.)</span></div>
            <div class="e-fig"><b>28</b><span>risky parties</span></div>
            <span class="enter solid">Enter <mat-icon>arrow_forward</mat-icon></span>
          </div>

          <div class="entry flip-y" style="--d: 12" role="button" tabindex="0"
               (click)="open.emit({ screen: 'monitor', focus: null })" (keydown.enter)="open.emit({ screen: 'monitor', focus: null })">
            <span class="ic c2 coin"><mat-icon class="fill">monitor_heart</mat-icon></span>
            <div class="e-body">
              <div class="e-title"><h3>Continuous Monitoring</h3><span class="tag live"><span class="sn-dot sn-dot--pulse" style="--c: var(--g-green)"></span>Running</span></div>
              <div class="split">
                <div class="bar"><i style="flex: 84.6; background: var(--g-green)"></i><i style="flex: 12.1; background: #ff8a00"></i><i style="flex: 3.3; background: var(--g-red)"></i></div>
                <span>Green 84.6% · Amber 12.1% · Red 3.3%</span>
              </div>
            </div>
            <button class="await" (keydown.enter)="$event.stopPropagation()"
                    (click)="$event.stopPropagation(); open.emit({ screen: 'monitor', focus: 'amber' })"><b>3</b> awaiting verdict</button>
            <span class="enter">Enter <mat-icon>arrow_forward</mat-icon></span>
          </div>

          <div class="entry flip-y" style="--d: 14" role="button" tabindex="0"
               (click)="open.emit({ screen: 'command', focus: null })" (keydown.enter)="open.emit({ screen: 'command', focus: null })">
            <span class="ic c3 coin"><mat-icon class="fill">troubleshoot</mat-icon></span>
            <div class="e-body">
              <div class="e-title"><h3>On-Demand Triage</h3><span class="tag">2 queued</span></div>
              <div class="cases">
                <span class="case red"><b class="mono">E-2207</b>Legal panel · risk 96</span>
                <span class="case orange"><b class="mono">LN-88214</b>DSA re-application</span>
              </div>
            </div>
            <span class="enter">Enter <mat-icon>arrow_forward</mat-icon></span>
          </div>
        </nav>
      </div>
    </main>

    <footer>
      <span><mat-icon>bolt</mat-icon>Uptime 99.97%</span>
      <span><mat-icon>verified</mat-icon>Decision chain verified</span>
      <span><mat-icon>cloud_done</mat-icon>Last audit export: today 06:00</span>
      <span class="beat"><mat-icon class="fill">favorite</mat-icon>SUTRADHAR heartbeat · all systems normal</span>
    </footer>
  `,
  styles: `
    :host { --y: #ffe600; --o: #ff8a00; --warm: linear-gradient(100deg, #ffe600 0%, #ffb800 45%, #ff7a00 100%);
      --ink: #1a1a24; --accent-text: light-dark(#b45a00, #ffb800);
      position: fixed; inset: 0; z-index: 200; overflow: auto; display: flex; flex-direction: column; color: var(--sn-text);
      background: light-dark(#fbf9f4, #0b0a09); }
    .mono { font-family: var(--sn-mono); }
    button { font: inherit; color: inherit; }

    .top { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 12px 40px; border-bottom: 1px solid var(--sn-border); }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px; border-radius: 999px; font-size: 11.5px; color: var(--sn-text-2);
      background: var(--sn-surface); border: 1px solid var(--sn-border);
      mat-icon { font-size: 14px; width: 14px; height: 14px; color: var(--accent-text); } }
    .chip.on mat-icon { color: var(--g-green); }
    .clock { font-family: var(--sn-mono); color: var(--sn-text); }

    main { flex: 1 0 auto; width: 100%; max-width: 1400px; margin: 0 auto; padding: 30px 40px 10px; display: flex; flex-direction: column; gap: 22px; }

    /* hero */
    .hero { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 32px; align-items: end; }
    .kicker { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--sn-text-2); }
    h1 { margin: 12px 0 0; font: 700 clamp(40px, 4.6vw, 68px)/1.02 var(--sn-font-display); letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
    h1 > span { display: block; }
    .warm { background: var(--warm); -webkit-background-clip: text; background-clip: text; color: transparent; sn-count { color: transparent; } }
    :host-context(html:not(.dark)) .warm { background-image: linear-gradient(100deg, #d99500, #ff7a00 60%, #e25800); }
    .solid { color: var(--sn-text); }
    .live { padding: 14px 16px 12px; border-radius: 16px; background: var(--sn-surface); border: 1px solid var(--sn-border); }
    .l-head { display: flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; color: var(--sn-text-3); }
    .l-num { display: block; margin: 6px 0 8px; font: 700 34px/1 var(--sn-rounded); color: var(--sn-text); font-variant-numeric: tabular-nums; }
    .spark { display: flex; align-items: flex-end; gap: 3px; height: 38px; }
    .spark i { flex: 1; min-height: 3px; border-radius: 2px; background: color-mix(in srgb, var(--y) 35%, var(--sn-surface-3)); transition: height .6s var(--sn-ease-emph); }
    .spark i:last-child { background: var(--y); }

    /* pipeline */
    .pipe { display: grid; grid-template-columns: minmax(0, 1fr) 36px minmax(0, 1fr) 36px minmax(0, 1fr) 36px minmax(0, 1.05fr); align-items: stretch; }
    .stage { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border-radius: 16px; background: var(--sn-surface); border: 1px solid var(--sn-border); min-width: 0; text-align: left; }
    .s-k { display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 600; color: var(--sn-text-2);
      em { font-style: normal; font-family: var(--sn-mono); font-size: 11px; color: var(--accent-text); }
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: var(--accent-text); } }
    .s-n { font: 700 34px/1.1 var(--sn-rounded); color: var(--sn-text); font-variant-numeric: tabular-nums; margin-top: 2px; }
    .s-d { font-size: 12px; color: var(--sn-text-3); }
    .s-bar { margin-top: auto; padding-top: 10px; display: block; }
    .s-bar i { display: block; height: 4px; border-radius: 2px; background: var(--warm); min-width: 4px; }
    .flow { position: relative; display: grid; place-items: center; }
    .flow i { position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; overflow: hidden;
      background: repeating-linear-gradient(90deg, var(--o) 0 6px, transparent 6px 12px); background-size: 24px 2px; animation: run 0.9s linear infinite; opacity: .7; }
    .flow mat-icon { position: relative; font-size: 18px; width: 18px; height: 18px; border-radius: 50%; color: var(--o); background: light-dark(#fbf9f4, #0b0a09); }
    .stage.you { cursor: pointer; background: var(--y); border-color: var(--y); color: var(--ink); transition: translate .3s var(--sn-spring), box-shadow .3s; }
    .stage.you .s-k, .stage.you .s-k em, .stage.you .s-d { color: var(--ink); } .stage.you .s-d { opacity: .75; }
    .stage.you .s-n { color: var(--ink); }
    .stage.you:hover, .stage.you:focus-visible { translate: 0 -3px; box-shadow: 0 12px 28px rgba(255, 184, 0, .22); outline: none; }
    .s-go { margin-top: auto; padding-top: 8px; display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; font-weight: 700;
      mat-icon { font-size: 16px; width: 16px; height: 16px; transition: transform .3s var(--sn-spring); } }
    .stage.you:hover .s-go mat-icon { transform: translateX(4px); }

    /* lower grid */
    .grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 18px; align-items: stretch; perspective: 1400px; }
    .panel, .entry { position: relative; background: var(--sn-surface); border: 1px solid var(--sn-border); border-radius: 16px; }
    .panel { display: flex; flex-direction: column; }
    .ic { flex: none; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; color: var(--ink);
      mat-icon { font-size: 22px; width: 22px; height: 22px; } }
    .c1 { background: linear-gradient(145deg, #fff27a, #ffd000); }
    .c2 { background: linear-gradient(145deg, #ffc94d, #ff9500); }
    .c3 { background: linear-gradient(145deg, #ffab5e, #ff6a00); }

    .p-head { display: flex; align-items: center; gap: 12px; padding: 14px 16px 6px; }
    .p-title { flex: 1; min-width: 0; display: flex; flex-direction: column; h2 { margin: 0; font: 600 15px var(--sn-font-display); } span { font-size: 11.5px; color: var(--sn-text-3); } }
    .ref { font-size: 11px; padding: 3px 9px; border-radius: 999px; color: var(--accent-text); border: 1px solid color-mix(in srgb, var(--o) 40%, transparent); }
    .log { list-style: none; margin: 0; padding: 6px 16px 10px; flex: 1; }
    .ev { position: relative; display: grid; grid-template-columns: 40px 14px minmax(0, 1fr); align-items: baseline; gap: 10px; padding: 8px 0; font-size: 13px; line-height: 1.45; color: var(--sn-text-2);
      time { font-size: 11.5px; color: var(--sn-text-3); } b { color: var(--sn-text); } }
    .ev .dot { justify-self: center; width: 9px; height: 9px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 22%, transparent); }
    .ev:not(:last-child)::after { content: ''; position: absolute; left: 56px; top: 24px; bottom: -6px; width: 1px; background: var(--sn-border-strong); }
    .signed { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; padding: 10px 16px; border-top: 1px solid var(--sn-border); font-size: 11.5px; color: var(--sn-text-3);
      mat-icon { font-size: 15px; width: 15px; height: 15px; color: var(--o); } b { color: var(--sn-text-2); } }

    .resume { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    .q { margin: 0; font: 600 13px var(--sn-font-display); color: var(--sn-text-2); }
    .entry { flex: 1; display: flex; align-items: center; gap: 16px; padding: 14px 16px; cursor: pointer; outline: none; transform-style: preserve-3d;
      transition: translate .35s var(--sn-spring), border-color .3s; }
    .entry:hover, .entry:focus-visible { translate: 0 -3px; border-color: var(--o); }
    .primary { border-color: color-mix(in srgb, var(--y) 55%, var(--sn-border)); }
    .coin { transition: transform .7s cubic-bezier(.3, 1.4, .5, 1); }
    .entry:hover .coin, .entry:focus-visible .coin { transform: rotateY(360deg); }
    .e-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
    .e-body p { margin: 0; font-size: 12.5px; line-height: 1.45; color: var(--sn-text-2); }
    .e-title { display: flex; align-items: center; gap: 8px; h3 { margin: 0; font: 600 15.5px var(--sn-font-display); } }
    .e-fig { flex: none; display: flex; flex-direction: column; align-items: flex-end; b { font: 700 22px/1.1 var(--sn-rounded); color: var(--accent-text); white-space: nowrap; } span { font-size: 11px; color: var(--sn-text-3); white-space: nowrap; } }
    .tag { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; color: var(--accent-text); background: color-mix(in srgb, var(--o) 14%, transparent); }
    .tag.hot { color: var(--ink); background: var(--warm); }
    .tag.live { color: var(--g-green); background: color-mix(in srgb, var(--g-green) 14%, transparent); }
    .enter { flex: none; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 14px; border-radius: 999px; font-size: 12.5px; font-weight: 600;
      border: 1px solid color-mix(in srgb, var(--o) 45%, transparent); color: var(--accent-text); pointer-events: none; transition: background .25s, color .25s;
      mat-icon { font-size: 16px; width: 16px; height: 16px; transition: transform .3s var(--sn-spring); } }
    .enter.solid, .entry:hover .enter { background: var(--warm); border-color: transparent; color: var(--ink); }
    .entry:hover .enter mat-icon { transform: translateX(4px); }
    .split { display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--sn-text-3); .bar { display: flex; gap: 2px; height: 6px; } .bar i { min-width: 5px; border-radius: 3px; } }
    .await { flex: none; height: 32px; padding: 0 12px; border-radius: 999px; cursor: pointer; font-size: 12px; font-weight: 600; color: var(--accent-text);
      background: color-mix(in srgb, var(--o) 14%, transparent); border: 1px solid color-mix(in srgb, var(--o) 40%, transparent); transition: background .2s, color .2s;
      b { font-size: 13px; } &:hover { background: var(--warm); color: var(--ink); } }
    .cases { display: flex; flex-wrap: wrap; gap: 6px; }
    .case { font-size: 12px; padding: 4px 10px; border-radius: 8px; color: var(--sn-text-2); background: color-mix(in srgb, var(--c) 10%, transparent); border-left: 3px solid var(--c);
      b { color: var(--sn-text); font-size: 11.5px; margin-right: 6px; } }
    .case.red { --c: var(--g-red); }
    .case.orange { --c: #ff8a00; }

    footer { display: flex; flex-wrap: wrap; gap: 6px 22px; max-width: 1400px; width: 100%; margin: 0 auto; padding: 10px 40px 14px; font-size: 11.5px; color: var(--sn-text-3);
      span { display: inline-flex; align-items: center; gap: 6px; } mat-icon { font-size: 15px; width: 15px; height: 15px; color: var(--o); }
      .beat { margin-left: auto; mat-icon { color: var(--g-red); animation: beat 1.4s ease-in-out infinite; } } }

    /* ── Flips ── */
    .flip-x { animation: flip-x .7s cubic-bezier(.2, 1.2, .4, 1) backwards; animation-delay: calc(var(--d) * 55ms); transform-origin: 50% 0; }
    .flip-y { animation: flip-y .85s cubic-bezier(.2, 1.1, .35, 1) backwards; animation-delay: calc(var(--d) * 70ms); }
    @keyframes flip-x { from { opacity: 0; transform: perspective(700px) rotateX(-90deg); } }
    @keyframes flip-y { from { opacity: 0; transform: perspective(1200px) rotateY(-75deg) translateX(-24px); } }
    @keyframes run { from { background-position: 0 0; } to { background-position: 24px 0; } }
    @keyframes beat { 0%, 100% { transform: scale(1); } 14% { transform: scale(1.35); } 28% { transform: scale(1); } }

    @media (max-width: 1100px) {
      .hero { grid-template-columns: minmax(0, 1fr); }
      .grid { grid-template-columns: minmax(0, 1fr); }
      .top, main, footer { padding-left: 20px; padding-right: 20px; }
    }
    @media (prefers-reduced-motion: reduce) { .flip-x, .flip-y, .flow i, .beat mat-icon { animation: none !important; } .coin { transition: none; } }
  `,
})
export class LandingComponent {
  readonly open = output<LandingOpen>();

  private readonly time = signal(new Date());
  protected readonly rate = signal(1418);
  /** Last 30 seconds of the rate, as bar heights for the live spark line. */
  protected readonly hist = signal<number[]>(Array.from({ length: 30 }, (_, i) => 45 + Math.round(Math.sin(i / 2.5) * 18 + Math.random() * 20)));
  protected readonly hh = computed(() => String(this.time().getHours()).padStart(2, '0'));
  protected readonly mm = computed(() => String(this.time().getMinutes()).padStart(2, '0'));
  protected readonly ss = computed(() => String(this.time().getSeconds()).padStart(2, '0'));
  protected readonly greeting = computed(() => {
    const h = this.time().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  });

  /** Overnight funnel: every event is screened, a few reach a person. Green/amber/red split matches the monitoring card. */
  protected readonly stages = [
    { k: 'Rules detect', icon: 'rule', n: 12408, d: 'events screened by 400+ rules', w: 100 },
    { k: 'ML ranks', icon: 'insights', n: 1911, d: 'scored amber or red · 15.4%', w: 15.4 },
    { k: 'Agents investigate', icon: 'smart_toy', n: 410, d: 'red cases worked by 10 agents', w: 3.3 },
    { k: 'You decide', icon: 'gavel', n: 5, d: 'verdicts waiting for you', w: 0 },
  ];
  protected readonly chips = [
    { t: 'Production', icon: 'cloud_done' },
    { t: 'Apex Group', icon: 'corporate_fare' },
    { t: '10 entities', icon: 'lan' },
    { t: '400+ rules', icon: 'rule' },
    { t: 'Policy v7.3.1', icon: 'policy' },
  ];
  protected readonly events = [
    { time: '02:14', text: 'Rule R-117 tuned itself ₹4.85L → ₹4.80L ·', bold: '2 past cases re-flagged', color: 'var(--g-green)' },
    { time: '03:52', text: '4 employee-led cases linked to vendor payments through email —', bold: 'evidence packs ready', color: 'var(--g-red)' },
    { time: '04:37', text: 'Prism ring match on a new vendor —', bold: 'onboarding on hold', color: 'var(--g-red)' },
    { time: '05:12', text: 'Blocked DSA re-applied under a new name —', bold: 'sent to the amber gate', color: '#ff8a00' },
    { time: '06:00', text: 'Audit export filed and the decision chain verified —', bold: 'nothing waits for an audit', color: 'var(--g-green)' },
  ];

  constructor() {
    const id = setInterval(() => {
      this.time.set(new Date());
      const d = Math.floor(Math.random() * 7 - 2);
      this.rate.update((r) => r + d);
      this.hist.update((h) => [...h.slice(1), Math.max(12, Math.min(100, h[h.length - 1] + d * 6 + Math.round(Math.random() * 24 - 12)))]);
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
