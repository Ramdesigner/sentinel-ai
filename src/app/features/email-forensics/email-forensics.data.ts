/**
 * Email Forensics — data extracted verbatim from the original bundle
 * (reference/bundle.pretty.js lines 22979–23282). Original variable names in comments.
 * Neon hex colours are replaced with Google palette values; unicode glyph icons with Material Symbols.
 */
import { G } from '../../core/palette';

// ── Types ────────────────────────────────────────────────────────────────────
export type Intent = 'Suspicious' | 'Pressure' | 'Coordinated' | 'Cover-up' | 'Destruction' | 'Routine';

export interface GraphNode { id: string; x: number; y: number; int: 0 | 1; broker?: 1; ring?: 1 }
/** [from, to, volume, afterHours, ring] */
export type GraphEdge = [string, string, number, 0 | 1, 0 | 1];
export interface HuntHit { ex: string; int: Intent; l: string }
export interface Hunt { q: string; hits: HuntHit[] }
export interface EmailAlert {
  id: string; rule: string; ruleName: string; sev: string; sevL: string;
  who: string; snip: string; int: Intent; t: string;
}
export interface Exhibit {
  ex: string; int: Intent; rel: number; from: string; to: string; date: string; sub: string; snip: string;
}
/** [id, name, description, agent, hitsPerMonth, defaultSensitivity] */
/** [key, icon, label, colour, outcome] */
export type Disposition = [string, string, string, string, string];

// ── cc · mailbox graph nodes ─────────────────────────────────────────────────
export const GRAPH_NODES: GraphNode[] = [
  { id: 'rajesh.malhotra', x: 120, y: 70, int: 1, broker: 1 },
  { id: 'amit.shah', x: 95, y: 150, int: 1 },
  { id: 'cost.center.head', x: 130, y: 225, int: 1 },
  { id: 'finance.team', x: 80, y: 295, int: 1 },
  { id: 'procurement.ops', x: 170, y: 330, int: 1 },
  { id: 'audit.desk', x: 60, y: 380, int: 1 },
  { id: 'suresh.m@prism', x: 420, y: 95, int: 0, ring: 1 },
  { id: 'accounts@smhold', x: 455, y: 180, int: 0, ring: 1 },
  { id: 'apex.bldg.mat', x: 415, y: 262, int: 0, ring: 1 },
  { id: 'ql.fintech', x: 470, y: 345, int: 0 },
  { id: 'nexus.facility', x: 390, y: 400, int: 0 },
];

// ── Rv · graph edges ─────────────────────────────────────────────────────────
export const GRAPH_EDGES: GraphEdge[] = [
  ['rajesh.malhotra', 'suresh.m@prism', 5, 1, 1],
  ['rajesh.malhotra', 'amit.shah', 3, 0, 0],
  ['rajesh.malhotra', 'cost.center.head', 2, 1, 0],
  ['finance.team', 'rajesh.malhotra', 1, 0, 0],
  ['suresh.m@prism', 'accounts@smhold', 4, 1, 1],
  ['accounts@smhold', 'apex.bldg.mat', 3, 0, 1],
  ['rajesh.malhotra', 'apex.bldg.mat', 2, 1, 1],
  ['procurement.ops', 'nexus.facility', 1, 0, 0],
  ['amit.shah', 'ql.fintech', 1, 0, 0],
];

// ── uc · semantic hunts ──────────────────────────────────────────────────────
export const HUNTS: Hunt[] = [
  {
    q: 'pricing discussed before bid opening',
    hits: [
      { ex: 'EM-001', int: 'Suspicious', l: "rajesh → suresh · 'split the Phase 3 invoice … below the threshold' — 4 days before bid opening" },
      { ex: 'EM-007', int: 'Coordinated', l: "suresh → accounts@smhold · 'match our quote minus 2%' — same template hash as winning bid" },
      { ex: 'EM-011', int: 'Cover-up', l: 'rajesh → cost.center.head · calendar shows off-site with vendor at bid-opening time' },
    ],
  },
  {
    q: 'vendor contact outside procurement channel',
    hits: [
      { ex: 'EM-003', int: 'Coordinated', l: "'Bhai, account change done as per plan' — familial address + bank switch, no procurement CC" },
      { ex: 'EM-005', int: 'Destruction', l: "'delete our previous conversations … use WhatsApp going forward' — channel escape captured" },
    ],
  },
  {
    q: 'approvals promised on calls',
    hits: [
      { ex: 'EM-002', int: 'Pressure', l: "'as we discussed on call … don't route through the regular committee' — verbal-approval pattern" },
      { ex: 'EM-009', int: 'Suspicious', l: "'will clear it tonight, confirm on phone' — after-hours, no written authority" },
    ],
  },
];

