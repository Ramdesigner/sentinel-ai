/**
 * Live Monitor data & helpers — ported from the original bundle
 * (mv filters, vv event generators, dc agent list, pc node positions, bg/xg link paths, Rt agent roster).
 */
import { G, MODULES } from '../../core/palette';

export type Lane = 'green' | 'amber' | 'red';
export type ModKey = 'p2p' | 'tne' | 'loans' | 'insurance';

export interface MonEvent {
  id: string;
  amt: string;
  m: string;
  k: ModKey;
  c: string;
  red: [string, string];
  amber: [string, string];
}

export interface Check {
  st: 'idle' | 'run' | 'done' | 'warn';
  dur: number;
}

export interface Stage {
  item: MonEvent;
  checks: Record<string, Check>;
  lane: Lane;
  verdict: number | null;
  leaving: boolean;
  warnAgent: string | null;
  warnMsg: string | null;
}

/** `caseId` is set when an item is about one specific triage case. */
export interface AmberItem { id: string; amt: string; mod: ModKey; c: string; why: string; sla: number; caseId?: string }
export interface RedItem { id: string; amt: string; mod: ModKey; why: string; t: string; rec: string; caseId?: string }
export interface BusMsg { who: string; c: string; msg: string; n: number }

export const LANE_COLOR: Record<Lane, string> = { green: G.green, amber: G.amber, red: G.red };

/** Module filter tabs (original `mv`). */
export const MODULE_FILTERS: { key: 'all' | ModKey | 'warranty'; label: string; icon: string; color: string }[] = [
  { key: 'all', label: 'All', icon: 'apps', color: G.blue },
  { key: 'p2p', label: 'P2P', icon: MODULES['p2p'].icon, color: MODULES['p2p'].color },
  { key: 'tne', label: 'T&E', icon: MODULES['tne'].icon, color: MODULES['tne'].color },
  { key: 'loans', label: 'Loans', icon: MODULES['loans'].icon, color: MODULES['loans'].color },
  { key: 'insurance', label: 'Claims', icon: MODULES['insurance'].icon, color: MODULES['insurance'].color },
  { key: 'warranty', label: 'Warranty', icon: 'car_repair', color: '#e0b000' },
];

const rnd = (n: number) => Math.floor(Math.random() * n);

/** Random event generators per module (original `vv`). */
export const GENERATORS: Record<ModKey, () => MonEvent> = {
  p2p: () => ({
    id: 'INV-' + (66100 + rnd(29999)),
    amt: '₹' + (rnd(880) + 40) + 'k',
    m: 'P2P', k: 'p2p', c: MODULES['p2p'].color,
    red: ['DRISHTI', 'duplicate invoice — fingerprint 99.7%'],
    amber: ['GANIT', 'price 23% above benchmark — GM sign-off'],
  }),
  tne: () => ({
    id: 'EXP-' + (31000 + rnd(9999)),
    amt: '₹' + (rnd(80) + 8) + 'k',
    m: 'T&E', k: 'tne', c: MODULES['tne'].color,
    red: ['SETU', 'same bill claimed by 2 employees'],
    amber: ['SAMAY', 'weekend client meeting · calendar empty'],
  }),
  loans: () => ({
    id: 'LN-' + (88000 + rnd(9999)),
    amt: '₹' + (rnd(38) + 6) + 'L',
    m: 'LOANS', k: 'loans', c: MODULES['loans'].color,
    red: ['DRISHTI', 'salary slip 96.4% synthetic — GenAI'],
    amber: ['PARAKH', 'income vs 26AS variance 41%'],
  }),
  insurance: () => ({
    id: 'CLM-' + (51000 + rnd(9999)),
    amt: '₹' + (rnd(260) + 30) + 'k',
    m: 'CLAIMS', k: 'insurance', c: MODULES['insurance'].color,
    red: ['KHATA', 'provider has no physical existence'],
    amber: ['RISHTA', '3rd claim, same X-ray, new district'],
  }),
};

export interface AgentDef { id: string; role: string; tool: string; color: string; icon: string }

/** Agent roster (original `Rt`), glyphs replaced by Material Symbols, colours by Google palette. */
export const AGENTS: Record<string, AgentDef> = {
  NIYAM: { id: 'NIYAM', role: 'Rules Agent', tool: 'rules.eval', color: G.blue, icon: 'rule' },
  KHATA: { id: 'KHATA', role: 'Registry Agent', tool: 'mca.lookup', color: G.indigo, icon: 'account_balance' },
  SETU: { id: 'SETU', role: 'Cross-Entity Agent', tool: 'exposure.map', color: G.green, icon: 'lan' },
  PARAKH: { id: 'PARAKH', role: 'TPRM Agent', tool: 'gstn.trace', color: G.orange, icon: 'storefront' },
  RISHTA: { id: 'RISHTA', role: 'COI Agent', tool: 'din.familygraph', color: G.red, icon: 'family_history' },
  DRISHTI: { id: 'DRISHTI', role: 'Document Forensics', tool: 'doc.phash+ela', color: G.pink, icon: 'document_scanner' },
  GANIT: { id: 'GANIT', role: 'Statistics Agent', tool: 'benford.test', color: G.purple, icon: 'query_stats' },
  SAMAY: { id: 'SAMAY', role: 'Temporal Agent', tool: 'time.correlate', color: G.teal, icon: 'schedule' },
  PRAGYA: { id: 'PRAGYA', role: 'Synthesis Agent', tool: 'llm.synthesize', color: G.yellow, icon: 'auto_awesome' },
  TULA: { id: 'TULA', role: 'Scoring Agent', tool: 'risk.score', color: G.red, icon: 'balance' },
  SUTRADHAR: { id: 'SUTRADHAR', role: 'Orchestrator', tool: 'plan · dispatch · monitor', color: G.blue, icon: 'account_tree' },
  ABHYAS: { id: 'ABHYAS', role: 'Model Trainer', tool: 'train.challenger', color: G.blueLight, icon: 'model_training' },
  SMRITI: { id: 'SMRITI', role: 'Feedback Capture', tool: 'verdict.log', color: G.greenDark, icon: 'edit_note' },
};

