/**
 * Triage — shared constants and text builders ported from the original bundle
 * (G1/j1 agent roster, _1 copilot drafts, V1 "Ask" replies, Z1 investigator narrative,
 * pa sentiment palette, X1 doc-type styles).
 */
import { G, MODULES } from '../../core/palette';
import { DOCS_BY_ALERT, EMAILS_BY_ALERT } from '../../data/sentinel.data';

/** original G1 — the ten SUTRADHAR specialist agents (index = pipeline step). */
export const AGENT_NAMES = ['NIYAM', 'KHATA', 'SETU', 'PARAKH', 'SHRAVAN', 'DRISHTI', 'GANIT', 'SAMAY', 'PRAGYA', 'TULA'];
/** original j1 — the tool each agent calls. */
export const AGENT_TOOLS = [
  'rules.eval', 'mca.lookup', 'exposure.map', 'gstn.trace', 'graph.mail',
  'doc.phash+ela', 'benford.test', 'time.correlate', 'llm.synthesize', 'risk.score',
];
/** Material icon per pipeline step (presentation only). */
export const AGENT_ICONS = ['rule', 'account_tree', 'hub', 'travel_explore', 'mail', 'document_scanner', 'functions', 'schedule', 'psychology', 'speed'];

export type TabId = 'summary' | 'ask' | 'emails' | 'docs' | 'graph' | 'timeline' | 'flags' | 'checks' | 'coi' | 'txns' | 'copilot' | 'activity';
export interface DetailTab { id: TabId; label: string; icon: string }

/** The 11 evidence sections the agents compile (labels in plain language; ids unchanged). */
export function detailTabs(module: string, item?: any): DetailTab[] {
  const checks = item?.empChecks && item?.tprm ? 'Emp + TPRM'
    : module === 'tne' || item?.empChecks ? 'Checks (Employee)' : 'Checks (TPRM)';
  const employee = module === 'tne' || !!item?.empChecks;
  return [
    { id: 'summary', label: 'Summary', icon: 'auto_awesome' },
    { id: 'ask', label: 'Ask', icon: 'forum' },
    { id: 'emails', label: 'Emails', icon: 'mail' },
    { id: 'docs', label: 'Documents', icon: 'description' },
    { id: 'graph', label: 'Network', icon: 'hub' },
    { id: 'timeline', label: 'Timeline', icon: 'calendar_month' },
    { id: 'flags', label: 'Red flags', icon: 'flag' },
    { id: 'checks', label: checks, icon: employee ? 'badge' : 'verified_user' },
    { id: 'coi', label: 'Conflicts of interest', icon: 'diversity_3' },
    { id: 'txns', label: 'Transactions', icon: 'receipt_long' },
    { id: 'copilot', label: 'Copilot', icon: 'smart_toy' },
  ];
}

/** Verdict wording shared by the Summary verdict card and the finding popup. */
export const verdictLevel = (s: number) => (s >= 80 ? 'Critical' : s >= 60 ? 'Elevated' : s >= 40 ? 'Moderate' : 'Low');
export const verdictAction = (s: number) => (s >= 80 ? 'Suspend & escalate' : s >= 60 ? 'Investigate' : 'Monitor');

/** Popup layout styles (mirrors the `.pm-*` reference in predictive.page.scss). */
export const PM_STYLES = `
  .pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: var(--sn-border); border: 1px solid var(--sn-border); border-radius: 12px; overflow: hidden; margin-bottom: 12px; }
  .pm-stat { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; background: var(--sn-surface); min-width: 0; }
  .pm-l { font-size: 12px; color: var(--sn-text-2); }
  .pm-v { font: 600 22px/1.15 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); font-feature-settings: 'tnum'; overflow-wrap: anywhere; }
  .pm-s { font-size: 11.5px; color: var(--sn-text-3); }
  .pm-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 12px; margin-bottom: 12px; }
  .pm-grid--2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  @media (max-width: 900px) { .pm-grid, .pm-grid--2 { grid-template-columns: 1fr; } }
  .pm-card { box-shadow: none; min-width: 0; }
  .pm-action { display: flex; gap: 12px; align-items: flex-start; border-color: color-mix(in srgb, var(--c) 28%, var(--sn-border)); background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); }
  .pm-action-ic { width: 36px; height: 36px; flex: none; border-radius: 10px; display: grid; place-items: center; color: #fff; background: var(--c);
    mat-icon { font-size: 20px; width: 20px; height: 20px; } }
  .pm-action-t { font: 600 16px/1.3 var(--sn-font-display); color: var(--sn-text); margin-top: 2px; }
  .pm-action-p { font-size: 12.5px; color: var(--sn-text-2); margin-top: 4px; }
  .pm-text { font-size: 13px; color: var(--sn-text); line-height: 1.6; }
  .pm-sub { font-size: 12px; color: var(--sn-text-2); margin-top: 8px; line-height: 1.5; }
`;

