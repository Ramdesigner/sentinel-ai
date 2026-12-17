/** Helpers shared by the employee-integrity blocks (Sentinel view, employee lens, money trail). */
import { docsOf } from './triage.lib';

const ACRONYMS: [RegExp, string][] = [
  [/\bdia\b/g, 'DIA'], [/\bdsa\b/g, 'DSA'], [/\btpa\b/g, 'TPA'], [/\bpurview\b/g, 'Purview'],
];

/** The prototype's all-caps headings in sentence case (acronyms kept). */
export function sentence(s: string): string {
  const low = ACRONYMS.reduce((t, [rx, to]) => t.replace(rx, to), s.toLowerCase());
  return low.replace(/[a-z]/i, (c) => c.toUpperCase());
}

/** Statements found unencrypted in the scoped email scan. */
export const statementsOf = (it: any): any[] => docsOf(it).filter((d) => d.type === 'STATEMENT');
