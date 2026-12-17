/**
 * <sn-modal> — Apple-style side sheet for drill-downs (slides in from the right).
 *
 *   <sn-modal [open]="!!sel()" (close)="sel.set(null)" icon="storefront" [title]="…" [subtitle]="…" [color]="…">
 *     <div modal-badges>…chips…</div>
 *     …body…
 *     <div modal-footer>…buttons…</div>
 *   </sn-modal>
 *
 * Esc or a click on the backdrop closes it. Rendered position: fixed over the whole app.
 */
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { remap } from '../core/palette';

@Component({
  selector: 'sn-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, MatTooltipModule],
  host: { '(document:keydown.escape)': 'open() && close.emit()' },
  template: `
    @if (open()) {
      <div class="backdrop" (click)="close.emit()"></div>
      <section class="sheet" role="dialog" aria-modal="true" [attr.aria-label]="title()" [style.--w.px]="sideWidth()" [style.--c]="c()">
        <header class="head">
          @if (icon()) { <span class="ic"><mat-icon class="fill">{{ icon() }}</mat-icon></span> }
          <div class="ht">
            <div class="badges"><ng-content select="[modal-badges]" /></div>
            <h2>{{ title() }}</h2>
            @if (subtitle()) { <p>{{ subtitle() }}</p> }
          </div>
          <button class="sn-icon-btn x" (click)="close.emit()" matTooltip="Close (Esc)" aria-label="Close"><mat-icon>close</mat-icon></button>
        </header>
        <div class="body"><ng-content /></div>
        <footer class="foot"><ng-content select="[modal-footer]" /></footer>
      </section>
    }
  `,
  styles: `
    :host { display: contents; }
    .backdrop {
      position: fixed; inset: 0; z-index: 900;
      background: light-dark(rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.5));
      backdrop-filter: blur(3px);
      animation: sn-fade-in .25s ease both;
    }
    /* Side sheet: slides in from the right, full height, Apple glass edge */
    .sheet {
      position: fixed; z-index: 901; top: 8px; right: 8px; bottom: 8px;
      width: min(calc(100vw - 16px), var(--w));
      display: flex; flex-direction: column;
      background: var(--sn-bg);
      border: 1px solid light-dark(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.1));
      border-radius: 20px;
      box-shadow: -12px 0 48px light-dark(rgba(0,0,0,.16), rgba(0,0,0,.6)), 0 2px 8px rgba(0,0,0,.06);
      animation: slide .45s cubic-bezier(.16, 1, .3, 1) both;
      overflow: hidden;
    }
    @keyframes slide { from { opacity: .4; transform: translateX(105%); } to { opacity: 1; transform: none; } }
    .head {
      display: flex; align-items: flex-start; gap: 12px; padding: 18px 16px 14px 20px;
      background: var(--sn-glass); backdrop-filter: blur(24px) saturate(180%); -webkit-backdrop-filter: blur(24px) saturate(180%);
      border-bottom: 1px solid var(--sn-border);
    }
    .ic { width: 42px; height: 42px; flex: none; border-radius: 12px; display: grid; place-items: center;
      color: #fff; background: var(--c); box-shadow: 0 4px 12px color-mix(in srgb, var(--c) 35%, transparent);
      mat-icon { font-size: 22px; width: 22px; height: 22px; } }
    .ht { flex: 1; min-width: 0; }
    .badges:empty { display: none; }
    .badges { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
    h2 { font: 700 20px/1.2 var(--sn-font-display); letter-spacing: -.025em; color: var(--sn-text); }
    p { margin-top: 3px; font-size: 12.5px; color: var(--sn-text-2); }
    .x { width: 30px; height: 30px; flex: none; border-radius: 50%; background: light-dark(rgba(118,118,128,.14), rgba(118,118,128,.28));
      transition: transform .35s var(--sn-spring), background .2s;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
      &:hover { background: light-dark(rgba(118,118,128,.22), rgba(118,118,128,.38)); } &:active { transform: scale(.88); } }
    .body { flex: 1; min-height: 0; overflow: auto; padding: 16px 20px 20px; }
    .body > ::ng-deep * { animation: sn-fade-up .5s cubic-bezier(.16,1,.3,1) both; }
    .body > ::ng-deep *:nth-child(2) { animation-delay: .05s; }
    .body > ::ng-deep *:nth-child(3) { animation-delay: .1s; }
    .body > ::ng-deep *:nth-child(4) { animation-delay: .15s; }
    .foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 12px 20px;
      background: var(--sn-glass); backdrop-filter: blur(24px); border-top: 1px solid var(--sn-border); }
    .foot:not(:has(*)) { display: none; }
    @media (max-width: 760px) { .sheet { top: auto; left: 8px; height: 88vh; animation-name: up; } @keyframes up { from { transform: translateY(100%); } to { transform: none; } } }
  `,
})
export class SnModal {
  open = input(false);
  title = input('');
  subtitle = input('');
  icon = input('');
  color = input('#007aff');
  width = input(980);
  close = output<void>();
  c = computed(() => remap(this.color()));
  /** Side-sheet width: wide drill-downs get ~820px, smaller ones their own width. */
  sideWidth = computed(() => Math.min(this.width(), 860));

  constructor() {
    // Portal the sheet to <body> so no page stacking context / container query can trap it
    // under the app toolbar.
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => document.body.appendChild(host));
    inject(DestroyRef).onDestroy(() => host.remove());
  }
}