/** Original module entity glyph (eIcon) → Material icon. */
export const ENTITY_ICON: Record<string, string> = { p2p: 'domain', tne: 'person', loans: 'assignment_ind', insurance: 'local_hospital' };

/** Queue score colour (original: ≥75 danger, ≥50 warning, else success). */
export const queueColor = (s: number) => (s >= 75 ? G.red : s >= 50 ? G.amber : G.green);
/** Verdict colour (original X1: ≥80 danger, ≥60 warning, ≥40 orange, else success). */
export const verdictColor = (s: number) => (s >= 80 ? G.red : s >= 60 ? G.amber : s >= 40 ? G.orange : G.green);

/** Document anomaly type → colour / icon (original X1 `v` + Docs tab maps). */
export const DOC_TYPE: Record<string, { c: string; icon: string; label: string }> = {
  DUPLICATE: { c: G.red, icon: 'content_copy', label: 'DUPLICATE' },
  FORGED: { c: '#c5221f', icon: 'gpp_bad', label: 'FORGED' },
  TAMPERED: { c: G.orange, icon: 'edit_document', label: 'TAMPERED' },
  SIMILAR: { c: G.amber, icon: 'compare', label: 'SIMILAR' },
  QR_MISMATCH: { c: G.orange, icon: 'qr_code_2', label: 'QR MISMATCH' },
  STATEMENT: { c: G.indigo, icon: 'account_balance', label: 'STATEMENT' },
};
export const docType = (t: string) => DOC_TYPE[t] ?? { c: G.indigo, icon: 'attach_file', label: t };

/** original pa — email sentiment → colour (Emails tab). */
export const SENTIMENT: Record<string, string> = {
  Suspicious: G.amber, Pressure: G.orange, Coordinated: G.pink, 'Cover-up': G.red, Destruction: G.red, Neutral: G.grey,
};
/** Broader sentiment map used by the Summary "Communication Signals" card. */
export const SENTIMENT_SUMMARY: Record<string, string> = {
  Suspicious: G.amber, Pressure: G.orange, Coordinated: G.pink, 'Cover-up': G.red, Destruction: G.red, Neutral: G.indigo,
  Deceptive: G.red, Collusion: G.red, Fabrication: G.red, Managerial: G.purple, Bypass: G.orange,
};
export const ADVERSE = ['Cover-up', 'Coordinated', 'Collusion', 'Fabrication', 'Destruction'];

/** original mr — documents that have a rendered forensic comparison. */
export const DOC_VIEWERS: Record<string, string> = {
  "DOC-701": "Email \u2192 spouse's bank statement \u2192 Group payment",
  "DOC-702": "Son's bank statement \u2014 'FEE' credits from a panel advocate",
  "DOC-703": "Son's Form 26AS \u2014 deductor TAN = vendor master",
  "DOC-704": "Two 'independent' firms, one template \u2014 and a shop-front address",
  "DOC-705": "Same SARFAESI notice billed to two entities",
  "DOC-706": "Invoice line count vs allocation register",
  "DOC-711": "Email \u2192 approver's own bank statement \u2192 card settlement",
  "DOC-712": "Spouse's Form 26AS \u2014 travel agency commission",
  "DOC-713": "Bill 4471 \u2014 original vs date-edited copy",
  "DOC-714": "GST charged after the GSTIN was cancelled",
  "DOC-721": "Email \u2192 credit manager's bank statement \u2192 disbursal",
  "DOC-722": "Spouse's Form 26AS \u2014 DSA commission",
  "DOC-723": "Borrower statement \u2014 submitted vs bank original",
  "DOC-724": "Salary slip vs EPFO and MCA",
  "DOC-731": "Spouse's ITR-V / 26AS \u2014 fees from the hospital trust",
  "DOC-732": "Claims manager's bank statement \u2014 credits from the selling agent",
  "DOC-733": "Discharge summaries \u2014 claim 07 vs claim 19",
  "DOC-734": "Final bill vs agreed tariff",
  "DOC-006": "Procurement Head's spouse \u2014 credit from SM Holdings",
  "DOC-104": "Branch head \u2014 credit from QuickLend promoter",
  "DOC-205": "Claims officer \u2014 fees from MedAudit",
  "DOC-305": "Arun Kapoor \u2014 'refunds' from the family LLP",
  'DOC-001': 'Side-by-side: INV-9847 vs INV-9832',
  'DOC-004': 'Side-by-side: Prism vs SM Holdings quotations',
  'DOC-101': 'Salary slip + verification + geo-evidence',
  'DOC-003': 'Original draft → Split POs',
  'DOC-QR-9921': 'Printed invoice + QR-decoded payload',
  'DOC-302': 'Same bill, two employees, two entities',
};

