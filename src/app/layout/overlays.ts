import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { SN_UI } from '../shared/ui';
import { UiState } from '../core/ui-state.service';
import { ASK_QA, TOUR_STEPS } from './tour';

const OnPush = ChangeDetectionStrategy.OnPush;

// ── Present-mode tour bar ────────────────────────────────────────────────────
@Component({
  selector: 'sn-tour-bar',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    <div class="vignette"></div>
    <div class="bar" role="dialog" aria-label="Presentation">
      <span class="num sn-mono"><b>{{ step().k }}</b>/{{ steps.length < 10 ? '0' + steps.length : steps.length }}</span>
      <span class="sn-avatar-icon sm" style="--c: var(--g-blue)"><mat-icon class="fill">{{ step().icon }}</mat-icon></span>
      <div class="text">
        @for (s of [step()]; track s.k) {
          <div class="title sn-enter">{{ s.title }}</div>
          <div class="cap sn-clamp-2 sn-enter" style="--i: 1" [matTooltip]="s.cap" matTooltipPosition="above">{{ s.cap }}</div>
        }
        <div class="dots">
          @for (s of steps; track s.k; let i = $index) {
            <button class="dot" [class.on]="i === ui.tourStep()" [class.done]="i < ui.tourStep()" (click)="goto(i)" [matTooltip]="s.title" [attr.aria-label]="s.title"></button>
          }
        </div>
      </div>
      <div class="btns">
        <button class="sn-btn sn-btn--sm icon" (click)="prev()" [disabled]="ui.tourStep() === 0" matTooltip="Previous (←)" aria-label="Previous"><mat-icon>arrow_back</mat-icon></button>
        <button class="sn-btn sn-btn--filled sn-btn--sm" (click)="next()">
          {{ last() ? 'Finish' : 'Next' }} <mat-icon>{{ last() ? 'check' : 'arrow_forward' }}</mat-icon>
        </button>
        <button class="sn-icon-btn close" (click)="exit()" matTooltip="Exit (Esc)" aria-label="Exit presentation"><mat-icon>close</mat-icon></button>
      </div>
    </div>
  `,
  styles: `
    :host { position: fixed; inset: auto 0 0 0; z-index: 150; pointer-events: none; }
    .vignette { position: fixed; inset: 0; pointer-events: none; box-shadow: inset 0 0 120px rgba(0, 0, 0, .10); animation: sn-fade-in .4s both; }
    .bar {
      pointer-events: auto; position: relative;
      margin: 0 auto 20px; max-width: 780px; width: calc(100% - 48px);
      display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 16px;
      border-radius: var(--sn-r-lg); background: color-mix(in srgb, var(--sn-surface) 88%, transparent);
      backdrop-filter: blur(20px) saturate(180%); border: 1px solid var(--sn-border);
      box-shadow: var(--sn-shadow-3); animation: sn-fade-up .45s var(--sn-ease-emph) both;
    }
    .num { flex: none; font-size: 11px; color: var(--sn-text-3); }
    .num b { font-weight: 600; color: var(--sn-text); font-size: 12px; }
    .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .title { font: 600 13.5px/1.3 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cap { font-size: 12px; color: var(--sn-text-2); line-height: 1.45; }
    .dots { display: flex; gap: 4px; margin-top: 5px; }
    .dot { width: 6px; height: 6px; padding: 0; border: 0; border-radius: 6px; cursor: pointer; background: var(--sn-surface-3); transition: all .3s var(--sn-ease); }
    .dot.done { background: var(--sn-border-strong); }
    .dot.on { width: 18px; background: var(--sn-ink); }
    .btns { flex: none; display: flex; align-items: center; gap: 6px; align-self: center; }
    .btns .icon { width: 28px; padding: 0; }
    .close { width: 28px; height: 28px; .mat-icon { font-size: 18px; width: 18px; height: 18px; } }
  `,
})
export class TourBar {
  ui = inject(UiState);
  steps = TOUR_STEPS;
  step = computed(() => TOUR_STEPS[this.ui.tourStep()]);
  last = computed(() => this.ui.tourStep() === TOUR_STEPS.length - 1);
  goto(i: number) {
    this.ui.tourStep.set(i);
    this.ui.go(TOUR_STEPS[i].view);
  }
  prev() { this.goto(Math.max(0, this.ui.tourStep() - 1)); }
  next() { this.last() ? this.exit() : this.goto(this.ui.tourStep() + 1); }
  exit() { this.ui.tourOn.set(false); }
}

// ── Ask Sentinel (⌘K) ────────────────────────────────────────────────────────
@Component({
  selector: 'sn-ask',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    <div class="scrim" (click)="close()"></div>
    <div class="panel" role="dialog" aria-label="Ask Sentinel">
      <div class="search">
        <mat-icon class="gem">auto_awesome</mat-icon>
        <input #q type="text" placeholder="Ask about any vendor, case, entity or rule…" (keydown.enter)="askFree(q.value)" autofocus aria-label="Ask Sentinel" />
        <span class="sn-kbd">⌘K</span>
        <button class="sn-icon-btn x" (click)="close()" matTooltip="Close (Esc)" aria-label="Close"><mat-icon>close</mat-icon></button>
      </div>
      <div class="head">
        <sn-logo [size]="18" [word]="false" />
        <span class="t">Ask Sentinel</span>
        <span class="sn-chip sn-chip--sm sn-chip--outline">Group-wide · 10 entities</span>
        <span class="s">Natural-language answers across every module, entity and case — with full evidence lineage</span>
      </div>
      <div class="body">
        <div class="sn-overline sec">Suggested</div>
        <div class="list">
          @for (item of qa; track item.q; let i = $index) {
            <button class="qrow sn-enter" [style.--i]="i" [class.on]="sel() === i" (click)="pick(i)">
              <mat-icon class="qi">{{ item.icon }}</mat-icon><span class="qt">{{ item.q }}</span><mat-icon class="ret">keyboard_return</mat-icon>
            </button>
          }
        </div>
        @if (sel() !== null) {
          <div class="answer">
            <div class="meta">
              <mat-icon class="fill">auto_awesome</mat-icon>
              <span>Sentinel · synthesized from 6 sources · 0.8s</span>
              @if (!typing()) { <span class="sn-chip sn-chip--sm" style="--c: var(--g-green)"><mat-icon>verified</mat-icon>Evidence linked</span> }
            </div>
            <p>{{ shown() }}@if (typing()) {<span class="caret"></span>}</p>
          </div>
        } @else if (note()) {
          <div class="answer"><p class="sn-muted">{{ note() }}</p></div>
        }
      </div>
    </div>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 180; display: flex; justify-content: center; align-items: flex-start; padding: 14vh 16px 16px; }
    .scrim { position: absolute; inset: 0; background: light-dark(rgba(0, 0, 0, .14), rgba(0, 0, 0, .4)); backdrop-filter: blur(8px) saturate(140%); animation: sn-fade-in .2s both; }
    .panel { position: relative; width: 640px; max-width: 100%; max-height: 76vh; display: flex; flex-direction: column;
      background: color-mix(in srgb, var(--sn-surface) 92%, transparent); backdrop-filter: blur(24px) saturate(180%);
      border-radius: 14px; border: 1px solid var(--sn-border); box-shadow: var(--sn-shadow-3); overflow: hidden;
      animation: sn-scale-in .25s var(--sn-ease-emph) both; }
    .search { flex: none; display: flex; align-items: center; gap: 10px; height: 56px; padding: 0 10px 0 18px; border-bottom: 1px solid var(--sn-border); }
    .gem { color: var(--g-blue); font-size: 22px; width: 22px; height: 22px; }
    input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: 400 18px var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); }
    input::placeholder { color: var(--sn-text-3); }
    .x { width: 28px; height: 28px; .mat-icon { font-size: 18px; width: 18px; height: 18px; } }
    .head { flex: none; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 10px 18px 0; }
    .t { font: 600 13px var(--sn-font-display); color: var(--sn-text); }
    .s { flex-basis: 100%; font-size: 11.5px; color: var(--sn-text-3); }
    .body { overflow: auto; padding: 10px 10px 12px; }
    .sec { padding: 4px 8px 6px; }
    .list { display: flex; flex-direction: column; gap: 1px; }
    .qrow { display: flex; align-items: center; gap: 10px; width: 100%; height: 36px; padding: 0 10px; border: 0; border-radius: var(--sn-r-sm);
      background: transparent; color: var(--sn-text); font: 400 13px var(--sn-font); text-align: left; cursor: pointer; transition: background .15s var(--sn-ease); }
    .qi { font-size: 17px; width: 17px; height: 17px; color: var(--sn-text-2); flex: none; }
    .qt { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ret { font-size: 15px; width: 15px; height: 15px; color: var(--sn-text-3); opacity: 0; transition: opacity .15s; }
    .qrow:hover { background: var(--sn-hover); }
    .qrow:hover .ret, .qrow.on .ret { opacity: 1; }
    .qrow.on { background: var(--sn-selected); color: var(--sn-on-selected); font-weight: 500; }
    .qrow.on .qi { color: var(--g-blue); }
    .answer { margin: 10px 8px 2px; padding: 12px 14px; border-radius: 10px; background: var(--sn-surface-2); border: 1px solid var(--sn-border); animation: sn-fade-up .3s var(--sn-ease-emph) both; }
    .meta { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--sn-text-3); margin-bottom: 6px; flex-wrap: wrap; }
    .meta > mat-icon { color: var(--g-blue); font-size: 15px; width: 15px; height: 15px; }
    p { font-size: 13px; line-height: 1.65; color: var(--sn-text); }
    .caret { display: inline-block; width: 2px; height: 1em; background: var(--sn-ink); margin-left: 2px; vertical-align: text-bottom; animation: sn-pulse 1s infinite; }
  `,
})
export class AskSentinel {
  ui = inject(UiState);
  qa = ASK_QA;
  sel = signal<number | null>(null);
  shown = signal('');
  typing = signal(false);
  note = signal('');
  private timer: ReturnType<typeof setInterval> | undefined;
  constructor() { inject(DestroyRef).onDestroy(() => clearInterval(this.timer)); }
  close() { this.ui.askOpen.set(false); }
  pick(i: number) {
    this.sel.set(i);
    const text = ASK_QA[i].a;
    clearInterval(this.timer);
    this.shown.set('');
    this.typing.set(true);
    let n = 0;
    this.timer = setInterval(() => {
      n += 3;
      this.shown.set(text.slice(0, n));
      if (n >= text.length) { clearInterval(this.timer); this.typing.set(false); }
    }, 12);
  }
  askFree(v: string) {
    const q = v.trim().toLowerCase();
    if (!q) return;
    const words = q.split(/\W+/).filter((w) => w.length > 3);
    let best = -1, score = 0;
    ASK_QA.forEach((x, i) => {
      const s = words.filter((w) => (x.q + ' ' + x.a).toLowerCase().includes(w)).length;
      if (s > score) { score = s; best = i; }
    });
    if (best >= 0) { this.note.set(''); this.pick(best); }
    else { this.sel.set(null); this.note.set('This demo answers the suggested questions. Try one of them above.'); }
  }
}

// ── Knowledge base viewer ────────────────────────────────────────────────────
@Component({
  selector: 'sn-kb',
  changeDetection: OnPush,
  imports: [...SN_UI],
  template: `
    <div class="scrim" (click)="ui.kbOpen.set(false)"></div>
    <div class="panel" role="dialog" aria-label="Knowledge Base">
      <div class="head">
        <span class="sn-avatar-icon sm" style="--c: var(--g-blue)"><mat-icon class="fill">menu_book</mat-icon></span>
        <div class="ht">
          <div class="t">Knowledge Base</div>
          <div class="s">Mechanism Doctrine &amp; Data Architecture</div>
        </div>
        <a class="sn-btn sn-btn--sm" href="knowledge-base.html" target="_blank" rel="noopener"><mat-icon>open_in_new</mat-icon>Open in new tab</a>
        <button class="sn-icon-btn x" (click)="ui.kbOpen.set(false)" matTooltip="Close (Esc)" aria-label="Close"><mat-icon>close</mat-icon></button>
      </div>
      <div class="frame"><iframe [src]="src" title="Knowledge Base"></iframe></div>
    </div>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 190; display: grid; place-items: center; padding: 16px; }
    .scrim { position: absolute; inset: 0; background: light-dark(rgba(0, 0, 0, .2), rgba(0, 0, 0, .45)); backdrop-filter: blur(6px); animation: sn-fade-in .2s both; }
    .panel { position: relative; width: min(1120px, 100%); height: min(88vh, 960px); display: flex; flex-direction: column;
      background: var(--sn-surface); border: 1px solid var(--sn-border); border-radius: var(--sn-r-lg); overflow: hidden;
      box-shadow: var(--sn-shadow-3); animation: sn-scale-in .25s var(--sn-ease-emph) both; }
    .head { flex: none; display: flex; align-items: center; gap: 10px; height: 56px; padding: 0 10px 0 16px; border-bottom: 1px solid var(--sn-border); }
    .ht { flex: 1; min-width: 0; }
    .t { font: 600 14px/1.25 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); }
    .s { font-size: 11.5px; color: var(--sn-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    a.sn-btn { text-decoration: none; }
    .x { width: 30px; height: 30px; .mat-icon { font-size: 18px; width: 18px; height: 18px; } }
    .frame { flex: 1; min-height: 0; background: var(--sn-surface-2); }
    iframe { display: block; border: 0; width: 100%; height: 100%; }
  `,
})
export class KnowledgeBase {
  ui = inject(UiState);
  src = inject(DomSanitizer).bypassSecurityTrustResourceUrl('knowledge-base.html');
}