// ── Ut · intent / sentiment colours (+ Material icon) ────────────────────────
export const INTENT_COLOR: Record<Intent, string> = {
  Suspicious: G.amber,
  Pressure: G.orange,
  Coordinated: G.pink,
  'Cover-up': G.purple,
  Destruction: G.red,
  Routine: G.grey,
};
export const INTENT_ICON: Record<Intent, string> = {
  Suspicious: 'visibility',
  Pressure: 'speed',
  Coordinated: 'hub',
  'Cover-up': 'visibility_off',
  Destruction: 'delete_forever',
  Routine: 'check',
};

// ── Tg · live stream rotation [route, subject, intent] ───────────────────────
export const STREAM: [string, string, Intent][] = [
  ['po.desk→steelco', 'RE: PO-48312 delivery schedule', 'Routine'],
  ['claims.ops→tpa.desk', 'CLM-51844 documents received', 'Routine'],
  ['r.malhotra→suresh.m', 'Re: March billing — keep each under 5', 'Suspicious'],
  ['hr.services→all', 'Holiday calendar update', 'Routine'],
  ['dsa.metro→credit.desk', 'Profile fix before login — call me', 'Pressure'],
  ['finance.team→ap.desk', 'Duplicate query INV-9847', 'Routine'],
  ['suresh.m→accounts.sm', 'account change as per plan', 'Coordinated'],
  ['branch.ops→loans.hub', 'LN-88214 sanction papers', 'Routine'],
  ['cost.head→r.malhotra', 'tonight, before Monday audit', 'Cover-up'],
  ['surveyor.k→claims.ops', 'Garage estimate revised again', 'Suspicious'],
  ['it.helpdesk→all', 'Password expiry notice', 'Routine'],
  ['r.malhotra→suresh.m', 'delete previous — use WhatsApp', 'Destruction'],
];

// ── mn · live email alerts ───────────────────────────────────────────────────
export const ALERTS: EmailAlert[] = [
  {
    id: 'EA-311', rule: 'XC-03', ruleName: 'Evidence-destruction intent', sev: G.red, sevL: 'RED',
    who: 'r.malhotra → suresh.m@prism', snip: 'delete previous — use WhatsApp going forward', int: 'Destruction', t: '11:05',
  },
  {
    id: 'EA-309', rule: 'LN-01', ruleName: 'DSA back-channel pre-sanction', sev: G.amber, sevL: 'AMBER',
    who: 'dsa.metro → credit.desk', snip: 'profile fix before login — call me', int: 'Pressure', t: '10:41',
  },
  {
    id: 'EA-306', rule: 'PP-05', ruleName: 'Split-PO coordination', sev: G.amber, sevL: 'AMBER',
    who: 'r.malhotra → suresh.m@prism', snip: 'March billing — keep each under 5', int: 'Suspicious', t: '09:58',
  },
  {
    id: 'EA-301', rule: 'XC-05', ruleName: 'After-hours clustering', sev: G.amber, sevL: 'AMBER',
    who: 'cost.head → r.malhotra', snip: 'tonight, before Monday audit', int: 'Cover-up', t: '22:18',
  },
  {
    id: 'EA-297', rule: 'IN-01', ruleName: 'Surveyor familiarity', sev: G.blue, sevL: 'WATCH',
    who: 'surveyor.k → claims.ops', snip: 'garage estimate revised again', int: 'Suspicious', t: '09:12',
  },
];

