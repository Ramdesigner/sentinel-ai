/** Mechanism Doctrine content — original `Av`. Text verbatim, colours mapped to Google. */
import { G } from '../../core/palette';

export interface Tier {
  key: string;
  verb: string; // "RULES detect"
  label: string; // full original tier heading
  color: string;
  icon: string;
  count: number | null; // workflows in this tier
  unit: string;
  items: string[];
  zones?: { z: string; t: string; d: string; icon: string }[];
  foot: string;
  footIcon: string;
}

export const TIERS: Tier[] = [
  {
    key: 'rules', verb: 'RULES detect', color: G.green, icon: 'rule', count: 16, unit: 'workflows',
    label: 'RULES — DETERMINISTIC \xB7 16 WORKFLOWS \xB7 100% OF EVENTS \xB7 SUB-SECOND',
    items: [
      'Event screening', 'Green auto-clear', 'Red block \xB7 payment holds', 'Registry & API checks', 'Amber-gate plumbing',
      'Doc-field rules', 'Email governance (E0)', 'Metadata screening (E1)', 'Alert queue \xB7 SLA', 'E3 content gate',
      'Channel-escape capture', 'Pseudonymisation', 'Supervision sampling', 'Verdict labeling', 'Golden regression', 'Audit chain',
    ],
    foot: 'blocks & holds live here — nothing non-deterministic ever touches money', footIcon: 'lock',
  },
  {
    key: 'ml', verb: 'ML ranks', color: G.purple, icon: 'insights', count: 9, unit: 'workflows',
    label: 'ML — MODELS \xB7 9 WORKFLOWS \xB7 SCORE, MATCH, RANK THE FLAGS',
    items: [
      'Risk scoring (TULA)', 'Duplicate / fuzzy match', 'Benford & anomalies', 'Cross-entity graph', 'Forgery / GenAI vision',
      'Email baselines (E2)', 'Recalibration', 'A/B threshold tests', 'Whistleblower linking',
    ],
    foot: 'async sweeps re-scan the CLEARED population — cleared ≠ exited', footIcon: 'autorenew',
  },
  {
    key: 'agents', verb: 'AGENTS investigate', color: G.blue, icon: 'smart_toy', count: 11, unit: 'workflows \xB7 4 zones',
    label: 'AGENTS \xB7 11 WORKFLOWS IN 4 ZONES \xB7 FLAGGED CASES ONLY',
    items: [],
    zones: [
      { z: 'Z1', t: 'Case investigation', d: 'orchestrate \xB7 specialists \xB7 synthesis \xB7 critic \xB7 drafts', icon: 'manage_search' },
      { z: 'Z2', t: 'Document extraction', d: '(inverted — no SQL rule reads a PDF)', icon: 'description' },
      { z: 'Z3', t: 'Gated email investigation', d: '(inside E3 only)', icon: 'mark_email_read' },
      { z: 'Z4', t: 'Drafting & language', d: 'A writes \xB7 R executes \xB7 H ratifies', icon: 'edit_document' },
    ],
    foot: 'post-event only \xB7 never in a blocking path \xB7 every tool call logged \xB7 benchmark-gated (≥90% FP-agree \xB7 ≥95% recall)',
    footIcon: 'policy',
  },
  {
    key: 'humans', verb: 'HUMANS decide', color: G.amber, icon: 'gavel', count: null, unit: '',
    label: 'HUMANS DECIDE — EVERY CONSEQUENTIAL OUTCOME',
    items: ['verdicts', 'releases', 'ratifications', 'content access', 'unmasking', 'signatures'],
    foot: "dispositions become tomorrow's labels", footIcon: 'replay',
  },
];

export const PROHIBITIONS = [
  'agents never scan raw populations',
  'agents never block or touch payments',
  'agents never assert intent — humans conclude it',
  'no ambient email content — metadata only (E1/E2)',
];