export const emailsOf = (it: any): any[] => EMAILS_BY_ALERT[it?.id] || [];
export const docsOf = (it: any): any[] => DOCS_BY_ALERT[it?.id] || [];

/** original _1 — Copilot drafts. */
export function copilotText(kind: string, t: any): string {
  const a = MODULES[t.module];
  const em = emailsOf(t);
  const today = new Date().toLocaleDateString('en-IN');
  if (kind === 'memo')
    return `INVESTIGATION MEMO — CONFIDENTIAL
To: Group CAE | From: Sentinel AI
Date: ${today} | Ref: ${t.id}
Module: ${a.name} | Risk: ${t.riskScore}/100

Subject: ${t.subject} (${t.subjectId})

1. SUMMARY
${t.flags.length} flags. Exposure: ${t.monetaryImpact}. ${t.coi.status}.

2. TOP FINDINGS
${t.flags.slice(0, 3).map((n: any, o: number) => `${o + 1}. [${n.severity}] ${n.rule}: ${n.detail}`).join('\n\n')}

3. CROSS-ENTITY
${t.crossEntity.map((n: any) => `- ${n.entity}: ${n.label}`).join('\n')}

4. COMMUNICATION TRAIL
${em.length} relevant emails identified via Graph API.
${em.slice(0, 2).map((n: any) => `- ${n.date}: "${n.subject}" [${n.sentiment}]`).join('\n')}

5. NEXT STEPS
- Investigation with defined scope
- ${a.eType} show-cause
- Regulatory assessment
- Audit Committee reporting

Sentinel AI — Integrity Operating System`;
  if (kind === 'email') {
    const n = t.module === 'tne' ? 'HR Head' : 'BU Head';
    return `Subject: URGENT — ${t.subject} | ${t.id}

Dear [${n}],

${t.flags.length} anomalies for "${t.subject}" at ${t.entityName}.
Score: ${t.riskScore}/100. Exposure: ${t.monetaryImpact}.

Key:
${t.flags.slice(0, 3).map((o: any) => `- ${o.rule}: ${o.detail.slice(0, 70)}...`).join('\n')}

${em.length > 0 ? `Email trail: ${em.length} relevant communications identified.\n\n` : ''}Actions:
1. Hold transactions
2. Assessment in 5 days

Sentinel AI`;
  }
  if (kind === 'block')
    return `SYSTEM ACTION: ${t.module === 'p2p' ? 'SAP Block' : t.module === 'tne' ? 'Expense Freeze' : t.module === 'loans' ? 'Channel Block' : 'Claims Hold'}
Target: ${t.subject} (${t.subjectId})
Entity: ${t.entity}
Ref: ${t.id}
Effective: ${today}
Score: ${t.riskScore}/100. ${t.coi.status}.
Approval: Entity Head + CFO + Group CAE`;
  if (kind === 'meeting')
    return `${t.module === 'tne' ? 'EMPLOYEE DISCUSSION' : 'FORMAL ENQUIRY'}

${a.eType}: ${t.subject}
Ref: ${t.id}

1. Findings (25 min)
${t.flags.slice(0, 3).map((n: any, o: number) => `${String.fromCharCode(97 + o)}. ${n.rule}`).join('\n')}

${t.coi.status !== 'NO CONFLICT' ? `2. COI Discussion (15 min)\n${t.coi.detail.slice(0, 80)}...\n\n` : ''}3. Remediation
- Written response: 7 days

Sentinel AI`;
  return '';
}

/** original V1 — conversational investigation replies. */
export function askReply(q: string, t: any): string {
  const a = q.toLowerCase();
  const em = emailsOf(t);
  if (a.includes('similar') || a.includes('pattern') || a.includes('other'))
    return `Scanning all 10 entities...

Found ${Math.floor(Math.random() * 2) + 1} additional ${MODULES[t.module].eType.toLowerCase()}s with similar patterns. The ${t.subject} case is the most severe with ${t.flags.length} correlated flags.

Recommend extending investigation methodology to related cases.`;
  if (a.includes('impact') || a.includes('block') || a.includes('suspend'))
    return `If action taken against ${t.subject}:

Exposure: ${t.monetaryImpact}
Recovery potential: 40-60%
Operational impact: Manageable with 30-day transition
Risk score reduction: -8 to -12 points for ${t.entity}

Recommend proceeding — inaction risk exceeds disruption.`;
  if (a.includes('email') || a.includes('communication'))
    return `Communication trail for ${t.subject}:

${em.length} relevant emails found via Graph API.

${em.slice(0, 3).map((n: any) => `✉ ${n.date}
From: ${n.from} → ${n.to}
Subject: "${n.subject}"
Sentiment: ${n.sentiment}
Relevance: ${n.relevance}%
⚠ ${n.flagReason}`).join('\n\n')}

These communications provide critical evidence of coordination and intent.`;
  if (a.includes('regulatory') || a.includes('rbi') || a.includes('irdai'))
    return `Regulatory implications for ${t.subject}:

Applicable regulations identified. Potential penalty exposure: ₹1-2 Cr.
Mandatory filings may be required within 7-15 days.
Recommend immediate compliance assessment.`;
  return `${t.subject} (${t.subjectId}): ${t.flags.length} flags, score ${t.riskScore}/100, exposure ${t.monetaryImpact}.

Try asking:
• "Show email trail"
• "What's the impact if we block?"
• "Similar patterns across entities?"
• "Regulatory implications?"`;
}