// ── Cg · exhibits returned by the sweep ──────────────────────────────────────
export const EXHIBITS: Exhibit[] = [
  {
    ex: 'EM-014', int: 'Coordinated', rel: 97, from: 'ap.desk@ali.com', to: 'r.malhotra@apex.com', date: '2025-03-04 16:22',
    sub: 'RE: adjustment processed',
    snip: 'Processed ₹2.4L as advised — adjusted against Prism credit note. Matches the transfer reference in the statement you shared.',
  },
  {
    ex: 'EM-001', int: 'Suspicious', rel: 98, from: 'r.malhotra@apex.com', to: 'suresh.m@prisminfra.in', date: '2025-02-27 17:42',
    sub: 'RE: Phase 3 PO — split as discussed',
    snip: 'As we discussed on call, please split the Phase 3 invoice into separate line items below the threshold...',
  },
  {
    ex: 'EM-003', int: 'Coordinated', rel: 88, from: 'suresh.m@prisminfra.in', to: 'r.malhotra@apex.com', date: '2025-02-20 14:30',
    sub: 'RE: Bank account change — new details',
    snip: 'Bhai, account change done as per plan. New cooperative bank account active...',
  },
  {
    ex: 'EM-005', int: 'Destruction', rel: 99, from: 'r.malhotra@apex.com', to: 'suresh.m@prisminfra.in', date: '2025-01-28 11:05',
    sub: 'Delete previous emails — compliance check coming',
    snip: 'Please delete our previous conversations about the pricing arrangement. Use WhatsApp going forward.',
  },
];

// ── kv · investigation workflow steps ────────────────────────────────────────
export const WORKFLOW_STEPS: [string, string][] = [
  ['01', 'BRIEF'],
  ['02', 'SCOPE & RULES'],
  ['03', 'SWEEP'],
  ['04', 'REVIEW'],
  ['05', 'REPORT'],
];

// ── wv · dispositions ────────────────────────────────────────────────────────
export const DISPOSITIONS: Disposition[] = [
  ['escalate', 'gavel', 'Escalate to vigilance', G.red,
    'Escalated to Group Vigilance — full evidence pack transferred, custodian preservation extended.'],
  ['s143', 'description', 'Sec 143(12) referral', G.orange,
    'Auditor-referral drafted under Sec 143(12) — RegDesk notified, board audit committee copied.'],
  ['hr', 'person', 'HR disciplinary referral', G.blueLight,
    'Referred to HR for disciplinary inquiry — sealed exhibit access granted to inquiry officer only.'],
  ['close', 'check_circle', 'Close — unsubstantiated', G.green,
    'Closed as unsubstantiated — verdict labelled by SMRITI to tune rule precision.'],
];

// ── Inline literals from Nv (on-demand) ──────────────────────────────────────
export const ADHOC_RULES_SEED: [string, string, string][] = [
  ['AH-1', '₹2.4L ± 10% within 5d of statement UTR', G.yellow],
  ['AH-2', 'gratification vocab ∩ prisminfra.in', G.pink],
  ['AH-3', 'UTR/reference echo in mail bodies', G.blue],
  ['AH-4', 'channel-switch after allegation window', G.red],
];
export const CUSTODIANS_SEED = ['r.malhotra', 'suresh.m@prism', 'ap.desk', 'cost.center.head'];
export interface PlanStep { id: string; l: string; ag: string; st: 'run' | 'done' | 'open' }
export const PLAN_SEED: PlanStep[] = [
  { id: 'T1', l: 'Pull 90-day threads for all custodians', ag: 'SHRAVAN', st: 'run' },
  { id: 'T2', l: 'Mine attachments — doc anomalies & hashes', ag: 'DRISHTI', st: 'run' },
  { id: 'T3', l: 'Build counterparty & community graph', ag: 'RISHTA', st: 'run' },
  { id: 'T4', l: 'Reconstruct who-knew-when timeline', ag: 'SAMAY', st: 'run' },
  { id: 'T5', l: 'Cross-check statement UTR against corpus', ag: 'GANIT', st: 'run' },
  { id: 'T6', l: 'Prepare interview pack — R. Malhotra', ag: 'HUMAN', st: 'open' },
];
export const ALLEGATIONS = ['Kickback / gratification', 'UPSI leakage', 'DSA coaching', 'Claim collusion', 'Data exfiltration'];
export const BUILDER_USERS = ['r.malhotra', 'suresh.m@prism', 'dsa.metro', 'claims.ops', 'cfo.office'];
export const WINDOWS = ['30 days', '90 days', 'FY 24-25'];
export const SUGGESTIONS = [
  'Whistle-blower alleges kickbacks from Prism Infra to our procurement head — verify against this statement',
  'Did anyone discuss the Q3 results outside the insider list before disclosure?',
];
export const ATTACHMENTS: [ 'stmt' | 'wb', string][] = [
  ['stmt', 'hdfc_stmt_mar25.pdf'],
  ['wb', 'whistleblower.eml'],
];
export const SOURCES: [string, string][] = [
  ['Graph API', 'mailbox sweep'],
  ['Purview', 'holds + deleted'],
  ['Foundry', 'semantic index'],
];

