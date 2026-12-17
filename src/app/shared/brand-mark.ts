/**
 * <sn-brand-mark [size]="30" /> — the brand logo shown in the sidebar, headers and splash.
 *
 * `public/ey-logo.svg` (white letters) is used on dark, `public/ey-logo-light.svg` (charcoal
 * letters) on light. The artwork is used exactly as supplied — never redrawn or recoloured here.
 */
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { UiState } from '../core/ui-state.service';

@Component({
  selector: 'sn-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<img [src]="src()" alt="EY" [style.height.px]="size()" />`,
  styles: `
    :host { display: inline-flex; flex: none; line-height: 0; }
    img { width: auto; display: block; }
  `,
})
export class SnBrandMark {
  size = input(30);
  private ui = inject(UiState);
  src = computed(() => (this.ui.theme() === 'dark' ? 'ey-logo.svg' : 'ey-logo-light.svg'));
}
