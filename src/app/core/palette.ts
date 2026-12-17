/**
 * Sentinel AI — Google-inspired colour system.
 *
 * `G` is the brand palette. `l` mirrors the original app's palette keys
 * (cyan / indigo / danger / success / warning …) so ported code and data keep
 * working, but every value now resolves to a Google colour or a theme CSS var.
 */
export const G = {
  blue: '#007aff',
  blueLight: '#0a84ff',
  red: '#ff3b30',
  yellow: '#f5b400',
  amber: '#e88a00',
  green: '#2a9d4b',
  greenDark: '#248a3d',
  orange: '#f2711c',
  purple: '#af52de',
  violet: '#bf5af2',
  pink: '#ff2d55',
  teal: '#30b0c7',
  indigo: '#5856d6',
  periwinkle: '#7d7aff',
  grey: '#8e8e93',
} as const;

/** Legacy palette keys used throughout the original code. */
export const l = {
  base: 'var(--sn-bg)',
  surface: 'var(--sn-surface)',
  elevated: 'var(--sn-surface-2)',
  border: 'var(--sn-border)',
  borderStrong: 'var(--sn-border-strong)',
  cyan: G.blue,
  indigo: G.indigo,
  danger: G.red,
  success: G.green,
  warning: G.amber,
  text: 'var(--sn-text)',
  textSec: 'var(--sn-text-2)',
  textMuted: 'var(--sn-text-3)',
};

/** Maps any neon hex from the original bundle to its Google equivalent. */
const LEGACY_HEX: Record<string, string> = {
  '#00d4ff': G.blue, '#38bdf8': G.blueLight, '#6366f1': G.indigo, '#818cf8': G.periwinkle,
  '#a78bfa': G.purple, '#c084fc': G.violet, '#f472b6': G.pink, '#ef4444': G.red,
  '#fb923c': G.orange, '#fbbf24': G.yellow, '#f59e0b': G.amber, '#34d399': G.green,
  '#10b981': G.green, '#3adb9a': G.greenDark, '#22c55e': G.green, '#06b6d4': G.teal,
  '#14b8a6': '#30b0c7', '#8b5cf6': '#af52de', '#ec4899': '#ff2d55', '#f97316': G.orange,
  '#eab308': G.yellow, '#3b82f6': G.blue, '#60a5fa': G.blueLight,
};
export function remap(hex: string | undefined | null): string {
  if (!hex) return G.blue;
  return LEGACY_HEX[hex.toLowerCase()] ?? hex;
}

/** Hex colour + alpha (0–1) → rgba(). Works with #rgb / #rrggbb. */
export function alpha(hex: string, a: number): string {
  let h = remap(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Risk score (0–100) → colour. */
export function scoreColor(score: number): string {
  if (score >= 80) return G.red;
  if (score >= 60) return G.orange;
  if (score >= 40) return G.amber;
  return G.green;
}

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | string;
export function severityColor(sev: Severity): string {
  const s = String(sev || '').toLowerCase();
  if (s.startsWith('crit') || s === 'red') return G.red;
  if (s.startsWith('high') || s === 'amber') return G.orange;
  if (s.startsWith('med')) return G.amber;
  if (s.startsWith('low') || s === 'green') return G.green;
  return G.grey;
}

export interface ModuleDef {
  id: 'p2p' | 'tne' | 'loans' | 'insurance';
  name: string;
  short: string;
  icon: string; // Material Symbols name
  color: string;
  rules: number;
  eType: string;
  tLabel: string;
}

/** The four integrity modules, with Material icons and Google colours. */
export const MODULES: Record<string, ModuleDef> = {
  p2p: { id: 'p2p', name: 'P2P Procurement', short: 'P2P', icon: 'inventory_2', color: G.blue, rules: 142, eType: 'Vendor', tLabel: 'Vendor & Employee Integrity Triage' },
  tne: { id: 'tne', name: 'Travel & Expense', short: 'Travel', icon: 'flight_takeoff', color: G.purple, rules: 98, eType: 'Employee', tLabel: 'Employee T&E Triage' },
  loans: { id: 'loans', name: 'Loans & Advances', short: 'Loans', icon: 'account_balance', color: G.orange, rules: 87, eType: 'Borrower', tLabel: 'Borrower, DSA & Employee Triage' },
  insurance: { id: 'insurance', name: 'Insurance Claims', short: 'Insurance', icon: 'health_and_safety', color: G.green, rules: 73, eType: 'Claimant/Provider', tLabel: 'Claims, Agent & Employee Triage' },
};
export const MODULE_LIST = Object.values(MODULES);

/** Accept "p2p" | "P2P" | "Travel" | "T&E" | "tne" … and return the module. */
export function moduleOf(key: string | undefined | null): ModuleDef {
  const k = String(key || '').toLowerCase();
  if (k.includes('p2p') || k.includes('procure') || k.includes('vendor')) return MODULES['p2p'];
  if (k.includes('tne') || k.includes('t&e') || k.includes('travel') || k.includes('expense')) return MODULES['tne'];
  if (k.includes('loan') || k.includes('dsa') || k.includes('borrow')) return MODULES['loans'];
  if (k.includes('insur') || k.includes('claim')) return MODULES['insurance'];
  return MODULES['p2p'];
}
