/**
 * Sentinel AI — agent roster shared by Agent Fleet and Agent Mesh.
 * Original names: `Rt` (investigation agents), `cv` (exit lanes), `Rg` (learning agents),
 * `fv` (autonomy), `pv` (technique), `gv` (descriptions), `sc` (autonomy colour),
 * `Sg` (workflow mesh), `Ag` (agent lookup). Text copied verbatim; colours mapped to Google.
 */
import { G } from '../../core/palette';

export type Autonomy = 'L4 AUTONOMOUS' | 'L3 SUPERVISED' | 'L2 ASSISTED';

export interface MeshAgent {
  id: string;
  /** Devanagari name */
  hi: string;
  role: string;
  tool: string;
  color: string;
  /** Material Symbols name (replaces the original unicode glyph) */
  icon: string;
  /** simulated run duration in the live mesh (ms) */
  dur: number;
  /** what the agent reports on the bus */
  find: string;
}

export interface FleetAgent {
  id: string;
  hi: string;
  role: string;
  tool: string;
  color: string;
  icon: string;
  grade: Autonomy;
  model: string;
  d: string;
}

/** `Rt` — the ten investigation specialists, in dispatch order. */
export const MESH_AGENTS: MeshAgent[] = [
  {
    id: 'NIYAM', hi: 'नियम', role: 'Rules Agent', tool: 'rules.eval', color: G.indigo, icon: 'gavel', dur: 2600,
    find: '3 rule hits — invoice splitting below ₹5L threshold, 14 invoices',
  },
  {
    id: 'KHATA', hi: 'खाता', role: 'Registry Agent', tool: 'mca.lookup', color: '#007b83', icon: 'menu_book', dur: 3400,
    find: 'MCA: inc. 2023 \xB7 14-B Malhotra Tower \xB7 director DIN 09341276',
  },
  {
    id: 'SETU', hi: 'सेतु', role: 'Cross-Entity Agent', tool: 'exposure.map', color: G.green, icon: 'device_hub', dur: 3000,
    find: 'Exposure across 10 entities: ₹2.8 Cr \xB7 SM Holdings linked',
  },
  {
    id: 'PARAKH', hi: 'परख', role: 'TPRM Agent', tool: 'gstn.trace', color: G.orange, icon: 'storefront', dur: 3800,
    find: 'No GST filings \xD72 qtrs \xB7 single customer \xB7 no physical premises',
  },
  {
    id: 'RISHTA', hi: 'रिश्ता', role: 'COI Agent', tool: 'din.familygraph', color: G.red, icon: 'family_restroom', dur: 3200,
    find: 'Director = sister-in-law of Group procurement head — COI confirmed',
  },
  {
    id: 'DRISHTI', hi: 'दृष्टि', role: 'Document Forensics', tool: 'doc.phash+ela', color: G.pink, icon: 'document_scanner', dur: 4200,
    find: "3 'competing' bids 94.3% identical \xB7 email: 'keep each under 5'",
  },
  {
    id: 'GANIT', hi: 'गणित', role: 'Statistics Agent', tool: 'benford.test', color: G.purple, icon: 'functions', dur: 2800,
    find: 'Benford deviation σ2.9 \xB7 amounts clustered ₹4.8–4.9L',
  },
  {
    id: 'SAMAY', hi: 'समय', role: 'Temporal Agent', tool: 'time.correlate', color: G.teal, icon: 'schedule', dur: 2600,
    find: 'Invoices within 48h of approvals \xB7 same approver every time',
  },
  {
    id: 'PRAGYA', hi: 'प्रज्ञा', role: 'Synthesis Agent', tool: 'llm.synthesize', color: G.yellow, icon: 'auto_awesome', dur: 3000,
    find: '38 exhibits synthesized into evidenced case narrative',
  },
  {
    id: 'TULA', hi: 'तुला', role: 'Scoring Agent', tool: 'risk.score', color: '#b31412', icon: 'balance', dur: 2200,
    find: 'Risk 91 \xB7 CRITICAL \xB7 actions ranked by exposure',
  },
];

/** `cv` — every alert exits through a lane. */
export const EXIT_LANES = [
  { color: G.green, icon: 'check_circle', t: 'GREEN \xB7 AUTO-CLEARED', pct: 84.6, n: 1055, d: 'closed with evidence archive \xB7 zero human minutes' },
  { color: G.amber, icon: 'front_hand', t: 'AMBER \xB7 HUMAN GATE', pct: 12.1, n: 151, d: 'evidence pack → investigator verdict \xB7 SLA 3.4 h' },
  { color: G.red, icon: 'block', t: 'RED \xB7 BLOCKED', pct: 3.3, n: 41, d: 'payment frozen pre-disbursement \xB7 recovery initiated' },
];

