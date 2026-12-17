import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { remap } from '../../core/palette';

/**
 * Early-warning radar scope: a subtle decorative ring with a slow sweep beam and
 * faint blips *behind* the projected `<sn-radar>` (ECharts). `size` must match the
 * radar's size; the ring is sized to the radar's outer polygon (radius 66%).
 */
@Component({
  selector: 'sn-radar-sweep',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="scope" [style.width.px]="size()" [style.height.px]="size()" [style.--c]="c()" [style.--inset.px]="inset()">
      <div class="disc"></div>
      <div class="beam" [style.animation-duration.s]="speed()"></div>
      @for (b of blips(); track $index) {
        <span class="blip" [style.left.%]="b[0]" [style.top.%]="b[1]" [style.animation-delay.s]="b[2]"></span>
      }
      <div class="content"><ng-content /></div>
    </div>
  `,
  styles: `
    :host { display: inline-block; }
    .scope { position: relative; }
    .disc, .beam { position: absolute; inset: var(--inset); border-radius: 50%; pointer-events: none; }
    .disc { border: 1px dashed color-mix(in srgb, var(--c) 22%, var(--sn-border)); }
    .beam {
      background: conic-gradient(from 0deg, color-mix(in srgb, var(--c) 13%, transparent) 0deg, transparent 60deg, transparent 360deg);
      animation: sweep linear infinite;
      mask: radial-gradient(circle, #000 69%, transparent 70%);
    }
    .blip {
      position: absolute; width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px; border-radius: 50%;
      background: var(--c); opacity: 0; pointer-events: none; animation: blip 3.2s ease-out infinite;
    }
    .content { position: relative; z-index: 1; }
    @keyframes sweep { to { transform: rotate(360deg); } }
    @keyframes blip { 0% { opacity: 0; transform: scale(.4); } 15% { opacity: .55; transform: scale(1); } 100% { opacity: 0; transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) { .beam, .blip { animation: none; } }
  `,
})
export class RadarSweep {
  size = input(240);
  color = input('#e88a00');
  speed = input(4);
  /** [left%, top%, delay s] */
  blips = input<[number, number, number][]>([
    [36, 30, 0.2], [66, 42, 1.4], [44, 66, 2.3], [58, 24, 0.9],
  ]);
  c = computed(() => remap(this.color()));
  /** sn-radar (radarOption) draws its outer ring at 66% of size/2 → inset = size · 0.17. */
  inset = computed(() => Math.round(this.size() * 0.17));
}