/** The nine screening specialists (original `dc`). */
export const SCREEN_AGENTS = ['NIYAM', 'KHATA', 'SETU', 'PARAKH', 'RISHTA', 'DRISHTI', 'GANIT', 'SAMAY', 'PRAGYA'];

// ── Diagram geometry (viewBox 0 0 1120 440) ─────────────────────────────────
export const VB = { w: 1120, h: 440 };
export const NODE = { w: 184, h: 60 };
export const EVENT_BOX = { x: 10, y: 182, w: 166, h: 68 };
export const SUTRA_BOX = { x: 196, y: 170, w: 152, h: 92 };
export const TULA_BOX = { x: 1004, y: 166, w: 104, h: 100 };
const CY = 216;

/** Node top-left positions (original `pc`, re-spaced for larger Material cards). */
export const POS: Record<string, [number, number]> = {
  NIYAM: [382, 40], KHATA: [382, 186], SETU: [382, 332],
  PARAKH: [588, 40], RISHTA: [588, 186], DRISHTI: [588, 332],
  GANIT: [794, 40], SAMAY: [794, 186], PRAGYA: [794, 332],
};

/** SUTRADHAR → agent link (original `bg`). */
export function inPath(id: string): string {
  const [x, y] = POS[id];
  const sx = SUTRA_BOX.x + SUTRA_BOX.w;
  const cy = y + NODE.h / 2;
  const mid = (sx + x) / 2;
  return `M ${sx} ${CY} C ${mid} ${CY}, ${mid} ${cy}, ${x} ${cy}`;
}

/** Agent → TULA link (original `xg`). */
export function outPath(id: string): string {
  const [x, y] = POS[id];
  const ex = x + NODE.w;
  const cy = y + NODE.h / 2;
  const mid = (ex + TULA_BOX.x) / 2;
  return `M ${ex} ${cy} C ${mid} ${cy}, ${mid} ${CY}, ${TULA_BOX.x} ${CY}`;
}

export const EXIT_PATH = `M ${TULA_BOX.x + TULA_BOX.w} ${CY} L ${VB.w} ${CY}`;

/** Seed state from the original. */
export const SEED_AMBER: AmberItem[] = [
  { id: 'LN-88214', amt: '₹14.2L', mod: 'loans', c: MODULES['loans'].color, why: 'blocked DSA re-application · same promoter DIN', sla: 11040, caseId: 'SEN-LN-2001' },
  { id: 'INV-67041', amt: '₹4.98L', mod: 'p2p', c: MODULES['p2p'].color, why: 'split-PO pattern · 2 same-day POs just below ₹5L', sla: 6480, caseId: 'SEN-P2P-0891' },
  { id: 'EXP-31877', amt: '₹68k', mod: 'tne', c: MODULES['tne'].color, why: 'venue "refund" paid to the approver · weekend client meeting, calendar empty', sla: 9300, caseId: 'SEN-TNE-1001' },
  { id: 'CLM-52240', amt: '₹2.4L', mod: 'insurance', c: MODULES['insurance'].color, why: '3rd claim on the same X-ray, filed in a new district', sla: 7800, caseId: 'SEN-INS-2990' },
];
export const SEED_RED: RedItem[] = [
  { id: 'V-4821 · Prism Infra', amt: '₹2.8 Cr', mod: 'p2p', why: 'ring-graph hit · payment frozen pre-disbursement', t: '04:37', rec: '₹2.8 Cr held', caseId: 'SEN-P2P-0891' },
  { id: 'EXP-30412 · travel agency', amt: '₹1.9L', mod: 'tne', why: 'same hotel bill claimed by 2 employees', t: '03:12', rec: '₹1.9L held', caseId: 'SEN-TNE-1001' },
  { id: 'LN-87120 · DSA file', amt: '₹26L', mod: 'loans', why: 'salary slip 96.4% synthetic — GenAI', t: '02:55', rec: '₹26L held', caseId: 'SEN-LN-1990' },
  { id: 'PRV-7720 · hospital trust', amt: '₹38L', mod: 'insurance', why: 'provider has no physical existence', t: '02:48', rec: '₹38L held', caseId: 'SEN-INS-2990' },
];
export const AMBIENT_BUS: [string, string, string][] = [
  ['SUTRADHAR', G.blue, 'throughput nominal · SLA green'],
  ['ABHYAS', G.blueLight, 'drift check: all rules in band'],
  ['SMRITI', G.greenDark, 'verdicts labelled'],
];