/** `fv` — autonomy grade per specialist. */
export const AUTONOMY: Record<string, Autonomy> = {
  NIYAM: 'L4 AUTONOMOUS',
  KHATA: 'L4 AUTONOMOUS',
  SETU: 'L4 AUTONOMOUS',
  PARAKH: 'L4 AUTONOMOUS',
  RISHTA: 'L3 SUPERVISED',
  DRISHTI: 'L4 AUTONOMOUS',
  GANIT: 'L4 AUTONOMOUS',
  SAMAY: 'L4 AUTONOMOUS',
  PRAGYA: 'L3 SUPERVISED',
  TULA: 'L4 AUTONOMOUS',
};

/** `pv` — model / technique per specialist. */
export const TECHNIQUE: Record<string, string> = {
  NIYAM: 'Policy-as-code engine + LLM interpreter',
  KHATA: 'Tool-use agent \xB7 registry mesh',
  SETU: 'Graph traversal \xB7 10-entity exposure map',
  PARAKH: 'Tool-use agent \xB7 GSTN/vendor mesh',
  RISHTA: 'Graph neural network \xB7 director–family graph',
  DRISHTI: 'Vision transformer + forensic heads \xB7 long-doc LLM',
  GANIT: 'Statistical battery \xB7 Benford + clustering',
  SAMAY: 'Sequence models \xB7 approval-time correlation',
  PRAGYA: 'Reasoning LLM \xB7 128k ctx synthesis',
  TULA: 'Calibrated GBM + LLM adjudication notes',
};

/** `gv` — fleet descriptions per specialist. */
export const DESCRIPTION: Record<string, string> = {
  NIYAM:
    'Policy custodian — the 400+ rule engine is deterministic, versioned code: it auto-clears, gates and blocks with records any auditor can replay. NIYAM authors and ships that policy (human-ratified) and interprets rule outcomes inside a case. The engine blocks; the agent never does.',
  KHATA:
    'In-case registry investigator — the moment a case opens, pulls MCA, IBBI and director records through governed, deterministic lookups; knows a 3-week-old shell with ₹1L capital when it sees one. Population screening stays with rules.',
  SETU: 'Cross-entity investigator — continuous matching across all 10 group entities is deterministic graph joins; when a vendor flags anywhere, SETU walks that graph inside the case and maps group-wide exposure, killing the oldest trick in group fraud.',
  PARAKH:
    'Third-party deep-diver — continuous vendor re-scoring is rules + ML; when one flags, PARAKH runs the full appraisal: GSTN filing gaps, customer concentration, physical existence, sanctions. Vendors are re-scored, not re-onboarded.',
  RISHTA:
    "COI Agent — walks the director–family–address graph to find the relationships no declaration form ever discloses; the agent that caught the procurement head's sister-in-law.",
  DRISHTI:
    'Document forensics — extraction-first on contracts, invoices and bids (the sanctioned inversion). The perceptual-hash duplicate sweep is a model running estate-wide; DRISHTI investigates its hits: ELA tamper, QR/IRP validation, GenAI-forgery fingerprinting.',
  GANIT:
    'Statistics interpreter — the Benford batteries, amount clustering and threshold-evasion analytics run as models across the estate; inside a case GANIT reads their output and sees the ₹4.8–4.9L cluster a human eye scrolls straight past.',
  SAMAY:
    'Temporal investigator — on a flagged case, fuses invoice dates, approval timestamps, calendars and badge data; catches the bid opened while the officer was off-site with the vendor.',
  PRAGYA:
    "Synthesis Agent — reads every other agent's evidence and writes the adjudication-ready narrative with full lineage; 38 exhibits in, one case file out.",
  TULA: 'The scorer is a calibrated model — per-factor attribution, every point of the 94 explainable, every case ranked by exposure. TULA the agent writes the adjudication note that tells the reviewer why.',
};

/** `Rg` — the learning-loop agents. */
export const LEARNING_AGENTS: FleetAgent[] = [
  {
    id: 'SHODH', hi: 'शोध', role: 'Discovery Agent', tool: 'anomaly.cluster \xB7 param.propose', color: G.violet, icon: 'travel_explore',
    grade: 'L2 ASSISTED', model: 'Unsupervised discovery agent',
    d: 'Hunts fraud patterns nobody wrote a rule for — clusters anomalies across modules, telemetry and time; drafts new rules with historical evidence attached. Proposes only; humans ratify every rule it authors.',
  },
  {
    id: 'ABHYAS', hi: 'अभ्यास', role: 'Model Trainer', tool: 'train.challenger \xB7 promote.model', color: G.blueLight, icon: 'model_training',
    grade: 'L3 SUPERVISED', model: 'Champion–challenger trainer',
    d: 'Retrains challenger scorers nightly on fresh human verdicts; promotes a challenger only on out-of-time precision gain; watches drift on all 400+ rules and recalibrates thresholds when fraudsters adapt.',
  },
  {
    id: 'SMRITI', hi: 'स्मृति', role: 'Feedback Capture', tool: 'verdict.log \xB7 label.store', color: G.greenDark, icon: 'history_edu',
    grade: 'L3 SUPERVISED', model: 'Feedback pipeline',
    d: "The fleet's memory — records every human verdict with its reasons, labels true and false positives, and feeds the training corpus. Every investigator decision makes tomorrow's system sharper.",
  },
];

