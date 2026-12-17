// Intelligence screen data copied verbatim from the original bundle
// (reference/bundle.pretty.js: `Ev`/`Cv` at 22530, Learning Loop stages / changelog / pattern
// chips inline in `Fv` (22601+), pending approvals `pg` at 12187). Colours remapped to Google.
import { G } from '../../core/palette';

/** original: Ev — live rules and their owning agents */
export const LIVE_RULES = [
  {
    id: 'R-117',
    name: 'Invoice splitting below approval threshold',
    owner: 'NIYAM',
    oc: G.blue,
    tuner: 'ABHYAS',
    prec: 96.2,
    dp: 1.8,
    note: 'threshold auto-calibrated ₹4.85L → ₹4.80L · 2 retro-flags validated',
    st: 'LIVE · v3',
  },
  {
    id: 'R-201',
    name: 'Duplicate invoice — content fingerprint',
    owner: 'DRISHTI',
    oc: G.pink,
    tuner: 'ABHYAS',
    prec: 99.1,
    dp: 0.3,
    note: 'phash cutoff tightened after 1 false positive in Q3',
    st: 'LIVE · v5',
  },
  {
    id: 'R-243',
    name: 'Director–family conflict of interest',
    owner: 'RISHTA',
    oc: G.red,
    tuner: 'ABHYAS',
    prec: 94.7,
    dp: 2.1,
    note: 'family-graph depth extended to 2nd degree after Prism case',
    st: 'LIVE · v2',
  },
  {
    id: 'R-318',
    name: 'Synthetic document (GenAI) detection',
    owner: 'DRISHTI',
    oc: G.pink,
    tuner: 'ABHYAS',
    prec: 92.4,
    dp: 4.6,
    note: 'born from a task DRISHTI spawned mid-run · promoted after 30-day challenger win',
    st: 'LIVE · v1',
  },
  {
    id: 'R-356',
    name: 'Impossible approval sequence (time)',
    owner: 'SAMAY',
    oc: G.blueLight,
    tuner: 'ABHYAS',
    prec: 97.8,
    dp: 0.9,
    note: 'badge + calendar + approval timestamps fused',
    st: 'LIVE · v2',
  },
];

/** original: Cv — rules proposed by SHODH */
export const PROPOSED_RULES = [
  {
    id: 'R-401',
    name: 'Sequential invoice numbering across related vendors',
    by: 'SHODH',
    ev: '14 historical cases match · est. precision 91% · ₹3.1 Cr would have been caught',
  },
  {
    id: 'R-402',
    name: 'Weekend approval clusters by single officer',
    by: 'SHODH',
    ev: 'anomaly cluster across 3 entities · 41 approvals · 0 business justification found',
  },
];

/** The Learning Loop stages (inline in `Fv`). Icons replace the original text-only stages. */
export const LOOP_STAGES = [
  { name: 'DETECT', label: 'Detect', role: '', sub: 'fleet fires on live events', color: G.blue, icon: 'sensors' },
  { name: 'INVESTIGATE', label: 'Investigate', role: '', sub: 'agents build the evidence', color: G.indigo, icon: 'travel_explore' },
  { name: 'HUMAN VERDICT', label: 'Human verdict', role: '', sub: 'amber gate · you command', color: G.amber, icon: 'gavel' },
  { name: 'SMRITI', label: 'SMRITI', role: 'Feedback capture', sub: 'every verdict labelled', color: G.greenDark, icon: 'label' },
  { name: 'ABHYAS', label: 'ABHYAS', role: 'Model trainer', sub: 'challenger retrained nightly', color: G.blueLight, icon: 'model_training' },
  { name: 'SHODH', label: 'SHODH', role: 'Discovery agent', sub: 'new rules proposed', color: G.pink, icon: 'lightbulb' },
  { name: 'NIYAM SHIPS v+1', label: 'NIYAM ships v+1', role: 'Rules agent', sub: 'policy as code, signed', color: G.blue, icon: 'rocket_launch' },
];

/** "This week in learning" changelog (inline in `Fv`). */
export const CHANGELOG = [
  { day: 'MON', dc: G.greenDark, text: ' · R-117 threshold recalibrated ₹4.85L → ₹4.80L — ', b: '2 retro-catches, both validated', bc: G.greenDark, icon: 'tune' },
  { day: 'TUE', dc: G.greenDark, text: ' · AB-004 settlement-time variant won → ', b: 'deployed, +5.6% catch rate', bc: G.blue, icon: 'science' },
  { day: 'WED', dc: G.pink, text: ' · SHODH proposed R-401 sequential-numbering rule — ', b: 'awaiting your ratification below', bc: G.amber, icon: 'lightbulb' },
  { day: 'THU', dc: G.greenDark, text: ' · SMRITI labelled 96 investigator verdicts into the training corpus', b: '', bc: '', icon: 'label' },
  { day: 'FRI', dc: G.greenDark, text: ' · drift alert on R-243 cleared after family-graph depth extension', b: '', bc: '', icon: 'check_circle' },
];

