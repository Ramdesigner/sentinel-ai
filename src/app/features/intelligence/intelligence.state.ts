import { signal } from '@angular/core';
import { EngineTab } from './intelligence.data';

/**
 * In the original these lived in the root `gc` component, so the chosen view, engine tab,
 * filters and search survived switching screens. Module-level signals keep that behaviour.
 */
export const intelView = signal<'loop' | 'engine'>('loop'); // original: s
export const engineTab = signal<EngineTab>('rules'); // original: pe
export const ruleModule = signal<string>('all'); // original: xn
export const ruleSort = signal<'worst' | 'best' | 'recent'>('worst'); // original: Sn
export const patternQuery = signal(''); // original: _i