export const SUTRADHAR: FleetAgent = {
  id: 'SUTRADHAR', hi: 'सूत्रधार', role: 'Chief Orchestrator',
  tool: 'plan.decompose \xB7 dispatch \xB7 spawn.authorise', color: G.blue, icon: 'hub', grade: 'L4 AUTONOMOUS',
  model: 'Planning LLM + policy governor',
  d: 'Decomposes each case that tops the ranked queue into tasks, dispatches the fleet in parallel waves, authorises tasks agents spawn mid-run, and signs the shift handover. Holds the threads — never the pen on payments.',
};

export const SHRAVAN: FleetAgent = {
  id: 'SHRAVAN', hi: 'श्रवण', role: 'Comms Agent \xB7 E3-gated', tool: 'graph.mail \xB7 patterns \xB7 thread.rebuild',
  color: '#ff2d55', icon: 'hearing', grade: 'L3 SUPERVISED', model: 'Reasoning LLM + retrieval over Graph API / Purview',
  d: 'Communications investigator — works only inside an approved E3 scope: thread reconstruction, language-pattern mapping, brief→rule translation, evidence-cited findings. Ambient screening is metadata rules; humans conclude intent.',
};

/** The specialists as fleet cards (Rt + fv/pv/gv). */
export const SPECIALISTS: FleetAgent[] = MESH_AGENTS.map((a) => ({
  id: a.id, hi: a.hi, role: a.role, tool: a.tool, color: a.color, icon: a.icon,
  grade: AUTONOMY[a.id], model: TECHNIQUE[a.id], d: DESCRIPTION[a.id],
}));

/** Full fleet roster in original order: orchestrator, 10 specialists, SHRAVAN, learning agents. */
export const FLEET: FleetAgent[] = [SUTRADHAR, ...SPECIALISTS, SHRAVAN, ...LEARNING_AGENTS];

/** `sc` — autonomy grade → colour. */
export function autonomyColor(grade: string): string {
  return grade.startsWith('L4') ? G.green : grade.startsWith('L3') ? G.blue : G.amber;
}

export const AUTONOMY_LEVELS = [
  { grade: 'L4 AUTONOMOUS', icon: 'verified', text: 'acts within a signed policy envelope' },
  { grade: 'L3 SUPERVISED', icon: 'visibility', text: 'acts with async human review' },
  { grade: 'L2 ASSISTED', icon: 'lightbulb', text: 'only recommends' },
] as const;

/** `Ag` — look up icon / colour / tool for any node name on a workflow mesh. */
export function agentMeta(id: string): { icon: string; color: string; tool: string } {
  const a = MESH_AGENTS.find((x) => x.id === id) || LEARNING_AGENTS.find((x) => x.id === id);
  if (a) return { icon: a.icon, color: a.color, tool: a.tool };
  if (id === 'SHRAVAN') return { icon: SHRAVAN.icon, color: SHRAVAN.color, tool: 'graph.mail \xB7 patterns' };
  if (id === 'SUTRADHAR') return { icon: 'hub', color: G.blue, tool: 'plan \xB7 dispatch' };
  return { icon: 'circle', color: G.grey, tool: '' };
}

export interface Workflow {
  key: string;
  l: string;
  color: string;
  icon: string;
  workers: string[];
  cross: [string, string, string][];
  tail: [string, string, string][];
  exit: string[];
  note: string;
}

