/** Small presentational pieces shared across the Email Forensics screen. */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { INTENT_COLOR, INTENT_ICON, Intent, avatarOf, highlight } from './email-forensics.data';

/** Small sentiment / intent category chip (Destruction, Pressure …). */
@Component({
  selector: 'efx-intent',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `<span class="sn-chip sn-chip--sm" [class.solid]="solid()" [style.--c]="c()"><mat-icon>{{ icon() }}</mat-icon>{{ label() }}</span>`,
  styles: `
    :host { display: inline-flex; }
    .sn-chip .mat-icon { font-size: 12px; width: 12px; height: 12px; }
    .solid { background: var(--c); color: #fff !important; border-color: transparent; }
  `,
})
export class EfxIntent {
  intent = input.required<Intent>();
  prefix = input('');
  solid = input(false);
  c = computed(() => INTENT_COLOR[this.intent()]);
  icon = computed(() => INTENT_ICON[this.intent()]);
  label = computed(() => this.prefix() + this.intent());
}

/** Quote with risky phrases highlighted like search hits. */
@Component({
  selector: 'efx-quote',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTooltipModule],
  template: `@if (quoted()) {<span class="q">&ldquo;</span>}@for (s of segs(); track $index) {@if (s.c) {<mark [style.--c]="s.c" matTooltip="risk-lexicon term">{{ s.t }}</mark>} @else {<span>{{ s.t }}</span>}}@if (quoted()) {<span class="q">&rdquo;</span>}`,
  styles: `
    :host { display: inline; }
    mark {
      color: inherit; padding: 0 2px; margin: 0 -1px; border-radius: 3px; font-weight: 500;
      background: color-mix(in srgb, var(--c) 13%, transparent);
    }
    .q { color: var(--sn-text-3); }
  `,
})
export class EfxQuote {
  text = input.required<string>();
  quoted = input(true);
  segs = computed(() => highlight(this.text()));
}

/** Letter avatar (soft tint of a stable per-address colour). */
@Component({
  selector: 'efx-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `@if (masked()) { <mat-icon class="fill">hexagon</mat-icon> } @else { {{ a().letter }} }`,
  host: { '[style.--c]': 'a().color', '[style.width.px]': 'size()', '[style.height.px]': 'size()', '[style.font-size.px]': 'size() * 0.44' },
  styles: `
    :host {
      display: inline-grid; place-items: center; flex: none; border-radius: 50%;
      background: color-mix(in srgb, var(--c) 14%, var(--sn-surface)); color: color-mix(in srgb, var(--c) 85%, var(--sn-text));
      font: 600 15px/1 var(--sn-font-display);
    }
    .mat-icon { font-size: 1.2em; width: 1em; height: 1em; line-height: 1; }
  `,
})
export class EfxAvatar {
  addr = input.required<string>();
  size = input(36);
  masked = input(false);
  a = computed(() => (this.masked() ? { letter: '', color: 'var(--g-grey)' } : avatarOf(this.addr())));
}

export const EFX_BITS = [EfxIntent, EfxQuote, EfxAvatar] as const;