/** original Z1 — investigator narrative. */
export function narrative(e: any): string {
  const t = docsOf(e);
  const a = emailsOf(e);
  const o = e.flags.filter((f: any) => f.severity === 'Critical');
  const r = [...new Set(t.map((f: any) => f.type as string))];
  const s = a.reduce((f: Record<string, number>, v: any) => ((f[v.sentiment] = (f[v.sentiment] || 0) + 1), f), {});
  const c = Object.entries(s).filter(([f]) =>
    ['Cover-up', 'Coordinated', 'Collusion', 'Fabrication', 'Destruction', 'Pressure', 'Suspicious'].includes(f),
  ) as [string, number][];
  const u: string[] = [];
  const climb = e.trajectory[e.trajectory.length - 1] - e.trajectory[0];
  u.push(`▸ ${e.subject} (${e.subjectId}) at ${e.entityName} carries a risk score of ${e.riskScore}/100 — a ${climb}-point climb over the past 10 months.`);
  u.push('');
  if (o.length > 0) {
    u.push(`▸ ${o.length} critical anomal${o.length === 1 ? 'y' : 'ies'} dominate${o.length === 1 ? 's' : ''} the picture: ${o
      .slice(0, 2).map((f: any) => f.rule.toLowerCase()).join(' and ')}${o.length > 2 ? `, plus ${o.length - 2} more` : ''}.`);
    u.push('');
  }
  if (t.length > 0) {
    const crit = t.filter((f: any) => f.severity === 'Critical').length;
    u.push(`▸ Document forensics surface ${t.length} anomal${t.length === 1 ? 'y' : 'ies'} — ${r.map((f) => f.toLowerCase().replace('_', ' ')).join(', ')}. ${crit > 0 ? `${crit} are critical-severity and warrant immediate forensic deep-dive.` : ''}`);
    u.push('');
  }
  if (c.length > 0) {
    u.push(`▸ Email trail shows ${c.reduce((f, [, v]) => f + v, 0)} adverse-sentiment communications (${c.map(([f, v]) => `${v} ${f.toLowerCase()}`).join(', ')}) — providing intent evidence beyond the transactional anomalies.`);
    u.push('');
  }
  if (e.coi.status !== 'NO CONFLICT') {
    u.push(`▸ Conflict of interest is ${e.coi.status === 'CONFLICT DETECTED' ? 'confirmed' : 'suspected'}: ${e.coi.detail.toLowerCase()}${e.coi.relatedPartyTxn ? ` Undisclosed related-party transactions of ${e.coi.relatedPartyTxn} compound the exposure.` : ''}`);
    u.push('');
  }
  u.push(`▸ Total exposure at risk: ${e.monetaryImpact}. Recovery potential is materially impaired without coordinated action across ${e.crossEntity.length} entities.`);
  u.push('');
  u.push(`◆ Bottom line: this is ${e.riskScore >= 80 ? 'NOT a control gap — it is a deliberate scheme' : e.riskScore >= 60 ? 'a credible fraud signal requiring escalation' : 'an early-stage risk that warrants enhanced monitoring'}. Recommend ${e.riskScore >= 80 ? 'immediate suspension and Audit Committee escalation' : e.riskScore >= 60 ? 'targeted investigation within 14 days' : 'watchlist tracking with quarterly review'}.`);
  return u.join('\n');
}

/** original bv — split a snippet into highlighted keyword segments. */
export function highlight(text: string, keys: string[] | undefined): { t: string; h: boolean }[] {
  let a = [{ t: text, h: false }];
  (keys || []).forEach((n) => {
    const o: { t: string; h: boolean }[] = [];
    a.forEach((r) => {
      if (r.h) { o.push(r); return; }
      const s = r.t.toLowerCase().indexOf(n.toLowerCase());
      if (s < 0) { o.push(r); return; }
      o.push({ t: r.t.slice(0, s), h: false }, { t: r.t.slice(s, s + n.length), h: true }, { t: r.t.slice(s + n.length), h: false });
    });
    a = o;
  });
  return a.filter((x) => x.t);
}