/** "Pattern library · 12" chips (inline in `Fv`). */
export const PATTERN_CHIPS: [string, number][] = [
  ['Escalation Arc', 14],
  ['Channel-Escape', 21],
  ['Split-Threshold', 38],
  ['Ghost Vendor', 6],
  ['Ring / Community', 4],
  ['Baseline-Deviate', 57],
  ['Quid-pro-quo', 4],
  ['Synthetic Doc', 11],
  ['Velocity Burst', 9],
  ['Round-Amount', 26],
  ['Family-Vendor', 7],
  ['Impossible-Sequence', 5],
];

/**
 * Pattern-library entries (ids in PATTERN_LIBRARY) that describe each learning-loop chip.
 * Only chips with a matching write-up are listed; the others open without a library entry.
 */
export const PATTERN_RELATED: Record<string, string[]> = {
  'Split-Threshold': ['PL-001'],
  'Ghost Vendor': ['PL-004'],
  'Ring / Community': ['PL-006'],
  'Baseline-Deviate': ['PL-005', 'PL-008'],
  'Synthetic Doc': ['PL-012', 'PL-009', 'PL-010'],
  'Velocity Burst': ['PL-002', 'PL-005'],
  'Family-Vendor': ['PL-003'],
  'Impossible-Sequence': ['PL-009', 'PL-011'],
};

/** original: pg — auto-dispose queue awaiting reviewer approval */
export const PENDING_APPROVALS = [
  { id: 'SEN-P2P-1201', vendor: 'Acme Office Supplies', score: 16, module: 'p2p', entity: 'AMF', reason: '3 low flags; clean TPRM/COI; ₹2.4L', confidence: 96 },
  { id: 'SEN-TNE-1201', vendor: 'Rahul Singh (Analyst)', score: 14, module: 'tne', entity: 'APE', reason: '2 minor cab exceptions', confidence: 98 },
  { id: 'SEN-LN-2201', vendor: 'GoodCredit DSA (Jaipur)', score: 19, module: 'loans', entity: 'AFL', reason: 'Minor doc delays; 0% NPA', confidence: 94 },
  { id: 'SEN-INS-3201', vendor: 'AutoFix Garage, Andheri', score: 18, module: 'insurance', entity: 'ALI', reason: 'Repair 8% above — within variance', confidence: 95 },
  { id: 'SEN-TNE-1202', vendor: 'Priya Nair (Asst. Mgr)', score: 11, module: 'tne', entity: 'AFG', reason: '3 late submissions; amounts OK', confidence: 99 },
  { id: 'SEN-P2P-1203', vendor: 'Metro Cab Corporate', score: 20, module: 'p2p', entity: 'ACD', reason: 'Rate 12% deviation — tolerance OK', confidence: 93 },
];

/** Engine sub-tabs (original state `pe`). */
export const ENGINE_TABS = [
  { id: 'rules', l: 'Rule Performance', c: G.blue, icon: 'rule' },
  { id: 'abtests', l: 'A/B Threshold Tests', c: G.amber, icon: 'science' },
  { id: 'feedback', l: 'Feedback Loop', c: G.indigo, icon: 'autorenew' },
  { id: 'patterns', l: 'Pattern Library', c: G.pink, icon: 'pattern' },
  { id: 'calibrations', l: 'Calibration History', c: G.green, icon: 'tune' },
  { id: 'approvals', l: 'Auto-Dispose Queue', c: G.orange, icon: 'playlist_add_check' },
] as const;
export type EngineTab = (typeof ENGINE_TABS)[number]['id'];

/** Feedback-loop KPI tiles (inline in `gc`). */
export const FEEDBACK_KPIS = [
  { l: 'Auto-Disposition Rate', v: 67.5, d: 1, s: '%', sub: 'of total alerts', c: G.indigo, icon: 'auto_mode' },
  { l: 'Reviewer Concurrence', v: 96.9, d: 1, s: '%', sub: 'with auto-dispositions', c: G.green, icon: 'handshake' },
  { l: 'Override Feed-Back', v: 100, d: 0, s: '%', sub: 'of overrides go to model', c: G.pink, icon: 'model_training' },
  { l: 'Loop Closure Time', v: 4.2, d: 1, s: ' days', sub: 'feedback→deployment', c: G.blue, icon: 'timer' },
];
