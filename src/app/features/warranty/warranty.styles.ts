/** Styles shared by the warranty views. */
export const W_STYLES = `
  :host { display: block; min-width: 0; }
  .stack { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
  .ph { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
  .ph b { font: 600 13.5px var(--sn-font-display); color: var(--sn-text); }
  .ph span { font-size: 11.5px; color: var(--sn-text-3); }
  .lede { max-width: 860px; font-size: 13px; line-height: 1.6; color: var(--sn-text-2); }
  h2.big { font: 600 20px/1.3 var(--sn-font-display); letter-spacing: -.015em; color: var(--sn-text); }
  .key { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 10px; font-size: 11.5px; color: var(--sn-text-2); }
  .key i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; }
  .note { font-size: 11.5px; line-height: 1.5; color: var(--sn-text-3); margin-top: 10px; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 600; white-space: nowrap;
    color: var(--c); background: color-mix(in srgb, var(--c) 15%, transparent); }
  .wlink { border: 0; background: none; padding: 0; font: inherit; color: var(--sn-primary); cursor: pointer; }
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  svg text { font-family: var(--sn-font); fill: var(--sn-text); }
  svg text.dim { fill: var(--sn-text-2); }
  svg text.faint { fill: var(--sn-text-3); }
  .scroll-x { overflow-x: auto; }
  @keyframes w-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes w-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  @keyframes w-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  .bar-fill { display: block; height: 100%; border-radius: inherit; transform-origin: left; animation: w-grow .8s var(--sn-ease-emph) both; }
  .w-in { animation: w-in .45s var(--sn-ease-emph) both; }
`;
