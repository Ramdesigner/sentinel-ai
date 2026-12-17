// Extracted verbatim from reference/bundle.pretty.js (RegDesk, component `dv`).
// Neon hex colours run through remap() so they resolve to the Google palette.
import { remap } from '../../core/palette';

export interface Filing {
  id: string;
  reg: string;
  authority: string;
  title: string;
  linked: string;
  due: string;
  dueColor: string;
  status: string;
  statusColor: string;
  owner: string;
  drafted: string;
}

/** original: hg (lines 18294–18360) */
export const FILINGS: Filing[] = [
  {
    id: 'RF-001',
    reg: 'Sec 143(12)',
    authority: 'Board / MCA · ADT-4',
    title: 'Auditor fraud reporting — Prism Infra shell network',
    linked: 'CASE-2401 · ₹2.8 Cr',
    due: '4 days',
    dueColor: remap('#EF4444'),
    status: 'AI-DRAFTED',
    statusColor: remap('#F59E0B'),
    owner: 'Awaiting Partner sign-off',
    drafted: '38 sec',
  },
  {
    id: 'RF-002',
    reg: 'RBI FMR-1',
    authority: 'RBI · CIMS Portal',
    title: 'Fraud monitoring return — QuickLend DSA ring',
    linked: 'CASE-2388 · ₹14.2 Cr',
    due: '9 days',
    dueColor: remap('#F59E0B'),
    status: 'AI-DRAFTED',
    statusColor: remap('#F59E0B'),
    owner: 'CFO review queue',
    drafted: '41 sec',
  },
  {
    id: 'RF-003',
    reg: 'IRDAI Fraud Return',
    authority: 'IRDAI · Annual + Event',
    title: 'TPA fraud disclosure — MedAssure phantom hospitals',
    linked: 'CASE-2395 · ₹7.2 Cr',
    due: '16 days',
    dueColor: remap('#10B981'),
    status: 'IN REVIEW',
    statusColor: remap('#00D4FF'),
    owner: 'CCO · Legal concurrence',
    drafted: '44 sec',
  },
  {
    id: 'RF-004',
    reg: 'Audit Committee Pack',
    authority: 'Quarterly · Board',
    title: 'Q4 Integrity Report — all modules, 10 entities',
    linked: '128 cases consolidated',
    due: '21 days',
    dueColor: remap('#10B981'),
    status: 'AUTO-COMPILED',
    statusColor: remap('#6366F1'),
    owner: 'CAE final edit',
    drafted: '2.1 min',
  },
  {
    id: 'RF-005',
    reg: 'CARO 2020 · Cl (xi)',
    authority: 'Statutory Audit Support',
    title: 'Fraud noticed/reported schedule — FY26',
    linked: 'Evidence pack · 38 exhibits',
    due: 'Filed',
    dueColor: remap('#10B981'),
    status: 'FILED ✓',
    statusColor: remap('#10B981'),
    owner: 'Completed 12 Mar',
    drafted: '56 sec',
  },
];

/** original: Fl (line 18361) */
export const FILING_STATS = {
  drafted: 23,
  avgDraft: '47 sec',
  onTime: '100%',
  saved: '₹3.2 Cr',
  manualDays: '6-9 days',
  aiDays: '< 1 min',
};

/** Draft preview text per filing (index-aligned with FILINGS), from dv lines 18884–18894. */
export const DRAFT_TEXT: string[] = [
  'Pursuant to Section 143(12) of the Companies Act, 2013 read with Rule 13 of the Companies (Audit and Auditors) Rules, 2014, we report that in the course of continuous monitoring, an offence of fraud involving an amount of ₹2.80 crore is suspected to have been committed against the company by its vendor M/s Prism Infra Solutions, in apparent collusion with an officer of the company. The modus operandi comprised systematic splitting of invoices below the delegated approval threshold and a fabricated competitive bidding process…',
  "Fraud Monitoring Return (FMR-1) in terms of RBI Master Directions on Fraud Risk Management. Nature of fraud: Loan fraud — fabricated income documentation and synthetic identities routed through Direct Selling Agent 'QuickLend'. Amount involved: ₹14.20 crore across 46 accounts. Modus operandi: DSA-originated applications with forged salary certificates from phantom employers, cross-verified against ITR/26AS mismatches identified by automated document forensics…",
  "Disclosure under IRDAI (Insurance Fraud Monitoring Framework) Guidelines. The insurer's continuous monitoring system identified a cluster of claims processed through TPA 'MedAssure Claims Processors' involving providers with no verifiable physical existence. 14 claims aggregating ₹7.20 crore have been withheld; auto-adjudication for the TPA disabled; provider network re-verification initiated…",
  "Quarterly Integrity Report to the Audit Committee. During Q4 FY26, the continuous monitoring platform processed 12,408 alerts across 10 group entities, auto-disposed 1,247 with 97.2% validated accuracy, and escalated 128 cases for investigation. Aggregate exposure identified: ₹18.4 crore; recovery initiated: ₹5.3 crore. Three matters warrant the Committee's specific attention…",
  'Schedule pursuant to CARO 2020, Clause 3(xi): particulars of fraud noticed or reported during the year, with case references, amounts involved, corrective action taken, and status of reporting under Section 143(12), compiled with complete evidence lineage for statutory audit reliance…',
];