/** `Sg` — per-module worker pipelines shown on the workflow mesh. */
export const WORKFLOWS: Workflow[] = [
  {
    key: 'p2p', l: 'P2P \xB7 INVOICE SCREENING', color: G.blue, icon: 'inventory_2',
    workers: ['NIYAM', 'KHATA', 'GANIT', 'SETU', 'PARAKH', 'RISHTA', 'DRISHTI', 'SAMAY'],
    cross: [
      ['KHATA', 'RISHTA', 'directors → family graph'],
      ['DRISHTI', 'SAMAY', 'doc dates → timeline'],
      ['GANIT', 'NIYAM', 'cluster → rule check'],
    ],
    tail: [['PRAGYA', 'synthesis', G.yellow], ['TULA', 'score → lanes', '#b31412']],
    exit: ['GREEN 84%', 'AMBER 12%', 'RED 4%'],
    note: 'SUTRADHAR dispatches Wave-1 (rules \xB7 registry \xB7 statistics) in parallel; deep agents receive Wave-1 evidence over the A2A bus mid-flight; DRISHTI can spawn a GenAI deep-scan — SUTRADHAR authorises, TULA holds scoring until every thread returns.',
  },
  {
    key: 'loans', l: 'LOANS \xB7 FILE TRIAGE', color: G.orange, icon: 'account_balance',
    workers: ['NIYAM', 'KHATA', 'PARAKH', 'DRISHTI', 'GANIT', 'SAMAY'],
    cross: [
      ['DRISHTI', 'PARAKH', 'salary slip ↔ GSTN income'],
      ['KHATA', 'SAMAY', 'DIN history → timing'],
    ],
    tail: [['PRAGYA', 'synthesis', G.yellow], ['TULA', 'score → lanes', '#b31412']],
    exit: ['GREEN 78%', 'AMBER 17%', 'RED 5%'],
    note: "Income-document forensics leads: DRISHTI's synthetic-doc verdict re-weights every other agent's confidence in real time; SAMAY runs deviation-shopping checks against the full sanction history across DSAs.",
  },
  {
    key: 'insurance', l: 'CLAIMS \xB7 ADJUDICATION', color: G.green, icon: 'health_and_safety',
    workers: ['NIYAM', 'RISHTA', 'GANIT', 'SAMAY', 'DRISHTI', 'SETU'],
    cross: [
      ['RISHTA', 'GANIT', 'provider familiarity → frequency'],
      ['SETU', 'NIYAM', 'cross-entity claim match'],
    ],
    tail: [['PRAGYA', 'synthesis', G.yellow], ['TULA', 'score → lanes', '#b31412']],
    exit: ['GREEN 88%', 'AMBER 9%', 'RED 3%'],
    note: 'Provider-familiarity (RISHTA) and duplicate-image hashing (DRISHTI) converge on the same claim; anything clean in one entity is still checked against all 10 via SETU before a rupee settles.',
  },
  {
    key: 'email', l: 'EMAIL \xB7 COMMS HUNT', color: G.amber, icon: 'mail',
    workers: ['SHRAVAN', 'DRISHTI', 'RISHTA', 'GANIT', 'SAMAY'],
    cross: [
      ['SHRAVAN', 'RISHTA', 'counterparties → graph'],
      ['SHRAVAN', 'SAMAY', 'threads → who-knew-when'],
    ],
    tail: [['PRAGYA', 'narrative + exhibits', G.yellow], ['TULA', 'exhibit ranking', '#b31412']],
    exit: ['EXHIBITS → CASE ROOM'],
    note: 'SHRAVAN maps language patterns and entities from the corpus (humans conclude intent); RISHTA builds counterparty communities; SAMAY reconstructs who-knew-when; PRAGYA writes the escalation-arc narrative — every claim traceable to an exhibit.',
  },
  {
    key: 'learn', l: 'LEARNING \xB7 NIGHTLY CYCLE', color: G.teal, icon: 'school',
    workers: ['SMRITI', 'ABHYAS', 'SHODH'],
    cross: [
      ['SMRITI', 'ABHYAS', 'labelled verdicts → training'],
      ['SHODH', 'ABHYAS', 'candidate rules → backtest'],
    ],
    tail: [['NIYAM', 'ships policy v+1', G.indigo], ['SUTRADHAR', 'adopts at 00:00', G.blue]],
    exit: ['POLICY v7.3.2'],
    note: "Every human verdict becomes training data; challengers must beat champions out-of-time; SHODH's proposals carry evidence packs; nothing ships without human ratification — the loop closes signed.",
  },
];

/** Agent Fleet footer cards. */
export const FLEET_PRINCIPLES = [
  {
    t: 'GUARDRAILS', color: G.amber, icon: 'shield',
    d: 'Payment blocks & vendor freezes always human-countersigned \xB7 risk ≥ 60 always gates \xB7 adverse action on people never automated \xB7 every tool call logged with prompt, evidence and signature.',
  },
  {
    t: 'MODEL ROUTING', color: G.indigo, icon: 'alt_route',
    d: 'Deterministic rules and hashes run first at near-zero cost. Vision and statistical heads pre-filter. Reasoning LLMs are invoked only where judgement is needed — cost follows risk.',
  },
  {
    t: 'AUDIT CHAIN', color: G.green, icon: 'link',
    d: 'Every decision — automated or human — is hashed and anchored to an append-only chain. Any regulator or auditor can verify the policy version, evidence set and verdict behind every rupee moved or held.',
  },
];