/** Agent colours (original `Rt` fleet palette, remapped). SHRAVAN falls back to cyan → blue. */
export const AGENT_COLOR: Record<string, string> = {
  NIYAM: G.blue, KHATA: G.indigo, SETU: G.green, PARAKH: G.amber, RISHTA: G.red,
  DRISHTI: G.pink, GANIT: G.purple, SAMAY: G.blueLight, PRAGYA: G.yellow, TULA: G.red,
  HUMAN: G.orange,
};
export const agentColor = (id: string) => AGENT_COLOR[id] ?? G.blue;

// ── Helpers ──────────────────────────────────────────────────────────────────
const AVATAR_COLORS = [G.blue, G.red, G.green, G.purple, G.orange, G.teal, G.pink, G.indigo];
/** Gmail-style avatar: first letter + stable colour from the address. */
export function avatarOf(addr: string): { letter: string; color: string } {
  const a = (addr || '?').split('→')[0].trim().replace(/^⬡\s*/, '');
  let h = 0;
  for (let i = 0; i < a.length; i++) h = (h * 31 + a.charCodeAt(i)) >>> 0;
  return { letter: a.charAt(0).toUpperCase(), color: AVATAR_COLORS[h % AVATAR_COLORS.length] };
}

/** Lexicon tiers for highlighted risk phrases. */
const LEX_RED = G.red;
const LEX_AMBER = G.orange;

/** Risk phrases highlighted inside quotes (lexicon + rule vocabulary). */
const RISK_TERMS: [string, string][] = [
  ['delete', LEX_RED], ['whatsapp', LEX_RED], ['split', LEX_RED], ['under 5', LEX_RED], ['cash', LEX_RED],
  ['urgent', LEX_AMBER], ['tonight', LEX_AMBER], ['adjust', LEX_AMBER], ['offline', LEX_AMBER], ['bhai', LEX_AMBER],
  ['settle', LEX_AMBER], ['as discussed', LEX_AMBER], ['gift', LEX_AMBER],
  ['threshold', LEX_RED], ['as we discussed', LEX_AMBER], ['call me', LEX_AMBER], ['on call', LEX_AMBER],
  ['as per plan', LEX_AMBER], ['as advised', LEX_AMBER], ['audit', LEX_AMBER], ['compliance', LEX_AMBER],
  ['phone', LEX_AMBER], ['quote minus', LEX_RED],
];
const RISK_RE = new RegExp(
  '(' + RISK_TERMS.map((t) => t[0]).sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')',
  'gi',
);
export interface Seg { t: string; c: string | null }
/** Split text into plain and highlighted segments. */
export function highlight(text: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  text.replace(RISK_RE, (m, _g, idx: number) => {
    if (idx > last) out.push({ t: text.slice(last, idx), c: null });
    const term = RISK_TERMS.find((t) => t[0] === m.toLowerCase());
    out.push({ t: m, c: term ? term[1] : LEX_AMBER });
    last = idx + m.length;
    return m;
  });
  if (last < text.length) out.push({ t: text.slice(last), c: null });
  return out;
}

/** Hinglish / code-mixed marker detection (multilingual analysis). */
export function langOf(text: string): string | null {
  return /\b(bhai|ji|yaar|kar do|ho gaya|theek)\b/i.test(text) ? 'Hinglish' : null;
}
