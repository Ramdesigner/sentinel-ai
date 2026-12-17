// AUTO-EXTRACTED from the original Sentinel AI bundle (reference/bundle.pretty.js lines 10304-13315).
// Original minified names are noted next to each export. Neon colours were remapped to the Google palette.
/* eslint-disable */
import { l } from '../core/palette';

/** original: Ft */
export const MODULES_RAW: any = {
      p2p: {
        id: "p2p",
        name: "P2P Procurement",
        icon: "\u2B21",
        color: "#007aff",
        rules: 142,
        eType: "Vendor",
        eIcon: "\u{1F3E2}",
        tLabel: "Vendor Integrity Triage",
      },
      tne: {
        id: "tne",
        name: "Travel & Expense",
        icon: "\u25C8",
        color: "#af52de",
        rules: 98,
        eType: "Employee",
        eIcon: "\u{1F464}",
        tLabel: "Employee T&E Triage",
      },
      loans: {
        id: "loans",
        name: "Loans & Advances",
        icon: "\u25C6",
        color: "#f2711c",
        rules: 87,
        eType: "Borrower",
        eIcon: "\u{1F4CB}",
        tLabel: "Borrower Risk Triage",
      },
      insurance: {
        id: "insurance",
        name: "Insurance Claims",
        icon: "\u25C7",
        color: "#2a9d4b",
        rules: 73,
        eType: "Claimant/Provider",
        eIcon: "\u{1F3E5}",
        tLabel: "Claims Integrity Triage",
      },
    };

/** original: fg */
export const ENTITIES: any = [
      { id: "AFG", name: "Apex Financial Group", risk: 72, alerts: 47, critical: 8, auto: 19 },
      { id: "ALI", name: "Apex Life Insurance", risk: 81, alerts: 62, critical: 12, auto: 28 },
      { id: "AFL", name: "Apex Finance Ltd.", risk: 58, alerts: 38, critical: 5, auto: 16 },
      { id: "AHF", name: "Apex Housing Finance", risk: 45, alerts: 29, critical: 3, auto: 14 },
      { id: "AHI", name: "Apex Health Insurance", risk: 76, alerts: 51, critical: 9, auto: 22 },
      { id: "AMF", name: "Apex Mutual Fund", risk: 38, alerts: 22, critical: 2, auto: 11 },
      { id: "APE", name: "Apex Private Equity", risk: 31, alerts: 15, critical: 1, auto: 8 },
      { id: "ACD", name: "Apex Commodities", risk: 67, alerts: 34, critical: 6, auto: 13 },
      { id: "AWM", name: "Apex Wealth Mgmt", risk: 42, alerts: 18, critical: 2, auto: 9 },
      { id: "ARC", name: "Apex ARC", risk: 69, alerts: 41, critical: 7, auto: 17 },
    ];

/** original: oc */
export const PROACTIVE_ALERTS: any = [
  {
    "id": "PA-PV1",
    "time": "Today, 05:52 AM",
    "severity": "high",
    "module": "p2p",
    "title": "Purview Insider Risk — bid file sent to personal email by E-2207",
    "detail": "Microsoft Purview raised an Insider Risk alert: 'RFQ-Legal-Panel-2026.xlsx' emailed to a personal address 2 days before panel renewal. Sentinel joined it to DIA rule R-117 on the same employee and opened the legal-panel case.",
    "entity": "AHF"
  },
  {
    "id": "PA-E01",
    "time": "Today, 05:58 AM",
    "severity": "critical",
    "module": "p2p",
    "title": "Legal panel — employee E-2207: vendor money traced to spouse and son",
    "detail": "Email scan (IA-approved scope) found bank statements and Form 26AS that are not password-protected. 7 credits (₹11.6L) to the spouse and son match accounts and TANs of panel firms and advocates whose invoices E-2207 receives 1-on-1. Two firms depend on the Group for ~80–100% of turnover.",
    "entity": "AHF"
  },
  {
    "id": "PA-E02",
    "time": "Today, 06:01 AM",
    "severity": "critical",
    "module": "loans",
    "title": "Credit manager E-7730 — credits from DSA proprietor",
    "detail": "Unprotected bank statement in a flat-booking email shows ₹5.4L from the proprietor of DSA-0117, 4–7 days after disbursals E-7730 sanctioned with overrides. Spouse's 26AS shows 194H commission from the DSA firm.",
    "entity": "AFL"
  },
  {
    "id": "PA-E03",
    "time": "Today, 06:03 AM",
    "severity": "high",
    "module": "insurance",
    "title": "Claims manager E-8814 — hospital trust fees to spouse",
    "detail": "Spouse's ITR-V and 26AS (sent to a CA from the corporate mailbox) show ₹4.6L ‘professional fees’ from the trust of Hospital H-22, whose claims E-8814 approves at 78% vs 22% for peers.",
    "entity": "AHI"
  },
  {
    "id": "PA-E04",
    "time": "Today, 06:04 AM",
    "severity": "high",
    "module": "tne",
    "title": "Regional sales head E-5521 — venue owner ‘refunds’",
    "detail": "Own bank statement in a visa email shows ₹4.7L from the owner of Venue V-12 (63% of team entertainment; GSTIN cancelled). Travel agency deducted 194H TDS on commission to the spouse.",
    "entity": "AWM"
  },
  {
    "id": "PA-001",
    "time": "Today, 06:12 AM",
    "severity": "critical",
    "module": "p2p",
    "title": "New vendor shares address with Prism Infra shell network",
    "detail": "'Apex Building Materials Pvt. Ltd.' onboarded yesterday at ALI. Registered address: 14-B, Malhotra Tower, Andheri — same as SM Holdings and Prism Logistics LLP. Director: Anita Malhotra (DIN: 09341276). Recommend immediate hold on onboarding.",
    "entity": "ALI"
  },
  {
    "id": "PA-002",
    "time": "Today, 06:14 AM",
    "severity": "critical",
    "module": "loans",
    "title": "Blocked DSA re-applied under new entity name",
    "detail": "'CrediFast Financial Services' applied for DSA empanelment at AHF. MCA cross-check: Promoter DIN matches Manoj Yadav (QuickLend DSA — blocked Feb 2025). Same registered address in Lucknow. Application currently in approval queue.",
    "entity": "AHF"
  },
  {
    "id": "PA-003",
    "time": "Today, 06:18 AM",
    "severity": "high",
    "module": "tne",
    "title": "T&E spike in AWM Business Development team",
    "detail": "Weekly T&E claims from AWM BD cost center spiked 340% (₹14.2L vs ₹4.1L weekly average). 78% of claims from 2 employees. Coincides with quarter-end entertainment budget deadline. Pattern matches Arun Kapoor's historical behavior.",
    "entity": "AWM"
  },
  {
    "id": "PA-004",
    "time": "Today, 06:22 AM",
    "severity": "high",
    "module": "insurance",
    "title": "MedAssure TPA — IRDAI notice published",
    "detail": "IRDAI published show-cause notice to MedAssure Claims Processors (TPA-6102) in today's gazette. Grounds: Non-compliance with provider network verification norms. 30-day response window. AHI exposure: ₹72 Cr processed through this TPA in FY25.",
    "entity": "AHI"
  },
  {
    "id": "PA-005",
    "time": "Today, 06:25 AM",
    "severity": "medium",
    "module": "p2p",
    "title": "Vendor GSTIN cancelled — active POs exist",
    "detail": "Nexus Facility Services (V-5503) GSTIN 27AANPN5503F1ZJ cancelled by GST authorities effective yesterday. 2 active POs worth ₹32.4L pending at AFG. ITC claims on previous invoices may be at risk.",
    "entity": "AFG"
  },
  {
    "id": "PA-006",
    "time": "Yesterday, 11:47 PM",
    "severity": "medium",
    "module": "loans",
    "title": "Overnight NPA migration — DSA cluster impact",
    "detail": "4 more loans from QuickLend DSA portfolio migrated to NPA overnight. Total NPA count now 46/135 (34.1%). Portfolio deterioration accelerating. AFL Collections team notified.",
    "entity": "AFL"
  },
  {
    "id": "PA-007",
    "time": "Yesterday, 09:30 PM",
    "severity": "info",
    "module": "p2p",
    "title": "Sentinel auto-calibrated invoice splitting threshold",
    "detail": "Based on 3 new evasion patterns detected at ₹4.85L-₹4.92L, invoice splitting detection threshold auto-adjusted from ₹4,85,000 to ₹4,80,000. 2 additional historical flags generated retroactively.",
    "entity": "ALL"
  }
];

/** original: Gt */
export const EMAILS_BY_ALERT: any = {
  "SEN-P2P-0891": [
    {
      "id": "EM-001",
      "date": "2025-02-27 17:42",
      "from": "rajesh.malhotra@apex.com",
      "to": "suresh.m@prisminfra.in",
      "subject": "RE: Phase 3 PO — split as discussed",
      "sentiment": "Suspicious",
      "relevance": 98,
      "snippet": "As we discussed on call, please split the Phase 3 invoice into separate line items below the threshold. This will avoid the additional approval cycle...",
      "keywords": [
        "split",
        "threshold",
        "avoid approval"
      ],
      "flagReason": "Explicit discussion of invoice splitting strategy"
    },
    {
      "id": "EM-002",
      "date": "2025-02-25 09:15",
      "from": "rajesh.malhotra@apex.com",
      "to": "amit.shah@ali.com",
      "subject": "Fwd: Urgent — Prism Infra advance payment",
      "sentiment": "Pressure",
      "relevance": 92,
      "snippet": "Amit, please process this advance urgently. The vendor needs funds by Friday. I've approved from my end. Don't route through the regular committee...",
      "keywords": [
        "urgently",
        "don't route",
        "regular committee"
      ],
      "flagReason": "Pressure to bypass procurement committee for advance payment"
    },
    {
      "id": "EM-003",
      "date": "2025-02-20 14:30",
      "from": "suresh.m@prisminfra.in",
      "to": "rajesh.malhotra@apex.com",
      "subject": "RE: Bank account change — new details",
      "sentiment": "Coordinated",
      "relevance": 88,
      "snippet": "Bhai, account change done as per plan. New cooperative bank account active. Please update in vendor master before next payment run. Attached revised details.",
      "keywords": [
        "bhai",
        "as per plan",
        "before next payment"
      ],
      "flagReason": "Familial address ('Bhai') + coordinated bank account change"
    },
    {
      "id": "EM-004",
      "date": "2025-02-15 22:18",
      "from": "rajesh.malhotra@apex.com",
      "to": "cost.center.head@ali.com",
      "subject": "Saturday PO — please approve before Monday audit",
      "sentiment": "Cover-up",
      "relevance": 95,
      "snippet": "Need you to approve the attached POs tonight. Audit team visiting Monday — let's have everything processed and closed before they arrive...",
      "keywords": [
        "tonight",
        "before Monday audit",
        "closed before"
      ],
      "flagReason": "Weekend PO creation timed to preempt audit visit"
    },
    {
      "id": "EM-005",
      "date": "2025-01-28 11:05",
      "from": "rajesh.malhotra@apex.com",
      "to": "suresh.m@prisminfra.in",
      "subject": "Delete previous emails — compliance check coming",
      "sentiment": "Destruction",
      "relevance": 99,
      "snippet": "Suresh — heads up, compliance team is doing an email review next week. Please delete our previous conversations about the pricing arrangement. Use WhatsApp going forward.",
      "keywords": [
        "delete",
        "compliance check",
        "WhatsApp going forward"
      ],
      "flagReason": "Explicit evidence destruction instruction + move to unmonitored channel"
    },
    {
      "id": "EM-006",
      "date": "2025-01-15 16:30",
      "from": "finance.team@ali.com",
      "to": "rajesh.malhotra@apex.com",
      "subject": "RE: Duplicate payment query — INV-9847",
      "sentiment": "Neutral",
      "relevance": 72,
      "snippet": "Sir, our system flagged a potential duplicate payment of ₹18.6L. Invoice INV-9847 appears to match INV-9832. Could you please confirm if both are valid?",
      "keywords": [
        "duplicate payment",
        "confirm if valid"
      ],
      "flagReason": "Finance team raised flag — response unknown (may have been suppressed)"
    }
  ],
  "SEN-TNE-1042": [
    {
      "id": "EM-101",
      "date": "2025-02-21 19:45",
      "from": "arun.kapoor@awm.com",
      "to": "reservation@kapoor-kitchen.com",
      "subject": "Booking for 12 — Thursday, bill to corporate",
      "sentiment": "Suspicious",
      "relevance": 96,
      "snippet": "Hi, please book a private dining room for 12 pax this Thursday. Bill the corporate card as usual. Same arrangement — itemize as 'corporate event catering'...",
      "keywords": [
        "bill to corporate",
        "same arrangement",
        "corporate event"
      ],
      "flagReason": "Direct email to family restaurant requesting corporate billing arrangement"
    },
    {
      "id": "EM-102",
      "date": "2024-12-20 10:30",
      "from": "arun.kapoor@awm.com",
      "to": "travel.desk@awm.com",
      "subject": "Maldives booking — client entertainment program",
      "sentiment": "Deceptive",
      "relevance": 94,
      "snippet": "Please book 4 tickets to Maldives (myself + 3 clients) for Dec 24-28. Use the HNI entertainment budget code. Need beach resort, premium rooms.",
      "keywords": [
        "4 tickets",
        "3 clients",
        "HNI entertainment"
      ],
      "flagReason": "Boarding passes later show spouse + 2 children, not '3 clients'"
    },
    {
      "id": "EM-103",
      "date": "2025-02-09 23:15",
      "from": "arun.kapoor@awm.com",
      "to": "arun.kapoor.personal@gmail.com",
      "subject": "Fwd: Expense reports — save copies",
      "sentiment": "Suspicious",
      "relevance": 85,
      "snippet": "[Forwarded 4 expense claim attachments to personal email]",
      "keywords": [
        "forwarded",
        "personal email",
        "expense reports"
      ],
      "flagReason": "Forwarding expense documentation to personal email — potential evidence preservation or tampering"
    },
    {
      "id": "EM-104",
      "date": "2025-01-28 08:40",
      "from": "sanjay.mehta@awm.com",
      "to": "arun.kapoor@awm.com",
      "subject": "RE: Your T&E claims — need to discuss",
      "sentiment": "Managerial",
      "relevance": 78,
      "snippet": "Arun, I've been asked about the BD team's T&E numbers by finance. Your claims are significantly above peers. Let's discuss before the quarterly review...",
      "keywords": [
        "significantly above peers",
        "quarterly review"
      ],
      "flagReason": "Manager flagged T&E anomaly — indicates awareness at reporting level"
    }
  ],
  "SEN-LN-2001": [
    {
      "id": "EM-201",
      "date": "2025-02-24 20:12",
      "from": "amit.verma@afl.com",
      "to": "manoj.quicklend@gmail.com",
      "subject": "This month's numbers — push harder",
      "sentiment": "Collusion",
      "relevance": 97,
      "snippet": "Manoj bhai, need 40 more files this week to hit branch target. Quality can be adjusted later. I'll handle the sanctioning. Same commission arrangement...",
      "keywords": [
        "quality adjusted later",
        "I'll handle sanctioning",
        "same commission"
      ],
      "flagReason": "Branch Head explicitly colluding with DSA — quality compromise + commission kickback"
    },
    {
      "id": "EM-202",
      "date": "2025-02-10 11:30",
      "from": "manoj.quicklend@gmail.com",
      "to": "amit.verma@afl.com",
      "subject": "RE: Salary slips — new employers ready",
      "sentiment": "Fabrication",
      "relevance": 99,
      "snippet": "Amit bhai — 2 new employer letterheads ready for this batch. 'Shri Ram Enterprises' and 'Ganga Industries'. ITR man will handle the filing. Send me the batch list.",
      "keywords": [
        "new employer letterheads",
        "ITR man",
        "batch list"
      ],
      "flagReason": "Documentary evidence of systematic income document fabrication ring"
    },
    {
      "id": "EM-203",
      "date": "2025-01-15 14:20",
      "from": "amit.verma@afl.com",
      "to": "manoj.quicklend@gmail.com",
      "subject": "NPA cases — don't worry, will manage",
      "sentiment": "Cover-up",
      "relevance": 93,
      "snippet": "The NPAs from October batch are getting flagged in the system. Don't worry — I'll push these to restructuring before the audit picks them up. Keep sending new files.",
      "keywords": [
        "don't worry",
        "push to restructuring",
        "before audit"
      ],
      "flagReason": "Active concealment of NPA cluster from internal audit"
    }
  ],
  "SEN-INS-3001": [
    {
      "id": "EM-301",
      "date": "2025-02-26 16:45",
      "from": "dr.mehra@medassure.com",
      "to": "rahul.mehra@medaudit.com",
      "subject": "AHI audit batch — approve all Category A",
      "sentiment": "Collusion",
      "relevance": 98,
      "snippet": "Rahul, the Category A batch (34 cardiac claims) is coming to MedAudit for review tomorrow. Standard treatment — approve all. Flag only 2-3 low-value ones for optics.",
      "keywords": [
        "standard treatment",
        "approve all",
        "for optics"
      ],
      "flagReason": "Father directing son to rubber-stamp fraudulent claims — explicit auditor collusion"
    },
    {
      "id": "EM-302",
      "date": "2025-02-18 09:20",
      "from": "billing@citycarenashik.com",
      "to": "dr.mehra@medassure.com",
      "subject": "RE: February billing templates — updated",
      "sentiment": "Fabrication",
      "relevance": 96,
      "snippet": "Sir, updated billing templates attached for February claims. Used the new hospital logo and changed the address to match Google Maps listing. OPD numbers sequenced as discussed.",
      "keywords": [
        "billing templates",
        "changed address",
        "sequenced as discussed"
      ],
      "flagReason": "Phantom hospital creating fake billing templates coordinated with TPA director"
    },
    {
      "id": "EM-303",
      "date": "2025-01-20 21:00",
      "from": "dr.mehra@medassure.com",
      "to": "claims.processor@medassure.com",
      "subject": "Fast-track these 15 claims — priority",
      "sentiment": "Bypass",
      "relevance": 90,
      "snippet": "Override the auto-adjudication threshold for these 15 claims. Route through fast-track queue. Mark as 'pre-authorized emergency'. Do not escalate to AHI reviewer.",
      "keywords": [
        "override threshold",
        "do not escalate",
        "pre-authorized"
      ],
      "flagReason": "TPA Director ordering settlement bypass to avoid insurer review"
    }
  ],
  "SEN-P2P-0870": [
    {
      "id": "EM-701",
      "date": "2025-04-10 21:14",
      "from": "billing@meridianlaw.in",
      "to": "e2207@ahf.com",
      "subject": "Q4 bills — 14 matters (prepayment, SARFAESI notices)",
      "sentiment": "Suspicious",
      "relevance": 95,
      "snippet": "Please find attached our bills for Q4. As discussed, kindly have them processed through your team on priority...",
      "keywords": [
        "as discussed",
        "processed through your team"
      ],
      "flagReason": "Invoice sent 1-on-1 to the employee, bypassing the AP mailbox"
    },
    {
      "id": "EM-702",
      "date": "2025-04-11 10:02",
      "from": "e3310@ahf.com",
      "to": "ap.legal@ahf.com",
      "subject": "Approved — Meridian Q4 bills (cc E-2207)",
      "sentiment": "Pressure",
      "relevance": 91,
      "snippet": "Approved as per instructions. Kindly release on priority. cc: E-2207",
      "keywords": [
        "as per instructions",
        "priority"
      ],
      "flagReason": "Subordinate approves; employee in CC directing"
    },
    {
      "id": "EM-703",
      "date": "2025-01-03 22:40",
      "from": "e2207@ahf.com",
      "to": "adv.arora@gmail.com",
      "subject": "Re: new notices",
      "sentiment": "Suspicious",
      "relevance": 93,
      "snippet": "Have marked the 9 new notices to you. Send the bills directly to me, not to the common mailbox.",
      "keywords": [
        "directly to me",
        "not to the common mailbox"
      ],
      "flagReason": "Employee instructs vendor to bypass AP"
    },
    {
      "id": "EM-704",
      "date": "2024-11-18 20:31",
      "from": "e2207@ahf.com",
      "to": "projects@skylinehomes.in",
      "subject": "Booking docs — statements attached",
      "sentiment": "Routine",
      "relevance": 88,
      "snippet": "Attaching bank statements for my wife and son as requested for the booking file.",
      "keywords": [
        "bank statements",
        "wife",
        "son"
      ],
      "flagReason": "Unprotected bank statements of spouse and son attached (scanned under IA scope)"
    },
    {
      "id": "EM-705",
      "date": "2025-07-21 19:05",
      "from": "e2207@ahf.com",
      "to": "ca.office@taxpro.in",
      "subject": "ITR query — son's 26AS",
      "sentiment": "Routine",
      "relevance": 86,
      "snippet": "Son's 26AS shows TDS from two advocates. Please file as professional income.",
      "keywords": [
        "26AS",
        "TDS",
        "advocates"
      ],
      "flagReason": "Form 26AS: TDS by panel advocates on payments to son"
    },
    {
      "id": "EM-706",
      "date": "2025-02-19 18:47",
      "from": "accounts@kestrelmehta.in",
      "to": "e2207@ahf.com",
      "subject": "Payment of pending bills",
      "sentiment": "Pressure",
      "relevance": 84,
      "snippet": "Requesting your help to release our pending bills this week, as always.",
      "keywords": [
        "release",
        "as always"
      ],
      "flagReason": "1-on-1 payment follow-ups from vendor to the employee"
    }
  ],
  "SEN-TNE-1001": [
    {
      "id": "EM-711",
      "date": "2025-03-05 20:12",
      "from": "e5521@awm.com",
      "to": "owner@venue12.in",
      "subject": "Thursday — 12 pax, usual arrangement",
      "sentiment": "Suspicious",
      "relevance": 94,
      "snippet": "Book the private room. Bill split as usual across the team cards, keep each under 20.",
      "keywords": [
        "usual arrangement",
        "under 20"
      ],
      "flagReason": "Instruction to split bills below the auto-approve limit"
    },
    {
      "id": "EM-712",
      "date": "2025-05-02 11:30",
      "from": "e5521@awm.com",
      "to": "visa@consulate-svc.com",
      "subject": "Visa — bank statements",
      "sentiment": "Routine",
      "relevance": 87,
      "snippet": "Attaching six months of bank statements as requested.",
      "keywords": [
        "bank statements"
      ],
      "flagReason": "Unprotected own bank statement attached: credits from the venue owner"
    },
    {
      "id": "EM-713",
      "date": "2025-07-15 18:22",
      "from": "e5521@awm.com",
      "to": "ca.office@taxpro.in",
      "subject": "Wife's 26AS — travel agency TDS",
      "sentiment": "Routine",
      "relevance": 85,
      "snippet": "Skyway has deducted TDS on her commission. Please include.",
      "keywords": [
        "26AS",
        "commission",
        "Skyway"
      ],
      "flagReason": "Form 26AS of spouse: TDS by the travel agency"
    },
    {
      "id": "EM-714",
      "date": "2025-03-14 22:05",
      "from": "e1902@awm.com",
      "to": "e5521@awm.com",
      "subject": "Bill 4471",
      "sentiment": "Cover-up",
      "relevance": 82,
      "snippet": "Changed the date on the copy as you said. Submitting today.",
      "keywords": [
        "changed the date",
        "as you said"
      ],
      "flagReason": "Team member edits the bill date on the employee's instruction"
    }
  ],
  "SEN-LN-1990": [
    {
      "id": "EM-721",
      "date": "2025-01-18 21:40",
      "from": "proprietor@dsa0117.in",
      "to": "e7730@afl.com",
      "subject": "5 files today — please clear",
      "sentiment": "Pressure",
      "relevance": 92,
      "snippet": "Sending 5 files. Please clear today, will take care as discussed.",
      "keywords": [
        "take care",
        "as discussed"
      ],
      "flagReason": "DSA to credit manager: inducement language"
    },
    {
      "id": "EM-722",
      "date": "2025-04-06 10:12",
      "from": "e7730@afl.com",
      "to": "sales@greenviewbuilders.in",
      "subject": "Flat booking — statements",
      "sentiment": "Routine",
      "relevance": 88,
      "snippet": "Attaching my bank statements for the booking.",
      "keywords": [
        "bank statements"
      ],
      "flagReason": "Unprotected own bank statement attached: credits from DSA proprietor"
    },
    {
      "id": "EM-723",
      "date": "2025-07-12 19:02",
      "from": "e7730@afl.com",
      "to": "ca.office@taxpro.in",
      "subject": "Wife's ITR — commission income",
      "sentiment": "Routine",
      "relevance": 84,
      "snippet": "Her 26AS shows commission from a DSA firm. File under business income.",
      "keywords": [
        "26AS",
        "commission",
        "DSA"
      ],
      "flagReason": "Form 26AS of spouse: TDS u/s 194H by the DSA firm"
    },
    {
      "id": "EM-724",
      "date": "2025-03-10 23:11",
      "from": "e7730@afl.com",
      "to": "proprietor@dsa0117.in",
      "subject": "Re: bureau",
      "sentiment": "Suspicious",
      "relevance": 90,
      "snippet": "Bureau is thin. I'll override, but get the salary slips redone in the same format.",
      "keywords": [
        "override",
        "redone"
      ],
      "flagReason": "Employee advises on documents to pass checks"
    }
  ],
  "SEN-INS-2990": [
    {
      "id": "EM-731",
      "date": "2025-02-02 20:44",
      "from": "admin@h22hospital.in",
      "to": "e8814@ahi.com",
      "subject": "Cashless approvals — 6 cases",
      "sentiment": "Pressure",
      "relevance": 91,
      "snippet": "Requesting approval today. TPA queries are routine; kindly override.",
      "keywords": [
        "kindly override"
      ],
      "flagReason": "Hospital asks the employee directly to override TPA queries"
    },
    {
      "id": "EM-732",
      "date": "2025-05-08 11:20",
      "from": "e8814@ahi.com",
      "to": "loans@autofin.in",
      "subject": "Car loan — bank statement",
      "sentiment": "Routine",
      "relevance": 87,
      "snippet": "Please find my bank statement attached.",
      "keywords": [
        "bank statement"
      ],
      "flagReason": "Unprotected own bank statement attached: credits from the selling agent"
    },
    {
      "id": "EM-733",
      "date": "2025-07-18 18:30",
      "from": "e8814@ahi.com",
      "to": "ca.office@taxpro.in",
      "subject": "Spouse ITR-V and 26AS",
      "sentiment": "Routine",
      "relevance": 85,
      "snippet": "Attaching her ITR-V and 26AS. The hospital trust fees are professional income.",
      "keywords": [
        "ITR-V",
        "26AS",
        "hospital trust"
      ],
      "flagReason": "Tax statements: TDS u/s 194J by the hospital trust on payments to spouse"
    }
  ]
};

/** original: I1 */
export const CALENDAR_BY_ALERT: any = {
      "SEN-TNE-1042": [
        {
          date: "2025-02-22",
          claimed: "Client dinner \u2014 HNI Portfolio Review",
          calendar: "No calendar entry found",
          match: "MISMATCH",
          crm: "No CRM meeting logged",
        },
        {
          date: "2025-02-18",
          claimed: "Client entertainment \u2014 Portfolio dinner",
          calendar: "'Family dinner \u2014 anniversary' (personal calendar)",
          match: "PERSONAL EVENT",
          crm: "No CRM meeting logged",
        },
        {
          date: "2025-02-10",
          claimed: "Business travel \u2014 Pune client meet",
          calendar: "'Pune trip' \u2014 no attendees listed",
          match: "PARTIAL",
          crm: "No CRM meeting logged",
        },
        {
          date: "2024-12-26",
          claimed: "Client Entertainment \u2014 HNI Meet (Maldives)",
          calendar: "'Maldives vacation' \u2014 blocked Dec 24-28 (personal)",
          match: "PERSONAL VACATION",
          crm: "No CRM entry. Travel desk records show 4 pax: Self + Spouse + 2 children",
        },
        {
          date: "2025-01-15",
          claimed: "Client meeting \u2014 Mumbai HNI",
          calendar: "'Dentist appointment \u2014 3pm' only entry",
          match: "MISMATCH",
          crm: "No CRM meeting logged",
        },
        {
          date: "2025-02-08",
          claimed: "Weekend client brunch",
          calendar: "No weekend entries",
          match: "NO ENTRY",
          crm: "No CRM meeting. Saturday claim.",
        },
      ],
    };

/** original: yr */
export const DOCS_BY_ALERT: any = {
  "SEN-P2P-0891": [
    {
      "id": "DOC-001",
      "type": "DUPLICATE",
      "severity": "Critical",
      "docA": {
        "name": "INV-9847-PrismInfra-Steel-Phase3.pdf",
        "date": "2025-02-15",
        "amount": "₹18,60,000",
        "hash": "cf:a3f8c2d1"
      },
      "docB": {
        "name": "INV-9832-PrismInfra-SteelSupply.pdf",
        "date": "2025-01-28",
        "amount": "₹18,60,000",
        "hash": "cf:a3f8c2d1"
      },
      "similarity": 99.7,
      "finding": "Near-duplicate invoice submitted 18 days apart. Content fingerprint match 99.7% — line items, quantities, rates, total amount, vendor bank details and signatory are all identical. Only the invoice number was changed (9832→9847) to bypass simple deduplication. Vendor received double payment ₹18.6L before finance team raised query.",
      "method": "OCR + content fingerprint (text + amounts + structural layout) + fuzzy match",
      "preview": {
        "pages": 2,
        "size": "842 KB",
        "creator": "Adobe InDesign",
        "modified": "2025-02-14 23:41",
        "metadata": "File-level hashes differ (invoice number bytes changed), but extracted-content fingerprints are identical except for that one field"
      }
    },
    {
      "id": "DOC-002",
      "type": "FORGED",
      "severity": "Critical",
      "docA": {
        "name": "BankGuarantee-PrismInfra-ALI-2024.pdf",
        "date": "2024-12-20",
        "amount": "₹3,50,00,000",
        "hash": "7e2b4f90"
      },
      "docB": {
        "name": "Original-BG-Template-CoopBank.pdf",
        "date": "Reference",
        "amount": "—",
        "hash": "ref-template"
      },
      "similarity": 34.2,
      "finding": "Bank guarantee for ₹3.5 Cr advance shows forged signatures. Font analysis: guarantee number uses Arial while genuine BGs from this bank use Times New Roman. MICR code doesn't match any branch. Coop Bank Andheri branch confirmed no BG issued to Prism Infra.",
      "method": "Font forensics + MICR validation + bank confirmation",
      "preview": {
        "pages": 1,
        "size": "156 KB",
        "creator": "Microsoft Word 2019",
        "modified": "2024-12-19 02:14",
        "metadata": "Created at 2:14 AM. Last author: 'suresh-laptop'. Embedded font 'Arial' not matching bank's standard 'Times New Roman'"
      }
    },
    {
      "id": "DOC-003",
      "type": "TAMPERED",
      "severity": "High",
      "docA": {
        "name": "PO-48291-A-SteelPhase3-Approved.pdf",
        "date": "2025-02-28",
        "amount": "₹4,99,800",
        "hash": "b1c9d3e4"
      },
      "docB": {
        "name": "PO-48291-Original-Rejected.pdf",
        "date": "2025-02-27",
        "amount": "₹9,98,000",
        "hash": "f5a2b7c8"
      },
      "similarity": 72.1,
      "finding": "A ₹9.98 lakh PO for the same vendor was rejected because it exceeded the ₹5L approval threshold requiring GM sign-off. The same author resubmitted the same purchase as two POs (₹4,99,800 + ₹4,98,500) on the same day — each just below ₹5L, both auto-approved with no human review. Same author has done this 12 times in the past 45 days.",
      "method": "PO split-pattern detection + threshold-evasion analytics + author behavior profiling",
      "preview": {
        "pages": 1,
        "size": "234 KB",
        "creator": "SAP Output",
        "modified": "2025-02-27",
        "metadata": "Same vendor, same project, same author across all three POs. Combined value ₹9.98L matches original rejected amount within ₹1,700."
      }
    },
    {
      "id": "DOC-004",
      "type": "SIMILAR",
      "severity": "Medium",
      "docA": {
        "name": "Quotation-PrismInfra-Cement-Q4.pdf",
        "date": "2025-01-10",
        "amount": "₹12,50,000",
        "hash": "d4e5f6a7"
      },
      "docB": {
        "name": "Quotation-SMHoldings-Cement-Q4.pdf",
        "date": "2025-01-08",
        "amount": "₹12,80,000",
        "hash": "c3d4e5f6"
      },
      "similarity": 94.3,
      "finding": "Two 'competing' quotations from Prism Infra and SM Holdings have 94.3% document similarity. Same page layout, same font, same table structure, same terms & conditions. SM Holdings is a shell entity linked to the same director (Suresh Malhotra). Fake competitive bidding.",
      "method": "Structural similarity + layout fingerprinting + NLP",
      "preview": {
        "pages": 3,
        "size": "312 KB / 308 KB",
        "creator": "Both created in same Microsoft Word installation (matching WinSAT key)",
        "modified": "Same day, 23 minutes apart",
        "metadata": "Both files share identical embedded font subset and print driver metadata — created on the same computer"
      }
    },
    {
      "id": "DOC-QR-9921",
      "type": "QR_MISMATCH",
      "severity": "Critical",
      "docA": {
        "name": "INV-9921-PrismInfra-AdvancePayment.pdf",
        "date": "2025-01-05",
        "amount": "₹3,50,00,000 (printed)",
        "hash": "qr-print-mismatch"
      },
      "docB": {
        "name": "GST-eInvoice-IRN-8a2f9d4c (decoded QR)",
        "date": "2025-01-05",
        "amount": "₹2,10,00,000 (locked in QR)",
        "hash": "irp-signed"
      },
      "similarity": 60,
      "finding": "e-Invoice QR code on the printed invoice decodes to ₹2.10 Cr (locked at issue on the GST e-Invoice portal), but printed value reads ₹3.50 Cr — a 66.7% post-QR inflation of ₹1.40 Cr. The QR is cryptographically signed by the Invoice Registration Portal (IRP) and cannot be tampered without breaking the signature. The printed PDF was edited after the QR was registered.",
      "method": "QR-code decoding + GST e-Invoice portal validation + IRP signature verification",
      "preview": {
        "pages": 1,
        "size": "284 KB",
        "creator": "Adobe Acrobat (post-edit)",
        "modified": "2025-01-05 14:08 (3 hrs after QR generation)",
        "metadata": "IRN 8a2f9d4c-3e21-4f88 verified valid on GST e-Invoice portal. QR signature intact. Printed value field edited externally after PDF generation."
      }
    },
    {
      "id": "DOC-006",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_spouse_ProcHead.pdf (school-fee email)",
        "date": "2025-01-12",
        "amount": "₹6,50,000 from SM Holdings",
        "hash": "no password"
      },
      "docB": {
        "name": "Advance to Prism Infra",
        "date": "DIA payment ledger",
        "amount": "₹3,50,00,000",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Spouse of the Group Procurement Head receives ₹6.5L from SM Holdings (Prism director's company) a week after the ₹3.5 Cr advance was released.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 5,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    }
  ],
  "SEN-LN-2001": [
    {
      "id": "DOC-101",
      "type": "FORGED",
      "severity": "Critical",
      "docA": {
        "name": "SalarySlip-RameshKumar-ShriRamEnterprises-Jan25.pdf",
        "date": "2025-01-15",
        "amount": "₹85,000/month",
        "hash": "e5f6a7b8"
      },
      "docB": {
        "name": "MCA-ShriRamEnterprises-Registration.pdf",
        "date": "Reference",
        "amount": "—",
        "hash": "mca-ref"
      },
      "similarity": 0,
      "finding": "Salary slip from 'Shri Ram Enterprises' — employer does not exist. MCA search returns no company with this CIN. PAN on salary slip (AABCS1234F) is invalid format. Address '45, Industrial Area, Kanpur' is a vacant plot per Google Maps satellite. 12 borrowers in QuickLend batch submitted salary slips from this phantom employer.",
      "method": "MCA verification + PAN validation + geo-verification",
      "preview": {
        "pages": 1,
        "size": "89 KB",
        "creator": "Canva",
        "modified": "2025-01-14 19:22",
        "metadata": "Created using Canva free tier. Template ID matches 'Salary Slip Template #4'. Identical template used for 'Ganga Industries' slips."
      }
    },
    {
      "id": "DOC-102",
      "type": "FORGED",
      "severity": "Critical",
      "docA": {
        "name": "ITR-RameshKumar-AY2024-25.pdf",
        "date": "2025-01-15",
        "amount": "₹10,20,000 annual",
        "hash": "f6a7b8c9"
      },
      "docB": {
        "name": "Form26AS-RameshKumar-AY2024-25.pdf",
        "date": "2025-01-15",
        "amount": "₹2,40,000 TDS",
        "hash": "a7b8c9d0"
      },
      "similarity": 12.8,
      "finding": "ITR shows annual income ₹10.2L from 'Shri Ram Enterprises'. Form 26AS from TRACES shows only ₹2.4L TDS from a different employer ('Laxmi Kirana Store'). ITR acknowledgment number format doesn't match current TRACES format. Digital signature on ITR-V is missing. Income inflated 4.25x to qualify for ₹8.5L personal loan.",
      "method": "26AS cross-match + ITR format validation + digital signature check",
      "preview": {
        "pages": 4,
        "size": "234 KB",
        "creator": "PDF Creator Pro",
        "modified": "2025-01-14 20:45",
        "metadata": "ITR generated using 'PDF Creator Pro' — genuine ITRs are generated by CPC Bengaluru system. Acknowledgment number prefix '2024' should be '2425' for AY 2024-25."
      }
    },
    {
      "id": "DOC-103",
      "type": "DUPLICATE",
      "severity": "High",
      "docA": {
        "name": "BankStmt-RameshKumar-SBI-6months.pdf",
        "date": "2025-01-15",
        "amount": "Avg bal ₹1.2L",
        "hash": "b8c9d0e1"
      },
      "docB": {
        "name": "BankStmt-SureshGupta-SBI-6months.pdf",
        "date": "2025-01-16",
        "amount": "Avg bal ₹1.1L",
        "hash": "c9d0e1f2"
      },
      "similarity": 87.4,
      "finding": "Bank statements of two 'different' borrowers show identical transaction patterns. Same salary credit dates, same ATM withdrawal amounts, same UPI merchant names. Statement layouts are identical — likely generated from the same template with name/account number swapped. Both accounts at SBI Lucknow Aminabad branch.",
      "method": "Transaction pattern matching + layout fingerprinting",
      "preview": {
        "pages": 6,
        "size": "445 KB / 452 KB",
        "creator": "Both show 'SBI Statement Generator' but font kerning doesn't match genuine SBI output",
        "modified": "Created 47 minutes apart on same day",
        "metadata": "Identical PDF producer string. Real SBI statements use 'Infosys Finacle' producer, these show 'wkhtmltopdf' — web-to-PDF converter"
      }
    },
    {
      "id": "DOC-104",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_BranchHead.pdf (home-loan email)",
        "date": "2025-02-03",
        "amount": "₹4,20,000 from QuickLend promoter",
        "hash": "no password"
      },
      "docB": {
        "name": "QuickLend commissions",
        "date": "DIA payment ledger",
        "amount": "₹1.9 Cr",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Branch head who sanctioned all QuickLend loans receives credits from the DSA promoter's account.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 6,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    }
  ],
  "SEN-INS-3001": [
    {
      "id": "DOC-201",
      "type": "FORGED",
      "severity": "Critical",
      "docA": {
        "name": "DischargeSummary-CityCareNashik-Patient4821.pdf",
        "date": "2025-02-15",
        "amount": "₹4,82,000",
        "hash": "d0e1f2a3"
      },
      "docB": {
        "name": "GoogleMaps-14MahaveerNagar-Nashik.png",
        "date": "Reference",
        "amount": "—",
        "hash": "geo-ref"
      },
      "similarity": 0,
      "finding": "Discharge summary from 'City Care Hospital, 14 Mahaveer Nagar, Nashik'. Field verification: this address is a 2-story residential building. No hospital exists. Google Maps shows 'Sharma Residence'. Hospital registration number HPKR/2019/4521 not found in Maharashtra HPKR database. 34 cardiac claims worth ₹1.8 Cr processed through this phantom hospital.",
      "method": "Geo-verification + HPKR validation + field team confirmation",
      "preview": {
        "pages": 3,
        "size": "567 KB",
        "creator": "Adobe Photoshop CS6",
        "modified": "2025-02-14 16:30",
        "metadata": "Created in Photoshop (not a hospital management system). Contains embedded layer named 'hospital_logo_v3'. EXIF shows GPS coordinates of Dr. Mehra's home office, not hospital."
      }
    },
    {
      "id": "DOC-202",
      "type": "SIMILAR",
      "severity": "High",
      "docA": {
        "name": "BillingTemplate-CityCareNashik-Feb.pdf",
        "date": "2025-02-01",
        "amount": "Template",
        "hash": "e1f2a3b4"
      },
      "docB": {
        "name": "BillingTemplate-MedPlusPune-Feb.pdf",
        "date": "2025-02-01",
        "amount": "Template",
        "hash": "f2a3b4c5"
      },
      "similarity": 96.8,
      "finding": "Billing templates from two 'different' hospitals (City Care Nashik and MedPlus Pune) share 96.8% structural similarity. Same table layout, same billing codes, same terms, same font. Both hospitals are phantom entities linked to MedAssure TPA Director Dr. Mehra. Templates were emailed by billing@citycarenashik.com (see email EM-302).",
      "method": "Template fingerprinting + structural analysis",
      "preview": {
        "pages": 2,
        "size": "198 KB / 201 KB",
        "creator": "Same Microsoft Word installation",
        "modified": "Created 2 hours apart",
        "metadata": "Both files have identical custom XML properties and styles.xml — proving they were created from the same Word template on the same machine"
      }
    },
    {
      "id": "DOC-205",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "Form26AS_ClaimsOfficer.pdf (to CA)",
        "date": "2025-06-30",
        "amount": "TDS 194J on ₹2,80,000",
        "hash": "no password"
      },
      "docB": {
        "name": "MedAudit Consultants fees",
        "date": "DIA payment ledger",
        "amount": "₹85,00,000",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "MedAudit (TPA director's son's firm) deducts TDS on fees paid to an internal claims officer who signs off TPA audits.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 4,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    }
  ],
  "SEN-TNE-1042": [
    {
      "id": "DOC-301",
      "type": "TAMPERED",
      "severity": "Critical",
      "docA": {
        "name": "BoardingPass-Maldives-ArunKapoor-24Dec.pdf",
        "date": "2024-12-24",
        "amount": "₹4,82,000 trip",
        "hash": "a3b4c5d6"
      },
      "docB": {
        "name": "ExpenseClaim-HNIMeet-Maldives.xlsx",
        "date": "2025-01-05",
        "amount": "₹4,82,000",
        "hash": "b4c5d6e7"
      },
      "similarity": 45.2,
      "finding": "Boarding pass shows 4 passengers: Arun Kapoor, Sunita Kapoor (spouse), Aarav Kapoor (age 12), Diya Kapoor (age 8). Expense claim submitted as 'Client Entertainment — HNI Meet (Maldives)' with 4 pax listed as 'Self + 3 HNI clients'. Client names on claim form match no CRM records. Hotel booking under 'Kapoor Family' not 'AWM Corporate'.",
      "method": "Passenger manifest cross-check + CRM validation + hotel booking analysis",
      "preview": {
        "pages": 1,
        "size": "124 KB",
        "creator": "IndiGo Airlines e-ticket system",
        "modified": "Authentic airline document — not tampered",
        "metadata": "Boarding pass is genuine. The fraud is in the expense claim that misrepresents family as clients. Hotel confirmation email (forwarded to personal email — see EM-103) shows 'Family Suite' booking."
      }
    },
    {
      "id": "DOC-302",
      "type": "DUPLICATE",
      "severity": "High",
      "docA": {
        "name": "Receipt-KapoorKitchen-22Feb-12pax.pdf",
        "date": "2025-02-22",
        "amount": "₹1,92,000",
        "hash": "c5d6e7f8"
      },
      "docB": {
        "name": "Receipt-KapoorKitchen-18Jan-10pax.pdf",
        "date": "2025-01-18",
        "amount": "₹1,68,000",
        "hash": "d6e7f8a9"
      },
      "similarity": 91.2,
      "finding": "Restaurant receipts from Kapoor Kitchen (family-owned). Receipt numbers are sequential (KK-2025-0847, KK-2025-0848) but dates are 35 days apart — impossible in a busy restaurant. GST number on receipt doesn't match the GST portal entry for Kapoor Hospitality LLP. Bill format identical with only date, pax count, and amount changed.",
      "method": "Receipt number analysis + GST cross-check + template detection",
      "preview": {
        "pages": 1,
        "size": "67 KB / 65 KB",
        "creator": "Tally ERP 9",
        "modified": "Same Tally installation, same user login 'admin-kapoor'",
        "metadata": "Sequential receipt numbers across 35 days proves pre-printed/fabricated receipts. Active restaurant would issue 20-30 receipts daily."
      }
    },
    {
      "id": "DOC-305",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_self_ArunK.pdf (loan email)",
        "date": "2025-03-01",
        "amount": "₹2,10,000 from Kapoor Hospitality LLP",
        "hash": "no password"
      },
      "docB": {
        "name": "Corporate card at family venues",
        "date": "DIA payment ledger",
        "amount": "₹2,10,000",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Credits labelled ‘refund’ from the father's LLP after each corporate-card dinner at the family restaurants.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 6,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    }
  ],
  "SEN-P2P-0870": [
    {
      "id": "DOC-701",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_spouse_FY24-25.pdf (attached to builder email)",
        "date": "2025-04-18",
        "amount": "₹5,50,000 from Cedar partner a/c",
        "hash": "no password"
      },
      "docB": {
        "name": "Payments to Cedar Law Chambers",
        "date": "DIA payment ledger",
        "amount": "₹12,70,000 (2 payments)",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Spouse's statement shows ₹2.4L (12 Jan) and ₹3.1L (18 Apr) from the account of a Cedar Law Chambers partner, 6 and 4 days after the Group paid Cedar. Account number matches the partner's account in vendor KYC. Consistent with discreet intelligence of ~₹9–10L in 2025 routed through the spouse.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 14,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-702",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_son_2024.pdf (booking file)",
        "date": "2024-09-21",
        "amount": "IMPS ‘FEE’ ₹2,30,000 from Adv. S. Menon",
        "hash": "no password"
      },
      "docB": {
        "name": "Payments to Adv. S. Menon",
        "date": "DIA payment ledger",
        "amount": "₹9,10,000",
        "hash": "dia-ref"
      },
      "similarity": 97,
      "finding": "Son, a student with no practice, receives IMPS credits narrated ‘FEE’ from an individual advocate on the panel within a week of each Group payment to that advocate.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 9,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-703",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "Form26AS_son_AY2025-26.pdf (to CA)",
        "date": "2025-07-21",
        "amount": "TDS 194J on ₹2,60,000",
        "hash": "no password"
      },
      "docB": {
        "name": "Payments to Adv. K. Arora",
        "date": "DIA payment ledger",
        "amount": "₹5,30,000",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Form 26AS lists Adv. K. Arora's TAN as deductor under 194J on ₹2.6L paid to the son. The same TAN is in the vendor master. Vendor-side tax filings confirm the payment.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 5,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-704",
      "type": "SIMILAR",
      "severity": "High",
      "docA": {
        "name": "INV-ML-0412-MeridianLaw.pdf",
        "date": "2025-04-10",
        "amount": "₹1,05,000",
        "hash": "tp:91ac"
      },
      "docB": {
        "name": "INV-PW-0077-PinewoodLegal.pdf",
        "date": "2025-04-12",
        "amount": "₹98,500",
        "hash": "tp:91ac"
      },
      "similarity": 94.2,
      "finding": "Two ‘independent’ firms use the same invoice template, fonts and matter-description wording. Pinewood's registered address is a shop in a residential housing society (site visit).",
      "method": "Template fingerprint + layout similarity + site-visit note",
      "preview": {
        "pages": 1,
        "size": "120 KB",
        "creator": "MS Word",
        "modified": "2025-04-12 23:02",
        "metadata": "Same author field on both PDFs"
      }
    },
    {
      "id": "DOC-705",
      "type": "DUPLICATE",
      "severity": "Critical",
      "docA": {
        "name": "INV-ML-0388-Meridian-SARFAESI-notice.pdf",
        "date": "2025-03-02",
        "amount": "₹62,000",
        "hash": "cf:77d1"
      },
      "docB": {
        "name": "INV-ML-0391-Meridian-SARFAESI-notice.pdf",
        "date": "2025-03-19",
        "amount": "₹62,000",
        "hash": "cf:77d1"
      },
      "similarity": 99.1,
      "finding": "Same SARFAESI notice (same borrower, same property) billed twice — once to AHF and once to AFL. Only the invoice number and entity changed. Both routed 1-on-1 to E-2207 and certified by him.",
      "method": "OCR + content fingerprint across entities",
      "preview": {
        "pages": 2,
        "size": "184 KB",
        "creator": "MS Word",
        "modified": "2025-03-18 22:51",
        "metadata": "Same author field; matter reference identical"
      }
    },
    {
      "id": "DOC-706",
      "type": "TAMPERED",
      "severity": "High",
      "docA": {
        "name": "INV-AR-0114-Arora-notices.pdf",
        "date": "2025-02-01",
        "amount": "₹5,30,000",
        "hash": "pd:19a0"
      },
      "docB": {
        "name": "Matter-allocation register (E-2207)",
        "date": "Reference",
        "amount": "9 notices",
        "hash": "reg"
      },
      "similarity": 72,
      "finding": "Invoice bills 14 notices; the allocation register shows 9 assigned. Line count edited after creation (layer and font inconsistencies on lines 10–14).",
      "method": "Font forensics + ELA + register reconciliation",
      "preview": {
        "pages": 2,
        "size": "184 KB",
        "creator": "PDF editor",
        "modified": "2025-02-01 23:20",
        "metadata": "Producer changed after creation"
      }
    }
  ],
  "SEN-TNE-1001": [
    {
      "id": "DOC-711",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_self_Oct24-Mar25.pdf (visa email)",
        "date": "2025-04-09",
        "amount": "₹4,70,000 ‘refund’ from venue owner",
        "hash": "no password"
      },
      "docB": {
        "name": "Corporate card settlements — Venue V-12",
        "date": "DIA payment ledger",
        "amount": "₹24,10,000",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Three credits labelled ‘refund’ from the venue owner's personal account, each 5–8 days after the corporate card settlement with the venue.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 6,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-712",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "Form26AS_spouse_AY2025-26.pdf (to CA)",
        "date": "2025-07-15",
        "amount": "TDS 194H on ₹3,20,000",
        "hash": "no password"
      },
      "docB": {
        "name": "Payments to Skyway Travels",
        "date": "DIA payment ledger",
        "amount": "₹1.1 Cr",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Skyway Travels' TAN appears as deductor under 194H (commission) on ₹3.2L paid to the spouse, who has no role with the agency.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 4,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-713",
      "type": "DUPLICATE",
      "severity": "Critical",
      "docA": {
        "name": "Bill-4471-VenueV12.jpg",
        "date": "2025-03-06",
        "amount": "₹18,400",
        "hash": "im:44a1"
      },
      "docB": {
        "name": "Bill-4471-VenueV12-copy.jpg",
        "date": "2025-03-14",
        "amount": "₹18,400",
        "hash": "im:44a1"
      },
      "similarity": 98.9,
      "finding": "Same bill claimed three times; the date was edited on one copy (EXIF and pixel analysis).",
      "method": "Perceptual hash + ELA",
      "preview": {
        "pages": 1,
        "size": "410 KB",
        "creator": "Phone camera",
        "modified": "2025-03-14 22:01",
        "metadata": "Edited in a mobile app"
      }
    },
    {
      "id": "DOC-714",
      "type": "FORGED",
      "severity": "Critical",
      "docA": {
        "name": "Bill-5530-VenueV12-GST.pdf",
        "date": "2025-05-10",
        "amount": "₹19,600",
        "hash": "gs:55c0"
      },
      "docB": {
        "name": "GSTN status — Venue V-12",
        "date": "API",
        "amount": "Cancelled 12-Feb",
        "hash": "api"
      },
      "similarity": 0,
      "finding": "GST invoice issued 3 months after the venue's GSTIN was cancelled; GST charged on the bill was never deposited. 148 such bills.",
      "method": "GSTN API + invoice field extraction",
      "preview": {
        "pages": 2,
        "size": "184 KB",
        "creator": "POS template",
        "modified": "2025-05-10 23:48",
        "metadata": "Invoice series continues after cancellation"
      }
    }
  ],
  "SEN-LN-1990": [
    {
      "id": "DOC-721",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_self_FY24-25.pdf (flat-booking email)",
        "date": "2025-03-15",
        "amount": "₹5,40,000 from DSA proprietor",
        "hash": "no password"
      },
      "docB": {
        "name": "Disbursals of DSA-0117 loans",
        "date": "DIA payment ledger",
        "amount": "₹2.1 Cr",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Two credits from the DSA proprietor's account to the credit manager, 4 and 7 days after disbursal of loans he sanctioned with overrides.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 8,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-722",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "Form26AS_spouse_AY2025-26.pdf (to CA)",
        "date": "2025-07-12",
        "amount": "TDS 194H on ₹3,20,000",
        "hash": "no password"
      },
      "docB": {
        "name": "DSA-0117 commission ledger",
        "date": "DIA payment ledger",
        "amount": "₹18,90,000",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "The DSA firm's TAN deducts TDS under 194H (commission) on ₹3.2L paid to the credit manager's spouse.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 4,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-723",
      "type": "TAMPERED",
      "severity": "Critical",
      "docA": {
        "name": "Borrower8_BankStmt_Apr25.pdf",
        "date": "2025-04-30",
        "amount": "₹1,48,000 salary",
        "hash": "bs:8f21"
      },
      "docB": {
        "name": "Borrower8_BankStmt_bank-original",
        "date": "Bank API",
        "amount": "₹84,500 salary",
        "hash": "api"
      },
      "similarity": 61,
      "finding": "Salary line edited from ₹84,500 to ₹1,48,000; font and spacing differ on edited lines. 11 of 14 files show the same edit pattern.",
      "method": "Font forensics + account-aggregator cross-check",
      "preview": {
        "pages": 3,
        "size": "220 KB",
        "creator": "PDF editor",
        "modified": "2025-04-29 22:40",
        "metadata": "Producer changed after bank issue"
      }
    },
    {
      "id": "DOC-724",
      "type": "FORGED",
      "severity": "Critical",
      "docA": {
        "name": "SalarySlip-Borrower3-Mar25.pdf",
        "date": "2025-03-31",
        "amount": "₹92,000/month",
        "hash": "ss:3c02"
      },
      "docB": {
        "name": "EPFO / employer check",
        "date": "API",
        "amount": "No such employer",
        "hash": "api"
      },
      "similarity": 0,
      "finding": "Employer on the salary slip is not registered with EPFO or MCA; same template used for 6 borrowers of DSA-0117.",
      "method": "EPFO + MCA lookup + template fingerprint",
      "preview": {
        "pages": 2,
        "size": "184 KB",
        "creator": "Online template",
        "modified": "2025-03-30 21:15",
        "metadata": "Template ID shared with 6 slips"
      }
    }
  ],
  "SEN-INS-2990": [
    {
      "id": "DOC-731",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "ITR-V_and_26AS_spouse_AY2025-26.pdf (to CA)",
        "date": "2025-07-18",
        "amount": "TDS 194J on ₹4,60,000",
        "hash": "no password"
      },
      "docB": {
        "name": "Claims paid to Hospital H-22",
        "date": "DIA payment ledger",
        "amount": "₹1.3 Cr",
        "hash": "dia-ref"
      },
      "similarity": 100,
      "finding": "Hospital H-22's trust TAN deducts TDS under 194J on ₹4.6L ‘professional fees’ to the claims manager's spouse, who is not a medical professional.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 6,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-732",
      "type": "STATEMENT",
      "severity": "Critical",
      "docA": {
        "name": "BankStmt_self_Jan-Jun25.pdf (car-loan email)",
        "date": "2025-02-10",
        "amount": "₹2,30,000 from agent AG-552",
        "hash": "no password"
      },
      "docB": {
        "name": "Policies sold by AG-552 with H-22 claims",
        "date": "DIA payment ledger",
        "amount": "₹1.3 Cr claims",
        "hash": "dia-ref"
      },
      "similarity": 96,
      "finding": "Credits from the selling agent's account 5–7 days after the employee approved H-22 claims on that agent's policies.",
      "method": "Email attachment scan (IA-approved scope) → PDF not password-protected → OCR of credit lines → match to vendor master accounts / TANs → lag to DIA payment dates",
      "preview": {
        "pages": 7,
        "size": "312 KB",
        "creator": "Bank e-statement / TRACES",
        "modified": "original · no edits",
        "metadata": "No tamper indicators. Lines not matching the vendor master are masked."
      }
    },
    {
      "id": "DOC-733",
      "type": "SIMILAR",
      "severity": "Critical",
      "docA": {
        "name": "DS-Claim07-H22.pdf",
        "date": "2025-02-01",
        "amount": "₹3,80,000",
        "hash": "ds:07"
      },
      "docB": {
        "name": "DS-Claim19-H22.pdf",
        "date": "2025-03-17",
        "amount": "₹4,20,000",
        "hash": "ds:19"
      },
      "similarity": 96,
      "finding": "Identical discharge-summary wording across 29 claims; same treating doctor, who is not in the medical register.",
      "method": "Text similarity + registry API",
      "preview": {
        "pages": 2,
        "size": "140 KB",
        "creator": "MS Word",
        "modified": "2025-03-17 21:10",
        "metadata": "Same template author"
      }
    },
    {
      "id": "DOC-734",
      "type": "TAMPERED",
      "severity": "High",
      "docA": {
        "name": "FinalBill-Claim19-H22.pdf",
        "date": "2025-03-17",
        "amount": "₹4,20,000",
        "hash": "fb:1902"
      },
      "docB": {
        "name": "H-22 agreed tariff schedule",
        "date": "Reference",
        "amount": "₹2,65,000",
        "hash": "tariff"
      },
      "similarity": 63,
      "finding": "Room and procedure lines inflated 58% over the agreed tariff; edited lines use a different font. Approved by E-8814 after overriding the TPA query.",
      "method": "Tariff reconciliation + font forensics",
      "preview": {
        "pages": 2,
        "size": "184 KB",
        "creator": "PDF editor",
        "modified": "2025-03-17 20:02",
        "metadata": "Edited after hospital issue"
      }
    }
  ]
};

/** original: pn */
export const CASES: any = [
      {
        id: "INV-2025-001",
        alertId: "SEN-P2P-0891",
        subject: "Prism Infra Solutions",
        module: "p2p",
        status: "Under Review",
        priority: "Critical",
        assignee: "Vikram Nair (Sr. Manager \u2014 Forensic)",
        opened: "2025-03-01",
        deadline: "2025-03-21",
        daysOpen: 15,
        progress: 45,
        entity: "ALI",
        exposure: "\u20B92.8 Cr",
        actions: [
          { date: "Mar 01", action: "Case opened by Sentinel AI triage", by: "System" },
          { date: "Mar 03", action: "Assigned to Vikram Nair", by: "Group CAE" },
          { date: "Mar 05", action: "Vendor payment block initiated in SAP", by: "Vikram Nair" },
          { date: "Mar 08", action: "Email trail extracted via Graph API \u2014 6 relevant emails found", by: "Sentinel AI" },
          { date: "Mar 10", action: "Director COI evidence package prepared", by: "Sentinel AI" },
          { date: "Mar 12", action: "Vendor show-cause notice drafted and sent", by: "Vikram Nair" },
          { date: "Mar 15", action: "Vendor response received \u2014 denies all allegations", by: "Vendor" },
        ],
      },
      {
        id: "INV-2025-002",
        alertId: "SEN-TNE-1042",
        subject: "Arun Kapoor \u2014 T&E Fraud",
        module: "tne",
        status: "Escalated",
        priority: "Critical",
        assignee: "Priya Sharma (Manager \u2014 HR Forensic)",
        opened: "2025-03-02",
        deadline: "2025-03-22",
        daysOpen: 14,
        progress: 60,
        entity: "AWM",
        exposure: "\u20B928.4 L",
        actions: [
          { date: "Mar 02", action: "Case opened from Sentinel triage", by: "System" },
          { date: "Mar 03", action: "Corporate card suspended", by: "HR" },
          { date: "Mar 05", action: "Calendar correlation completed \u2014 6/6 meetings unverified", by: "Sentinel AI" },
          { date: "Mar 07", action: "Family restaurant COI evidence compiled", by: "Sentinel AI" },
          { date: "Mar 10", action: "HR discussion conducted \u2014 employee disputes findings", by: "Priya Sharma" },
          { date: "Mar 12", action: "Escalated to Ethics Committee", by: "Priya Sharma" },
          { date: "Mar 14", action: "Employee placed on administrative leave", by: "Ethics Committee" },
        ],
      },
      {
        id: "INV-2025-003",
        alertId: "SEN-LN-2001",
        subject: "QuickLend DSA Fraud Ring",
        module: "loans",
        status: "Escalated",
        priority: "Critical",
        assignee: "Rajesh Kumar (AVP \u2014 Credit Forensic)",
        opened: "2025-02-28",
        deadline: "2025-03-28",
        daysOpen: 16,
        progress: 35,
        entity: "AFL",
        exposure: "\u20B914.2 Cr",
        actions: [
          { date: "Feb 28", action: "Case opened \u2014 largest fraud referral in FY25", by: "System" },
          { date: "Mar 01", action: "DSA empanelment terminated", by: "Credit Risk" },
          { date: "Mar 03", action: "STR filed with FIU-IND", by: "Compliance" },
          { date: "Mar 05", action: "Branch Head Amit Verma's emails retrieved \u2014 3 smoking gun emails found", by: "Sentinel AI" },
          { date: "Mar 08", action: "Amit Verma suspended pending investigation", by: "HR" },
          { date: "Mar 10", action: "RBI notification prepared (draft)", by: "Compliance" },
        ],
      },
      {
        id: "INV-2025-004",
        alertId: "SEN-INS-3001",
        subject: "MedAssure TPA Claims Ring",
        module: "insurance",
        status: "Under Review",
        priority: "Critical",
        assignee: "Dr. Anand Patel (Claims Forensic)",
        opened: "2025-03-01",
        deadline: "2025-03-31",
        daysOpen: 15,
        progress: 30,
        entity: "AHI",
        exposure: "\u20B97.2 Cr",
        actions: [
          { date: "Mar 01", action: "Case opened by Sentinel AI", by: "System" },
          { date: "Mar 03", action: "TPA auto-adjudication disabled", by: "Claims Ops" },
          { date: "Mar 05", action: "Field verification team dispatched to 4 phantom addresses", by: "Dr. Patel" },
          { date: "Mar 08", action: "2/4 addresses confirmed as residential \u2014 no hospital exists", by: "Field Team" },
          { date: "Mar 12", action: "IRDAI fraud notification filed (mandatory 15-day)", by: "Compliance" },
        ],
      },
      {
        id: "INV-2025-005",
        alertId: "SEN-P2P-0922",
        subject: "Nexus Facility \u2014 Ghost Employees",
        module: "p2p",
        status: "Open",
        priority: "High",
        assignee: "Unassigned",
        opened: "2025-03-10",
        deadline: "2025-04-10",
        daysOpen: 6,
        progress: 10,
        entity: "AFG",
        exposure: "\u20B91.4 Cr",
        actions: [
          { date: "Mar 10", action: "Case opened from Sentinel triage", by: "System" },
          { date: "Mar 12", action: "Aadhaar verification batch submitted for 120 staff", by: "Sentinel AI" },
        ],
      },
      {
        id: "INV-2025-006",
        alertId: "SEN-LN-2018",
        subject: "Nagpur LAP Cluster",
        module: "loans",
        status: "Open",
        priority: "High",
        assignee: "Rajesh Kumar (AVP)",
        opened: "2025-03-08",
        deadline: "2025-04-08",
        daysOpen: 8,
        progress: 15,
        entity: "AHF",
        exposure: "\u20B922.8 Cr",
        actions: [
          { date: "Mar 08", action: "Case opened", by: "System" },
          { date: "Mar 10", action: "Second valuation ordered for all 8 properties", by: "Rajesh Kumar" },
          { date: "Mar 14", action: "ED scrutiny of connected entities flagged by Sentinel", by: "Sentinel AI" },
        ],
      },
    ];

/** original: wt */
export const ROI_STATS: any = {
      fraudDetected: "\u20B952.4 Cr",
      fraudRecovery: "\u20B914.8 Cr",
      recoveryRate: "28.2%",
      timeSaved: 2080,
      casesPerDay: { before: 3.2, after: 11.8 },
      autoDisposed: 1247,
      autoAccuracy: 97.2,
      regulatoryFilings: 4,
      penaltiesAvoided: "\u20B93.2 Cr",
      rulesCalibrated: 12,
      newPatternsFound: 23,
      monthlyTrend: [
        { month: "Oct'24", detected: 2.1, recovered: 0.3, cases: 42 },
        { month: "Nov", detected: 3.8, recovered: 0.8, cases: 61 },
        { month: "Dec", detected: 5.2, recovered: 1.4, cases: 78 },
        { month: "Jan'25", detected: 8.4, recovered: 2.8, cases: 95 },
        { month: "Feb", detected: 12.1, recovered: 4.2, cases: 112 },
        { month: "Mar(est)", detected: 15.8, recovered: 5.3, cases: 128 },
      ],
    };

/** original: El */
export const TRIAGE_ITEMS: any = {
  "p2p": [
    {
      "id": "SEN-P2P-0870",
      "module": "p2p",
      "subject": "Meridian Law Chambers + 5 panel firms → Employee E-2207 (Legal)",
      "subjectId": "V-6018",
      "subjectType": "Vendor → Employee",
      "entity": "AHF",
      "entityName": "Apex Housing Finance",
      "category": "Legal & professional fees",
      "riskScore": 96,
      "monetaryImpact": "₹7.4 Cr spend · ₹11.6L to family",
      "flags": [
        {
          "rule": "Vendor Concentration (two-sided)",
          "severity": "Critical",
          "detail": "Of 196 legal advisors (₹35.8 Cr FY25), 20 non-marquee firms earn >₹25L each. Group business is ~100%, ~65%, ~80% and ~55% of four firms' total turnover (GSTN + market intelligence)."
        },
        {
          "rule": "1-on-1 Invoice Routing",
          "severity": "Critical",
          "detail": "Invoices from 6 panel firms mailed directly to E-2207, not to the AP mailbox: 214 of 268 invoices (80%)."
        },
        {
          "rule": "Approver-in-CC Influence",
          "severity": "High",
          "detail": "Subordinate E-3310 approves the invoices; E-2207 is copied on 92% of the approval emails."
        },
        {
          "rule": "Family Credits from Vendors",
          "severity": "Critical",
          "detail": "Unprotected bank statements and Form 26AS found in the scoped mailbox: 7 credits (₹11.6L) to spouse and son from accounts and TANs of panel firms and individual advocates."
        },
        {
          "rule": "Shop-front Vendor",
          "severity": "High",
          "detail": "Pinewood Legal: registered address is a ground-floor shop in a residential housing society (site visit). 100% of its invoices go 1-on-1 to E-2207."
        },
        {
          "rule": "Matter Allocation Concentration",
          "severity": "High",
          "detail": "E-2207 allocates 71% of SARFAESI notices, property-scrutiny and prepayment matters to 4 firms."
        },
        {
          "rule": "No COI Declaration",
          "severity": "Medium",
          "detail": "No conflict-of-interest declaration on file for any panel firm, partner or advocate."
        }
      ],
      "tprm": {
        "financialHealth": "Meridian: ~100% revenue from the Group; Cedar ~17%",
        "litigation": "None found (eCourts)",
        "directorNetwork": "Pinewood proprietor's address = shop in housing society; Cedar partner pays E-2207's spouse",
        "blacklist": "Not listed",
        "gstCompliance": "Pinewood: GSTR-3B nil filings 4 of 12 months",
        "lastAudit": "Panel never reviewed since empanelment",
        "bankDetails": "Cedar partner account credits spouse of E-2207"
      },
      "empChecks": {
        "hrRecord": "Sr. Manager, Legal (Retail Collections) · 11 yrs · ratings 4/5",
        "accessPrivileges": "Legal-panel allocation; invoice certification; vendor onboarding recommendation",
        "vendorProximity": "Day-to-day operational emails with Cedar Law Chambers since Jan 2018; receives Meridian invoices 1-on-1",
        "peerBenchmark": "Matters per firm 3.9x peer legal managers",
        "declarations": "No COI declaration in 5 annual cycles",
        "financialStress": "Not assessed — outside policy for this case",
        "familyLinks": "Spouse and son identified from HR nominee records"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "Spouse and son receive payments from 4 panel firms/advocates whose invoices E-2207 routes and certifies.",
        "linkedEntities": [
          "Cedar Law Chambers",
          "Meridian Law Chambers",
          "Harbourline Legal",
          "Pinewood Legal",
          "Adv. K. Arora",
          "Adv. S. Menon",
          "Kestrel & Mehta Co."
        ],
        "relatedPartyTxn": "₹11.6L credits to family · FY24–FY26"
      },
      "crossEntity": [
        {
          "entity": "AHF",
          "type": "p2p",
          "label": "₹4.9 Cr legal fees (3 yrs)"
        },
        {
          "entity": "AFL",
          "type": "p2p",
          "label": "₹2.5 Cr — same panel firms"
        },
        {
          "entity": "AHF",
          "type": "coi",
          "label": "Family credits from panel firms"
        }
      ],
      "trajectory": [
        41,
        44,
        52,
        55,
        63,
        70,
        78,
        85,
        91,
        96
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-04-14",
          "ref": "PAY-71822",
          "amount": "₹6,50,000",
          "desc": "Cedar Law Chambers — SARFAESI notices",
          "flag": "1-on-1 routed"
        },
        {
          "date": "2025-04-18",
          "ref": "STMT-SP-04",
          "amount": "₹3,10,000",
          "desc": "Credit to spouse from Cedar partner a/c",
          "flag": "4 days after payment"
        },
        {
          "date": "2025-02-07",
          "ref": "PAY-70510",
          "amount": "₹5,30,000",
          "desc": "Adv. K. Arora — notices",
          "flag": "Approver-in-CC"
        },
        {
          "date": "2025-02-14",
          "ref": "STMT-SON-02",
          "amount": "₹1,20,000",
          "desc": "Son — IMPS ‘FEE’ from Adv. K. Arora",
          "flag": "26AS 194J"
        },
        {
          "date": "2024-03-22",
          "ref": "STMT-SP-03",
          "amount": "₹60,000",
          "desc": "Spouse — Harbourline Legal",
          "flag": "Discreet intel match"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2023-0412",
          "date": "Aug 2023",
          "status": "Closed",
          "summary": "Legal fee benchmarking — no action"
        },
        {
          "id": "CASE-2024-0977",
          "date": "Nov 2024",
          "status": "Open",
          "summary": "Panel empanelment review — pending"
        }
      ],
      "timeline": [
        {
          "date": "2018-01-09",
          "event": "First emails with Cedar Law Chambers",
          "detail": "E-2207 handles day-to-day operations with the firm (incorporated 2018).",
          "type": "onboard",
          "severity": "info"
        },
        {
          "date": "2021-03-02",
          "event": "Harbourline Legal empanelled",
          "detail": "Arbitration and mediation; recommended by E-2207.",
          "type": "contract",
          "severity": "warn"
        },
        {
          "date": "2023-04-17",
          "event": "₹60,000 to spouse from Harbourline",
          "detail": "Matches discreet intelligence (Apr 2023 and Mar 2024 tranches).",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2024-09-21",
          "event": "Son receives ‘FEE’ from Adv. S. Menon",
          "detail": "IMPS credit in son's bank statement found in email.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2025-01-12",
          "event": "₹2.4L to spouse from Cedar partner",
          "detail": "6 days after ₹6.2L paid to Cedar; discreet intelligence: ~₹9–10L via spouse in 2025.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-06-30",
          "event": "Vendor concentration test fires",
          "detail": "4 firms ≥50% dependent; E-2207 common.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-07-04",
          "event": "Sentinel triage: Score 96",
          "detail": "Employee-centred pack prepared for IA and Vigilance.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "e1",
          "label": "E-2207\nSr Mgr Legal",
          "type": "employee",
          "x": 350,
          "y": 180,
          "size": 46
        },
        {
          "id": "sp",
          "label": "Spouse",
          "type": "director",
          "x": 180,
          "y": 90,
          "size": 28
        },
        {
          "id": "sn",
          "label": "Son",
          "type": "director",
          "x": 180,
          "y": 280,
          "size": 28
        },
        {
          "id": "ap",
          "label": "E-3310\nApprover",
          "type": "employee",
          "x": 520,
          "y": 70,
          "size": 26
        },
        {
          "id": "v1",
          "label": "Meridian Law\n~100% dependent",
          "type": "vendor",
          "x": 560,
          "y": 190,
          "size": 32
        },
        {
          "id": "v2",
          "label": "Harbourline\nLegal",
          "type": "vendor",
          "x": 520,
          "y": 300,
          "size": 26
        },
        {
          "id": "v4",
          "label": "Cedar Law\nChambers",
          "type": "vendor",
          "x": 250,
          "y": 20,
          "size": 24
        },
        {
          "id": "v3",
          "label": "Pinewood\nshop-front",
          "type": "shell",
          "x": 350,
          "y": 330,
          "size": 24
        },
        {
          "id": "a1",
          "label": "Adv. K. Arora",
          "type": "vendor",
          "x": 60,
          "y": 230,
          "size": 24
        },
        {
          "id": "a2",
          "label": "Adv. S. Menon",
          "type": "vendor",
          "x": 60,
          "y": 330,
          "size": 22
        },
        {
          "id": "b1",
          "label": "Bank & 26AS\nin mailbox",
          "type": "bank",
          "x": 60,
          "y": 110,
          "size": 24
        }
      ],
      "graphEdges": [
        {
          "from": "e1",
          "to": "sp",
          "label": "Spouse",
          "color": "#f5b400"
        },
        {
          "from": "e1",
          "to": "sn",
          "label": "Son",
          "color": "#f5b400"
        },
        {
          "from": "v4",
          "to": "sp",
          "label": "₹5.5L",
          "color": "#ff3b30"
        },
        {
          "from": "v2",
          "to": "sp",
          "label": "₹1.2L",
          "color": "#ff3b30"
        },
        {
          "from": "a1",
          "to": "sn",
          "label": "₹2.6L FEE",
          "color": "#ff3b30"
        },
        {
          "from": "a2",
          "to": "sn",
          "label": "₹2.3L",
          "color": "#ff3b30"
        },
        {
          "from": "e1",
          "to": "v1",
          "label": "1-on-1 invoices",
          "color": "#007aff"
        },
        {
          "from": "e1",
          "to": "v3",
          "label": "100% 1-on-1",
          "color": "#007aff"
        },
        {
          "from": "ap",
          "to": "e1",
          "label": "approves · cc",
          "color": "#f5b400"
        },
        {
          "from": "b1",
          "to": "sn",
          "label": "evidence",
          "color": "#f2711c"
        }
      ],
      "rank": 1
    },
    {
      "id": "SEN-P2P-0891",
      "rank": 2,
      "module": "p2p",
      "subject": "Prism Infra Solutions Pvt. Ltd.",
      "subjectId": "V-4821",
      "subjectType": "Vendor",
      "entity": "ALI",
      "entityName": "Apex Life Insurance",
      "category": "Civil & Construction",
      "riskScore": 94,
      "monetaryImpact": "₹2.8 Cr",
      "flags": [
        {
          "rule": "Invoice Splitting",
          "severity": "Critical",
          "detail": "12 invoices just below ₹5L approval threshold within 45-day window — systematic threshold evasion."
        },
        {
          "rule": "Duplicate Payments",
          "severity": "Critical",
          "detail": "3 duplicate payments totalling ₹42.3L — fuzzy match on invoice narratives."
        },
        {
          "rule": "Price Variance",
          "severity": "High",
          "detail": "Steel at ₹68,200/MT vs benchmark ₹55,400/MT — 23% above market for 4 months."
        },
        {
          "rule": "Vendor Concentration",
          "severity": "High",
          "detail": "74% of civil works budget — ₹18.7 Cr total without tender."
        },
        {
          "rule": "Weekend/Holiday PO",
          "severity": "Medium",
          "detail": "6 POs worth ₹1.2 Cr on weekends — all approved by same cost center head."
        },
        {
          "rule": "Round Amount Invoices",
          "severity": "Medium",
          "detail": "70% invoices are round figures — unusual for construction billing."
        },
        {
          "rule": "Advance Payment Anomaly",
          "severity": "High",
          "detail": "₹3.5 Cr advance (87.5%) vs 30% policy limit. No bank guarantee."
        }
      ],
      "tprm": {
        "financialHealth": "Weak — Net worth eroded 40%",
        "litigation": "3 NCLT cases; 1 SFIO investigation",
        "directorNetwork": "Director linked to 7 shell entities",
        "blacklist": "Listed on IBBI defaulter database",
        "gstCompliance": "2 late filings; 1 cancelled GSTIN",
        "lastAudit": "18 months overdue",
        "bankDetails": "3 account changes in 6 months"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "Director Suresh Malhotra is brother of Rajesh Malhotra — Group Procurement Head.",
        "linkedEntities": [
          "Prism Infra Solutions",
          "Prism Logistics LLP",
          "SM Holdings",
          "Malhotra Real Estate"
        ],
        "relatedPartyTxn": "₹4.2 Cr undisclosed RPTs"
      },
      "crossEntity": [
        {
          "entity": "ALI",
          "type": "p2p",
          "label": "₹12.4 Cr procurement (3 yrs)"
        },
        {
          "entity": "AFL",
          "type": "p2p",
          "label": "₹3.1 Cr renovation — no tender"
        },
        {
          "entity": "AFG",
          "type": "coi",
          "label": "Director's brother = Procurement Head"
        }
      ],
      "trajectory": [
        32,
        38,
        41,
        52,
        61,
        68,
        79,
        87,
        91,
        94
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-28",
          "ref": "PO-48291",
          "amount": "₹4,99,800",
          "desc": "Steel — Phase 3",
          "flag": "Below threshold"
        },
        {
          "date": "2025-02-28",
          "ref": "PO-48292",
          "amount": "₹4,98,500",
          "desc": "Steel — Phase 3A",
          "flag": "Below threshold"
        },
        {
          "date": "2025-02-15",
          "ref": "PO-47803",
          "amount": "₹12,50,000",
          "desc": "Cement — Quarterly",
          "flag": "Round"
        },
        {
          "date": "2025-01-30",
          "ref": "PO-47201",
          "amount": "₹8,00,000",
          "desc": "TMT Bars — Emergency",
          "flag": "Weekend+Round"
        },
        {
          "date": "2025-01-05",
          "ref": "INV-9921",
          "amount": "₹3,50,00,000",
          "desc": "Advance Payment",
          "flag": "87.5%"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-0891",
          "date": "Mar 2024",
          "status": "Closed",
          "summary": "Invoice timing — vendor explanation accepted"
        },
        {
          "id": "CASE-2024-1204",
          "date": "Jul 2024",
          "status": "Open",
          "summary": "Price variance — pending"
        },
        {
          "id": "CASE-2025-0112",
          "date": "Jan 2025",
          "status": "Escalated",
          "summary": "₹18.6L duplicate — recovery initiated"
        }
      ],
      "timeline": [
        {
          "date": "2022-06-15",
          "event": "Vendor onboarded",
          "detail": "Single bid. No competitive quotes.",
          "type": "onboard",
          "severity": "info"
        },
        {
          "date": "2023-01-10",
          "event": "Contract 3x expansion",
          "detail": "₹4Cr→₹12Cr. Approved by director's brother.",
          "type": "contract",
          "severity": "warn"
        },
        {
          "date": "2024-05-20",
          "event": "Shell entities discovered",
          "detail": "Director appointed in 3 new shell companies.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2024-09-01",
          "event": "IBBI defaulter listing",
          "detail": "No alert triggered in vendor master.",
          "type": "external",
          "severity": "critical"
        },
        {
          "date": "2024-10-15",
          "event": "Brother promoted to Procurement Head",
          "detail": "COI not declared.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2025-01-05",
          "event": "Duplicate payment ₹18.6L",
          "detail": "Recovery initiated.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-01-28",
          "event": "Evidence destruction email",
          "detail": "'Delete previous emails — compliance check coming'",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-02-28",
          "event": "12 split invoices confirmed",
          "detail": "Systematic threshold evasion.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: Score 94",
          "detail": "Investigation recommended.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "v1",
          "label": "Prism Infra",
          "type": "vendor",
          "x": 350,
          "y": 180,
          "size": 48
        },
        {
          "id": "d1",
          "label": "Suresh Malhotra\nDirector",
          "type": "director",
          "x": 200,
          "y": 80,
          "size": 34
        },
        {
          "id": "d2",
          "label": "Rajesh Malhotra\nGroup Procurement Head",
          "type": "employee",
          "x": 500,
          "y": 80,
          "size": 34
        },
        {
          "id": "e1",
          "label": "ALI\n₹12.4 Cr",
          "type": "entity",
          "x": 180,
          "y": 280,
          "size": 28
        },
        {
          "id": "e2",
          "label": "AFL\n₹3.1 Cr",
          "type": "entity",
          "x": 350,
          "y": 330,
          "size": 26
        },
        {
          "id": "s1",
          "label": "Prism Logistics",
          "type": "shell",
          "x": 80,
          "y": 180,
          "size": 24
        },
        {
          "id": "s2",
          "label": "SM Holdings",
          "type": "shell",
          "x": 80,
          "y": 260,
          "size": 24
        },
        {
          "id": "b1",
          "label": "Coop Bank\n3 changes",
          "type": "bank",
          "x": 550,
          "y": 260,
          "size": 24
        },
        {
          "id": "r1",
          "label": "IBBI\nDefaulter",
          "type": "regulator",
          "x": 580,
          "y": 170,
          "size": 24
        },
        {
          "id": "cc",
          "label": "Cost Center Head\nAll PO approvals",
          "type": "employee",
          "x": 420,
          "y": 320,
          "size": 26
        }
      ],
      "graphEdges": [
        {
          "from": "v1",
          "to": "d1",
          "label": "Director",
          "color": "#ff2d55"
        },
        {
          "from": "d1",
          "to": "d2",
          "label": "Brothers",
          "color": "#ff3b30"
        },
        {
          "from": "d2",
          "to": "e1",
          "label": "Proc Head",
          "color": "#ff3b30"
        },
        {
          "from": "v1",
          "to": "e1",
          "label": "₹12.4Cr",
          "color": "#007aff"
        },
        {
          "from": "v1",
          "to": "e2",
          "label": "₹3.1Cr",
          "color": "#007aff"
        },
        {
          "from": "d1",
          "to": "s1",
          "label": "Director",
          "color": "#ff2d55"
        },
        {
          "from": "d1",
          "to": "s2",
          "label": "Director",
          "color": "#ff2d55"
        },
        {
          "from": "v1",
          "to": "b1",
          "label": "3 changes",
          "color": "#f5b400"
        },
        {
          "from": "v1",
          "to": "r1",
          "label": "Defaulter",
          "color": "#ff3b30"
        },
        {
          "from": "cc",
          "to": "v1",
          "label": "All approvals",
          "color": "#f5b400"
        }
      ]
    },
    {
      "id": "SEN-P2P-0922",
      "rank": 3,
      "module": "p2p",
      "subject": "Nexus Facility Services",
      "subjectId": "V-5503",
      "subjectType": "Vendor",
      "entity": "AFG",
      "entityName": "Apex Financial Group",
      "category": "Housekeeping",
      "riskScore": 72,
      "monetaryImpact": "₹1.4 Cr",
      "flags": [
        {
          "rule": "Ghost Employees",
          "severity": "Critical",
          "detail": "18 staff Aadhaar unverifiable. Billed 120; audited 94."
        },
        {
          "rule": "PF/ESI Default",
          "severity": "High",
          "detail": "PF not deposited 5 months. ₹12.8L deducted."
        },
        {
          "rule": "Subcontracting",
          "severity": "High",
          "detail": "SafeGuard India — not empaneled."
        },
        {
          "rule": "OT Padding",
          "severity": "Medium",
          "detail": "Overtime 340% spike — no operational basis."
        }
      ],
      "tprm": {
        "financialHealth": "Below Average",
        "litigation": "1 labour case",
        "directorNetwork": "Spouse runs competing FM",
        "blacklist": "EPFO flagged",
        "gstCompliance": "1 late",
        "lastAudit": "14mo ago",
        "bankDetails": "Stable"
      },
      "coi": {
        "status": "POTENTIAL CONFLICT",
        "detail": "Spouse operates CleanEdge Services — ₹38L subcontracts.",
        "linkedEntities": [
          "Nexus Facility",
          "CleanEdge Services"
        ],
        "relatedPartyTxn": "₹38L undisclosed"
      },
      "crossEntity": [
        {
          "entity": "AFG",
          "type": "p2p",
          "label": "₹3.8 Cr annual FM"
        },
        {
          "entity": "AFL",
          "type": "p2p",
          "label": "₹1.2 Cr FM"
        }
      ],
      "trajectory": [
        35,
        38,
        42,
        45,
        50,
        54,
        58,
        63,
        68,
        72
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-28",
          "ref": "INV-FM-2281",
          "amount": "₹32,40,000",
          "desc": "Monthly FM — Feb",
          "flag": "Headcount variance"
        },
        {
          "date": "2024-12-31",
          "ref": "INV-FM-2079",
          "amount": "₹44,60,000",
          "desc": "FM+OT — Dec",
          "flag": "340% OT"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-1401",
          "date": "Sep 2024",
          "status": "Open",
          "summary": "Headcount mismatch"
        }
      ],
      "timeline": [
        {
          "date": "2023-03-01",
          "event": "Vendor onboarded",
          "detail": "Competitive bid — L1.",
          "type": "onboard",
          "severity": "info"
        },
        {
          "date": "2024-09-10",
          "event": "Headcount audit",
          "detail": "94 vs 120 billed.",
          "type": "case",
          "severity": "critical"
        },
        {
          "date": "2024-10-01",
          "event": "PF default starts",
          "detail": "₹12.8L deducted, not deposited.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-01-15",
          "event": "Subcontracting found",
          "detail": "SafeGuard India — not approved.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 72",
          "detail": "Ghost employees + PF fraud.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "v1",
          "label": "Nexus Facility",
          "type": "vendor",
          "x": 350,
          "y": 180,
          "size": 42
        },
        {
          "id": "d1",
          "label": "Deepak Shetty",
          "type": "director",
          "x": 200,
          "y": 100,
          "size": 30
        },
        {
          "id": "d2",
          "label": "Priya Shetty\nSpouse",
          "type": "director",
          "x": 500,
          "y": 100,
          "size": 30
        },
        {
          "id": "s1",
          "label": "CleanEdge\n₹38L",
          "type": "shell",
          "x": 580,
          "y": 200,
          "size": 26
        },
        {
          "id": "e1",
          "label": "AFG",
          "type": "entity",
          "x": 200,
          "y": 290,
          "size": 28
        },
        {
          "id": "g1",
          "label": "18 Ghost\nEmployees",
          "type": "regulator",
          "x": 140,
          "y": 200,
          "size": 24
        }
      ],
      "graphEdges": [
        {
          "from": "v1",
          "to": "d1",
          "label": "Director",
          "color": "#ff2d55"
        },
        {
          "from": "d1",
          "to": "d2",
          "label": "Spouse",
          "color": "#ff3b30"
        },
        {
          "from": "d2",
          "to": "s1",
          "label": "Owns",
          "color": "#ff2d55"
        },
        {
          "from": "v1",
          "to": "s1",
          "label": "₹38L",
          "color": "#f5b400"
        },
        {
          "from": "v1",
          "to": "e1",
          "label": "₹3.8Cr",
          "color": "#007aff"
        },
        {
          "from": "v1",
          "to": "g1",
          "label": "Ghosts",
          "color": "#ff3b30"
        }
      ]
    }
  ],
  "tne": [
    {
      "id": "SEN-TNE-1001",
      "module": "tne",
      "subject": "Venue V-12 · 38 team claims → Approver E-5521 (Sales Head)",
      "subjectId": "EXP-CL-0412",
      "subjectType": "Claimants → Approver",
      "entity": "AWM",
      "entityName": "Apex Wealth Mgmt",
      "category": "Entertainment & travel",
      "riskScore": 91,
      "monetaryImpact": "₹48L/yr spend · ₹7.9L back to family",
      "flags": [
        {
          "rule": "Venue Concentration",
          "severity": "Critical",
          "detail": "63% of the team's entertainment spend at one venue (peers 5–7%). E-5521 approves all of it."
        },
        {
          "rule": "GSTIN Cancelled (API)",
          "severity": "High",
          "detail": "GSTN: venue GSTIN cancelled 12 Feb 2026; 148 of 212 bills issued after cancellation."
        },
        {
          "rule": "Duplicate Bill",
          "severity": "Critical",
          "detail": "Bill 4471 claimed three times by three team members; date edited on one copy."
        },
        {
          "rule": "Calendar / CRM Mismatch",
          "severity": "High",
          "detail": "71% of claimed client dinners have no calendar entry or CRM meeting."
        },
        {
          "rule": "Travel-agent Commission to Family",
          "severity": "Critical",
          "detail": "Unprotected Form 26AS of spouse in mailbox: travel agency deducted TDS u/s 194H on ₹3.2L ‘commission’."
        },
        {
          "rule": "Venue Owner Credits",
          "severity": "Critical",
          "detail": "Employee's own bank statement (sent for a visa application) shows ₹4.7L from the venue owner, labelled ‘refund’."
        },
        {
          "rule": "Just-below-limit Claims",
          "severity": "Medium",
          "detail": "38 claims between ₹18,000 and ₹19,950 against a ₹20,000 auto-approve limit."
        }
      ],
      "tprm": {
        "financialHealth": "Venue V-12: 63% of revenue from one Group team",
        "litigation": "None",
        "directorNetwork": "Venue owner is a former colleague of E-5521",
        "blacklist": "Not listed",
        "gstCompliance": "GSTIN cancelled 12-Feb-25; bills continue",
        "lastAudit": "Never",
        "bankDetails": "Owner's personal account pays E-5521"
      },
      "empChecks": {
        "hrRecord": "Regional Sales Head · approver for 14 staff",
        "accessPrivileges": "Approves team T&E up to ₹1L; chooses travel desk",
        "vendorProximity": "Venue owner is a former colleague; travel agency chosen by E-5521",
        "peerBenchmark": "Team entertainment 4.6x peer regions",
        "declarations": "No declaration for venue or agency",
        "financialStress": "Not assessed",
        "familyLinks": "Spouse identified from HR nominee records"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "Venue owner and travel agency pay the employee and spouse; the employee approves the spend.",
        "linkedEntities": [
          "Venue V-12 (Banquet & Dining)",
          "Skyway Travels",
          "Venue owner (individual)"
        ],
        "relatedPartyTxn": "₹7.9L to employee and spouse · FY25"
      },
      "crossEntity": [
        {
          "entity": "AWM",
          "type": "tne",
          "label": "₹48L T&E at Venue V-12 (yr)"
        },
        {
          "entity": "ALI",
          "type": "tne",
          "label": "Same travel agency — ₹1.1 Cr"
        },
        {
          "entity": "AWM",
          "type": "coi",
          "label": "Venue owner credits to employee"
        }
      ],
      "trajectory": [
        30,
        34,
        39,
        47,
        55,
        62,
        70,
        79,
        86,
        91
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-03-06",
          "ref": "EXP-4471",
          "amount": "₹18,400",
          "desc": "Venue V-12 — client dinner",
          "flag": "Bill reused ×3"
        },
        {
          "date": "2025-03-14",
          "ref": "EXP-4471B",
          "amount": "₹18,400",
          "desc": "Venue V-12 — date edited",
          "flag": "Duplicate"
        },
        {
          "date": "2025-04-02",
          "ref": "CARD-STL",
          "amount": "₹6,90,000",
          "desc": "Corporate card settlement — V-12",
          "flag": "Concentration"
        },
        {
          "date": "2025-04-09",
          "ref": "STMT-E-04",
          "amount": "₹1,60,000",
          "desc": "Credit to E-5521 from venue owner",
          "flag": "7 days after settlement"
        },
        {
          "date": "2025-06-30",
          "ref": "26AS-SP",
          "amount": "₹3,20,000",
          "desc": "Spouse — 194H commission, Skyway Travels",
          "flag": "TDS by vendor"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-0610",
          "date": "Jun 2024",
          "status": "Closed",
          "summary": "Entertainment spike — quarter-end explained"
        }
      ],
      "timeline": [
        {
          "date": "2023-07-01",
          "event": "Skyway Travels appointed for the region",
          "detail": "Selected by E-5521 without RFQ.",
          "type": "contract",
          "severity": "warn"
        },
        {
          "date": "2024-11-15",
          "event": "Venue concentration crosses 50%",
          "detail": "DIA T&E rule raises the exception.",
          "type": "flag",
          "severity": "warn"
        },
        {
          "date": "2025-02-12",
          "event": "Venue GSTIN cancelled",
          "detail": "GSTN API; bills continue.",
          "type": "external",
          "severity": "critical"
        },
        {
          "date": "2025-04-09",
          "event": "₹1.6L to E-5521 from venue owner",
          "detail": "Unprotected bank statement in mailbox.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2025-07-02",
          "event": "Sentinel triage: Score 91",
          "detail": "Employee-centred pack prepared.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "e1",
          "label": "E-5521\nRegional Sales Head",
          "type": "employee",
          "x": 350,
          "y": 180,
          "size": 44
        },
        {
          "id": "sp",
          "label": "Spouse",
          "type": "director",
          "x": 180,
          "y": 90,
          "size": 26
        },
        {
          "id": "v1",
          "label": "Venue V-12\n63% of spend",
          "type": "vendor",
          "x": 560,
          "y": 150,
          "size": 32
        },
        {
          "id": "o1",
          "label": "Venue owner",
          "type": "director",
          "x": 560,
          "y": 300,
          "size": 24
        },
        {
          "id": "t1",
          "label": "Skyway Travels\nagency",
          "type": "vendor",
          "x": 150,
          "y": 280,
          "size": 28
        },
        {
          "id": "tm",
          "label": "Team ·14\nclaims",
          "type": "employee",
          "x": 350,
          "y": 330,
          "size": 24
        },
        {
          "id": "g1",
          "label": "GSTIN\ncancelled",
          "type": "regulator",
          "x": 600,
          "y": 60,
          "size": 22
        }
      ],
      "graphEdges": [
        {
          "from": "e1",
          "to": "sp",
          "label": "Spouse",
          "color": "#f5b400"
        },
        {
          "from": "tm",
          "to": "v1",
          "label": "₹48L/yr",
          "color": "#007aff"
        },
        {
          "from": "e1",
          "to": "tm",
          "label": "approves",
          "color": "#f5b400"
        },
        {
          "from": "o1",
          "to": "e1",
          "label": "₹4.7L ‘refund’",
          "color": "#ff3b30"
        },
        {
          "from": "t1",
          "to": "sp",
          "label": "₹3.2L 194H",
          "color": "#ff3b30"
        },
        {
          "from": "o1",
          "to": "v1",
          "label": "owns",
          "color": "#ff2d55"
        },
        {
          "from": "g1",
          "to": "v1",
          "label": "cancelled",
          "color": "#ff3b30"
        }
      ],
      "rank": 1
    },
    {
      "id": "SEN-TNE-1042",
      "rank": 2,
      "module": "tne",
      "subject": "Arun Kapoor (VP — BD)",
      "subjectId": "EMP-70421",
      "subjectType": "Employee",
      "entity": "AWM",
      "entityName": "Apex Wealth Mgmt",
      "category": "Senior Mgmt — BD",
      "riskScore": 86,
      "monetaryImpact": "₹28.4 L",
      "flags": [
        {
          "rule": "Personal Expense Masking",
          "severity": "Critical",
          "detail": "₹4.8L family Maldives holiday as 'Client Entertainment — HNI Meet'."
        },
        {
          "rule": "Fictitious Meetings",
          "severity": "Critical",
          "detail": "14 dinner meetings — zero CRM logs. 6 restaurants in residential areas."
        },
        {
          "rule": "Split Submission",
          "severity": "High",
          "detail": "₹7.2L split into 4 x ₹1.8L — below ₹2L auto-approve."
        },
        {
          "rule": "Cab/Transport Anomaly",
          "severity": "High",
          "detail": "₹3.1L cabs — GPS shows 40% home-to-school routes."
        },
        {
          "rule": "Hotel Rate Inflation",
          "severity": "Medium",
          "detail": "2.5x corporate rate — ₹18.5K vs ₹7.2K across 12 stays."
        },
        {
          "rule": "Weekend Claims",
          "severity": "Medium",
          "detail": "₹2.8L weekend claims — all 'client meetings', no pre-approvals."
        }
      ],
      "tprm": null,
      "empChecks": {
        "hrRecord": "Clean. Ratings: 3/5",
        "prevEmployment": "ICICI Securities (8yr) — left during audit",
        "financialStress": "CIBIL: 3 loans ₹42L. 1 card 90+ DPD",
        "accessPrivileges": "CRM admin; auto-approve ₹2L; card ₹5L/mo",
        "peerBenchmark": "3.8x peer average",
        "vendorProximity": "8 claims at Kapoor Hospitality LLP"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "6 claims at father's restaurants (Kapoor Hospitality LLP).",
        "linkedEntities": [
          "Kapoor Hospitality LLP",
          "The Kapoor Kitchen",
          "Kapoor Banquets"
        ],
        "relatedPartyTxn": "₹2.1L at family venues"
      },
      "crossEntity": [
        {
          "entity": "AWM",
          "type": "tne",
          "label": "₹28.4L T&E FY25"
        },
        {
          "entity": "AWM",
          "type": "coi",
          "label": "Family restaurants in claims"
        }
      ],
      "trajectory": [
        25,
        32,
        38,
        48,
        55,
        62,
        70,
        76,
        82,
        86
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-22",
          "ref": "EXP-0289",
          "amount": "₹1,92,000",
          "desc": "Dinner — Kapoor Kitchen",
          "flag": "Family venue"
        },
        {
          "date": "2025-02-10",
          "ref": "EXP-0278",
          "amount": "₹1,96,000",
          "desc": "Pune travel",
          "flag": "Split 1/4"
        },
        {
          "date": "2024-12-26",
          "ref": "EXP-0251",
          "amount": "₹4,82,000",
          "desc": "HNI Meet — Maldives",
          "flag": "Family holiday"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-0782",
          "date": "May 2024",
          "status": "Closed",
          "summary": "Hotel rate — justification accepted"
        }
      ],
      "timeline": [
        {
          "date": "2019-04-01",
          "event": "Joined AWM",
          "detail": "Clean background check.",
          "type": "onboard",
          "severity": "info"
        },
        {
          "date": "2024-06-20",
          "event": "CIBIL deterioration",
          "detail": "3rd personal loan. Card 90+ DPD.",
          "type": "external",
          "severity": "warn"
        },
        {
          "date": "2024-09-15",
          "event": "Cab GPS fraud detected",
          "detail": "40% routes are home-to-school.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2024-12-26",
          "event": "Maldives family holiday",
          "detail": "₹4.8L as 'HNI Meet'. Spouse + children on boarding pass.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-02-10",
          "event": "Split submission",
          "detail": "₹7.2L split 4 ways below ₹2L limit.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-02-22",
          "event": "Family restaurant COI",
          "detail": "Father owns Kapoor Hospitality LLP.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 86",
          "detail": "Financial stress → escalating personal claims.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "e1",
          "label": "Arun Kapoor\nVP — BD",
          "type": "employee",
          "x": 350,
          "y": 180,
          "size": 44
        },
        {
          "id": "f1",
          "label": "Kapoor Hospitality\nFather's firm",
          "type": "shell",
          "x": 150,
          "y": 100,
          "size": 28
        },
        {
          "id": "f2",
          "label": "The Kapoor Kitchen",
          "type": "vendor",
          "x": 100,
          "y": 220,
          "size": 24
        },
        {
          "id": "f3",
          "label": "Kapoor Banquets",
          "type": "vendor",
          "x": 150,
          "y": 310,
          "size": 24
        },
        {
          "id": "c1",
          "label": "CIBIL Alert\n₹42L, 90+DPD",
          "type": "regulator",
          "x": 550,
          "y": 280,
          "size": 26
        },
        {
          "id": "en1",
          "label": "AWM\n₹28.4L T&E",
          "type": "entity",
          "x": 350,
          "y": 330,
          "size": 26
        },
        {
          "id": "crm",
          "label": "CRM\n14 missing",
          "type": "system",
          "x": 500,
          "y": 120,
          "size": 24
        }
      ],
      "graphEdges": [
        {
          "from": "e1",
          "to": "f1",
          "label": "Father's",
          "color": "#ff3b30"
        },
        {
          "from": "f1",
          "to": "f2",
          "label": "Owns",
          "color": "#ff2d55"
        },
        {
          "from": "f1",
          "to": "f3",
          "label": "Owns",
          "color": "#ff2d55"
        },
        {
          "from": "e1",
          "to": "f2",
          "label": "₹1.2L",
          "color": "#f5b400"
        },
        {
          "from": "e1",
          "to": "c1",
          "label": "Stress",
          "color": "#ff3b30"
        },
        {
          "from": "e1",
          "to": "en1",
          "label": "₹28.4L",
          "color": "#007aff"
        },
        {
          "from": "e1",
          "to": "crm",
          "label": "No logs",
          "color": "#f5b400"
        }
      ]
    },
    {
      "id": "SEN-TNE-1058",
      "rank": 3,
      "module": "tne",
      "subject": "Meera Reddy (Manager — Ops)",
      "subjectId": "EMP-81204",
      "subjectType": "Employee",
      "entity": "AFL",
      "entityName": "Apex Finance Ltd.",
      "category": "Mid-Mgmt",
      "riskScore": 61,
      "monetaryImpact": "₹8.7 L",
      "flags": [
        {
          "rule": "Mileage Fraud",
          "severity": "High",
          "detail": "60% routes not traveled per GPS. Same odometer readings."
        },
        {
          "rule": "Duplicate Receipts",
          "severity": "High",
          "detail": "Same hotel bill Oct & Dec — ₹34.2K twice."
        },
        {
          "rule": "Class Violation",
          "severity": "Medium",
          "detail": "4 business class flights vs economy entitlement."
        },
        {
          "rule": "WFH Meal Claims",
          "severity": "Low",
          "detail": "₹2.5K daily meals on WFH days."
        }
      ],
      "tprm": null,
      "empChecks": {
        "hrRecord": "1 warning (attendance). 3.5/5",
        "financialStress": "CIBIL: Clean",
        "accessPrivileges": "Loan processing; expense ₹50K",
        "peerBenchmark": "1.9x peer avg",
        "vendorProximity": "None"
      },
      "coi": {
        "status": "NO CONFLICT",
        "detail": "No connections found.",
        "linkedEntities": [],
        "relatedPartyTxn": "None"
      },
      "crossEntity": [
        {
          "entity": "AFL",
          "type": "tne",
          "label": "₹8.7L T&E FY25"
        }
      ],
      "trajectory": [
        22,
        25,
        28,
        33,
        38,
        42,
        48,
        52,
        57,
        61
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-20",
          "ref": "EXP-0167",
          "amount": "₹42,000",
          "desc": "Branch visits — 840km",
          "flag": "GPS mismatch"
        },
        {
          "date": "2025-02-05",
          "ref": "EXP-0161",
          "amount": "₹28,400",
          "desc": "BLR-BOM flight",
          "flag": "Business class"
        }
      ],
      "pastCases": [],
      "timeline": [
        {
          "date": "2021-01-10",
          "event": "Joined AFL",
          "detail": "Normal onboarding.",
          "type": "onboard",
          "severity": "info"
        },
        {
          "date": "2024-10-15",
          "event": "Duplicate receipt",
          "detail": "Same bill resubmitted with altered date.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-01-10",
          "event": "GPS mileage audit",
          "detail": "60% routes fabricated.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 61",
          "detail": "Systematic inflation, not organized fraud.",
          "type": "triage",
          "severity": "warn"
        }
      ],
      "graphNodes": [
        {
          "id": "e1",
          "label": "Meera Reddy",
          "type": "employee",
          "x": 300,
          "y": 200,
          "size": 38
        },
        {
          "id": "en1",
          "label": "AFL",
          "type": "entity",
          "x": 500,
          "y": 200,
          "size": 28
        }
      ],
      "graphEdges": [
        {
          "from": "e1",
          "to": "en1",
          "label": "₹8.7L",
          "color": "#007aff"
        }
      ]
    }
  ],
  "loans": [
    {
      "id": "SEN-LN-1990",
      "module": "loans",
      "subject": "DSA-0117 · 14 loans → Credit Manager E-7730",
      "subjectId": "D-0117",
      "subjectType": "DSA → Employee",
      "entity": "AFL",
      "entityName": "Apex Finance Ltd.",
      "category": "Retail lending · DSA channel",
      "riskScore": 93,
      "monetaryImpact": "₹2.1 Cr loans · ₹8.6L to employee & spouse",
      "flags": [
        {
          "rule": "DSA Concentration",
          "severity": "Critical",
          "detail": "DSA-0117 sources 82% of the branch's files; E-7730 sanctions 91% of DSA-0117 files (peers 30–40%)."
        },
        {
          "rule": "Credit Overrides",
          "severity": "High",
          "detail": "9 of 14 loans sanctioned with overrides by E-7730 on FOIR and bureau thresholds."
        },
        {
          "rule": "Turnover Mismatch (GSTN API)",
          "severity": "Critical",
          "detail": "Borrowers' GST returns show 18% of the turnover declared in the loan applications."
        },
        {
          "rule": "Edited Bank Statements",
          "severity": "Critical",
          "detail": "11 of 14 borrower statements: font and spacing differ on edited salary lines (tamper score 0.9)."
        },
        {
          "rule": "Early Delinquency",
          "severity": "High",
          "detail": "64% of DSA-0117 loans 30+ DPD within 6 months (branch 4%)."
        },
        {
          "rule": "DSA Payments to Employee",
          "severity": "Critical",
          "detail": "Unprotected bank statement of E-7730 (sent to a builder for a flat booking) shows ₹5.4L from the DSA proprietor."
        },
        {
          "rule": "Commission TDS to Spouse",
          "severity": "Critical",
          "detail": "Spouse's Form 26AS: DSA firm deducted TDS u/s 194H on ₹3.2L ‘commission’."
        }
      ],
      "tprm": {
        "financialHealth": "DSA revenue 96% from this branch",
        "litigation": "None",
        "directorNetwork": "Proprietor's brother is a property valuer on the panel",
        "blacklist": "Not listed",
        "gstCompliance": "Returns filed late 3 times",
        "lastAudit": "Never",
        "bankDetails": "Payments to an employee and spouse"
      },
      "empChecks": {
        "hrRecord": "Credit Manager · sanction authority ₹25L",
        "accessPrivileges": "Sanctions and overrides in LOS",
        "vendorProximity": "Sanctions 91% of one DSA's files",
        "peerBenchmark": "Override rate 5.2x peers",
        "declarations": "No declaration",
        "financialStress": "Not assessed",
        "familyLinks": "Spouse from HR records"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "DSA proprietor pays the credit manager and spouse; the credit manager sanctions and overrides the DSA's files.",
        "linkedEntities": [
          "DSA-0117",
          "Valuer V-33 (proprietor's brother)",
          "14 borrowers"
        ],
        "relatedPartyTxn": "₹8.6L to employee and spouse"
      },
      "crossEntity": [
        {
          "entity": "AFL",
          "type": "loans",
          "label": "₹2.1 Cr — 14 loans"
        },
        {
          "entity": "AHF",
          "type": "loans",
          "label": "DSA-0117 applied for empanelment"
        },
        {
          "entity": "AFL",
          "type": "coi",
          "label": "DSA payments to credit manager"
        }
      ],
      "trajectory": [
        28,
        33,
        40,
        48,
        57,
        66,
        74,
        83,
        89,
        93
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-01-20",
          "ref": "LN-88231",
          "amount": "₹18,40,000",
          "desc": "Sanctioned with FOIR override",
          "flag": "Override"
        },
        {
          "date": "2025-01-27",
          "ref": "STMT-E-01",
          "amount": "₹2,10,000",
          "desc": "Credit to E-7730 from DSA proprietor",
          "flag": "7 days after disbursal"
        },
        {
          "date": "2025-03-11",
          "ref": "LN-88702",
          "amount": "₹16,00,000",
          "desc": "Sanctioned — thin bureau file",
          "flag": "Override"
        },
        {
          "date": "2025-03-15",
          "ref": "STMT-E-03",
          "amount": "₹3,30,000",
          "desc": "Credit to E-7730 from DSA proprietor",
          "flag": "4 days after disbursal"
        },
        {
          "date": "2025-06-30",
          "ref": "26AS-SP",
          "amount": "₹3,20,000",
          "desc": "Spouse — 194H commission from DSA firm",
          "flag": "TDS by DSA"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-1120",
          "date": "Dec 2024",
          "status": "Open",
          "summary": "Branch early-delinquency review"
        }
      ],
      "timeline": [
        {
          "date": "2024-04-01",
          "event": "DSA-0117 empanelled",
          "detail": "Recommended by E-7730.",
          "type": "onboard",
          "severity": "warn"
        },
        {
          "date": "2024-10-10",
          "event": "DSA concentration > 70%",
          "detail": "DIA channel rule fires.",
          "type": "flag",
          "severity": "warn"
        },
        {
          "date": "2025-01-27",
          "event": "₹2.1L to E-7730 from DSA proprietor",
          "detail": "Unprotected bank statement in mailbox.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2025-05-30",
          "event": "9 loans 30+ DPD",
          "detail": "Early-delinquency cluster.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-07-03",
          "event": "Sentinel triage: Score 93",
          "detail": "Employee-centred pack prepared.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "e1",
          "label": "E-7730\nCredit Manager",
          "type": "employee",
          "x": 350,
          "y": 180,
          "size": 44
        },
        {
          "id": "sp",
          "label": "Spouse",
          "type": "director",
          "x": 180,
          "y": 90,
          "size": 26
        },
        {
          "id": "d1",
          "label": "DSA-0117\n82% of files",
          "type": "vendor",
          "x": 560,
          "y": 180,
          "size": 32
        },
        {
          "id": "p1",
          "label": "DSA proprietor",
          "type": "director",
          "x": 560,
          "y": 60,
          "size": 24
        },
        {
          "id": "vl",
          "label": "Valuer V-33\nbrother",
          "type": "shell",
          "x": 600,
          "y": 300,
          "size": 22
        },
        {
          "id": "bw",
          "label": "14 borrowers\n₹2.1 Cr",
          "type": "entity",
          "x": 350,
          "y": 330,
          "size": 28
        },
        {
          "id": "bk",
          "label": "Bank stmt\nin mailbox",
          "type": "bank",
          "x": 150,
          "y": 280,
          "size": 24
        }
      ],
      "graphEdges": [
        {
          "from": "e1",
          "to": "sp",
          "label": "Spouse",
          "color": "#f5b400"
        },
        {
          "from": "p1",
          "to": "e1",
          "label": "₹5.4L",
          "color": "#ff3b30"
        },
        {
          "from": "d1",
          "to": "sp",
          "label": "₹3.2L 194H",
          "color": "#ff3b30"
        },
        {
          "from": "e1",
          "to": "bw",
          "label": "sanctions · overrides",
          "color": "#f5b400"
        },
        {
          "from": "d1",
          "to": "bw",
          "label": "sources",
          "color": "#007aff"
        },
        {
          "from": "p1",
          "to": "vl",
          "label": "brother",
          "color": "#ff2d55"
        },
        {
          "from": "bk",
          "to": "e1",
          "label": "evidence",
          "color": "#f2711c"
        }
      ],
      "rank": 1
    },
    {
      "id": "SEN-LN-2001",
      "rank": 2,
      "module": "loans",
      "subject": "QuickLend DSA — Fraud Ring",
      "subjectId": "DSA-5590",
      "subjectType": "DSA/Borrower Ring",
      "entity": "AFL",
      "entityName": "Apex Finance Ltd.",
      "category": "Personal Loans — DSA",
      "riskScore": 91,
      "monetaryImpact": "₹14.2 Cr",
      "flags": [
        {
          "rule": "Income Fabrication",
          "severity": "Critical",
          "detail": "ITR vs 26AS mismatch 23% files. 2 employers don't exist on MCA."
        },
        {
          "rule": "Synthetic Identity Ring",
          "severity": "Critical",
          "detail": "17 borrowers share 3 addresses. 8 share mobile prefix. Identical bank patterns."
        },
        {
          "rule": "Default Clustering",
          "severity": "Critical",
          "detail": "31% NPA (42/135) vs 4.2% book. ₹2.6 Cr NPA within 6 EMIs."
        },
        {
          "rule": "Velocity Anomaly",
          "severity": "High",
          "detail": "142 apps in 5 days vs normal 15-20/week."
        },
        {
          "rule": "Commission Override",
          "severity": "High",
          "detail": "2.8% vs 1.5% contracted. Branch Head override."
        },
        {
          "rule": "Loan Recycling",
          "severity": "Medium",
          "detail": "12 prepaid within 90 days — fund rotation."
        }
      ],
      "tprm": {
        "financialHealth": "Revenue = AFL only",
        "litigation": "None",
        "directorNetwork": "Ex-AFL employee — same branch",
        "blacklist": "2 group DSAs blacklisted by HDFC",
        "gstCompliance": "OK",
        "lastAudit": "Never",
        "bankDetails": "Large unexplained cash deposits"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "DSA promoter Manoj Yadav resigned from AFL 8mo ago. All loans sanctioned by ex-manager Amit Verma.",
        "linkedEntities": [
          "QuickLend",
          "FastTrack Credits"
        ],
        "relatedPartyTxn": "₹1.9 Cr commissions + ₹45L training fees"
      },
      "crossEntity": [
        {
          "entity": "AFL",
          "type": "loans",
          "label": "₹14.2 Cr loans (9mo)"
        },
        {
          "entity": "AFL",
          "type": "p2p",
          "label": "₹1.9 Cr commissions"
        },
        {
          "entity": "AHF",
          "type": "loans",
          "label": "Empanelment rejected"
        }
      ],
      "trajectory": [
        15,
        22,
        30,
        42,
        55,
        63,
        72,
        80,
        86,
        91
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-28",
          "ref": "LN-14201",
          "amount": "₹8,50,000",
          "desc": "PL — Ramesh Kumar (NPA)",
          "flag": "Fake ITR"
        },
        {
          "date": "2025-02-27",
          "ref": "LN-14198",
          "amount": "₹6,00,000",
          "desc": "PL — Suresh Gupta",
          "flag": "Shared addr"
        },
        {
          "date": "2025-02-25",
          "ref": "DSA-COMM",
          "amount": "₹3,42,000",
          "desc": "Commission — Feb",
          "flag": "2.8% override"
        }
      ],
      "pastCases": [],
      "timeline": [
        {
          "date": "2024-05-15",
          "event": "DSA onboarded",
          "detail": "Promoter = ex-AFL Lucknow. 1 month gap.",
          "type": "onboard",
          "severity": "warn"
        },
        {
          "date": "2024-09-15",
          "event": "Velocity spike",
          "detail": "142 apps in 5 days.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2024-10-30",
          "event": "Commission override",
          "detail": "2.8% approved by Amit Verma.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2024-12-15",
          "event": "NPA cluster forms",
          "detail": "First 12 loans default within 4 EMIs.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-01-20",
          "event": "Synthetic IDs detected",
          "detail": "17 borrowers, 3 addresses.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-02-10",
          "event": "Fabrication emails found",
          "detail": "'New employer letterheads ready'.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 91",
          "detail": "DSA-employee collusion ring.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "dsa",
          "label": "QuickLend DSA",
          "type": "vendor",
          "x": 350,
          "y": 180,
          "size": 44
        },
        {
          "id": "p1",
          "label": "Manoj Yadav\nEx-AFL",
          "type": "director",
          "x": 180,
          "y": 100,
          "size": 32
        },
        {
          "id": "bh",
          "label": "Amit Verma\nBranch Head",
          "type": "employee",
          "x": 520,
          "y": 100,
          "size": 32
        },
        {
          "id": "ring",
          "label": "17 Synthetic IDs",
          "type": "regulator",
          "x": 180,
          "y": 290,
          "size": 28
        },
        {
          "id": "npa",
          "label": "42 NPAs\n₹2.6 Cr",
          "type": "regulator",
          "x": 520,
          "y": 290,
          "size": 28
        },
        {
          "id": "en1",
          "label": "AFL\n₹14.2 Cr",
          "type": "entity",
          "x": 350,
          "y": 330,
          "size": 28
        }
      ],
      "graphEdges": [
        {
          "from": "dsa",
          "to": "p1",
          "label": "Promoter",
          "color": "#ff2d55"
        },
        {
          "from": "p1",
          "to": "bh",
          "label": "Ex-boss",
          "color": "#ff3b30"
        },
        {
          "from": "bh",
          "to": "dsa",
          "label": "Sanctioned all",
          "color": "#ff3b30"
        },
        {
          "from": "dsa",
          "to": "ring",
          "label": "Sourced",
          "color": "#f5b400"
        },
        {
          "from": "ring",
          "to": "npa",
          "label": "31% default",
          "color": "#ff3b30"
        },
        {
          "from": "dsa",
          "to": "en1",
          "label": "₹14.2 Cr",
          "color": "#007aff"
        }
      ]
    },
    {
      "id": "SEN-LN-2018",
      "rank": 3,
      "module": "loans",
      "subject": "LAP Cluster — Nagpur",
      "subjectId": "LAP-CLU-08",
      "subjectType": "Borrower Group",
      "entity": "AHF",
      "entityName": "Apex Housing Finance",
      "category": "LAP",
      "riskScore": 74,
      "monetaryImpact": "₹22.8 Cr",
      "flags": [
        {
          "rule": "Valuation Inflation",
          "severity": "Critical",
          "detail": "45% above circle rate. Same valuer for all 8."
        },
        {
          "rule": "Connected Borrowers",
          "severity": "High",
          "detail": "5/8 are directors in linked firms. Circular fund flow."
        },
        {
          "rule": "End-Use Violation",
          "severity": "High",
          "detail": "₹4 Cr to broking account in 7 days."
        },
        {
          "rule": "Circular Guarantees",
          "severity": "Medium",
          "detail": "A→B→C→A guarantee chain."
        }
      ],
      "tprm": {
        "financialHealth": "Circular transactions",
        "litigation": "2 under ED scrutiny",
        "directorNetwork": "5 in Nagpur Realty Group",
        "blacklist": "Not listed",
        "gstCompliance": "Mixed",
        "lastAudit": "Valuer never audited",
        "bankDetails": "Circular flow across 5 accounts"
      },
      "coi": {
        "status": "POTENTIAL CONFLICT",
        "detail": "Valuer's partner = cousin of AHF credit officer.",
        "linkedEntities": [
          "Sharma & Associates",
          "Nagpur Realty Group"
        ],
        "relatedPartyTxn": "₹8.2L valuation fees"
      },
      "crossEntity": [
        {
          "entity": "AHF",
          "type": "loans",
          "label": "₹22.8 Cr LAP"
        },
        {
          "entity": "AFL",
          "type": "loans",
          "label": "₹3.2 Cr unsecured to same group"
        }
      ],
      "trajectory": [
        20,
        28,
        35,
        40,
        48,
        55,
        60,
        65,
        70,
        74
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-10",
          "ref": "LAP-4421",
          "amount": "₹3.8 Cr",
          "desc": "LAP — Unit 1",
          "flag": "Val +45%"
        },
        {
          "date": "2025-01-15",
          "ref": "FUND-4421",
          "amount": "₹4.0 Cr",
          "desc": "To broking A/c",
          "flag": "End-use"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-1892",
          "date": "Nov 2024",
          "status": "Open",
          "summary": "Valuation discrepancy flagged"
        }
      ],
      "timeline": [
        {
          "date": "2024-06-01",
          "event": "First LAP application",
          "detail": "Valuer Sharma assigned.",
          "type": "onboard",
          "severity": "info"
        },
        {
          "date": "2024-07-15",
          "event": "Valuation +45%",
          "detail": "No second opinion obtained.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-01-15",
          "event": "Fund diversion",
          "detail": "₹4 Cr to broking account.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 74",
          "detail": "Organized property fraud ring.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "grp",
          "label": "Nagpur Realty\n5 directors",
          "type": "vendor",
          "x": 350,
          "y": 180,
          "size": 42
        },
        {
          "id": "val",
          "label": "Sharma & Assoc\nValuer",
          "type": "shell",
          "x": 150,
          "y": 100,
          "size": 28
        },
        {
          "id": "co",
          "label": "Credit Officer\nNagpur",
          "type": "employee",
          "x": 550,
          "y": 100,
          "size": 28
        },
        {
          "id": "brk",
          "label": "Broking A/c\n₹4 Cr",
          "type": "regulator",
          "x": 500,
          "y": 280,
          "size": 26
        },
        {
          "id": "en1",
          "label": "AHF\n₹22.8 Cr",
          "type": "entity",
          "x": 200,
          "y": 280,
          "size": 28
        }
      ],
      "graphEdges": [
        {
          "from": "grp",
          "to": "val",
          "label": "All valuations",
          "color": "#f5b400"
        },
        {
          "from": "val",
          "to": "co",
          "label": "Cousins",
          "color": "#ff3b30"
        },
        {
          "from": "co",
          "to": "grp",
          "label": "Approved",
          "color": "#ff3b30"
        },
        {
          "from": "grp",
          "to": "brk",
          "label": "₹4 Cr diverted",
          "color": "#ff2d55"
        },
        {
          "from": "grp",
          "to": "en1",
          "label": "₹22.8 Cr",
          "color": "#007aff"
        }
      ]
    }
  ],
  "insurance": [
    {
      "id": "SEN-INS-2990",
      "module": "insurance",
      "subject": "Hospital H-22 · 38 claims → Claims Manager E-8814",
      "subjectId": "P-0222",
      "subjectType": "Provider → Employee",
      "entity": "AHI",
      "entityName": "Apex Health Insurance",
      "category": "Health claims · cashless",
      "riskScore": 92,
      "monetaryImpact": "₹1.3 Cr claims · ₹6.9L to family",
      "flags": [
        {
          "rule": "Approval Concentration",
          "severity": "Critical",
          "detail": "E-8814 approves 78% of Hospital H-22 claims (peers 22%); overrides 31 TPA queries."
        },
        {
          "rule": "Template Discharge Summaries",
          "severity": "Critical",
          "detail": "29 of 38 discharge summaries share one template (similarity 0.96)."
        },
        {
          "rule": "Registry Check (API)",
          "severity": "High",
          "detail": "Treating doctor not found in the medical register; H-22 empanelment under review."
        },
        {
          "rule": "Early Claims",
          "severity": "High",
          "detail": "76% of claims within 60 days of policy start (portfolio 6%); policies sold by one agent."
        },
        {
          "rule": "Hospital Fees to Spouse",
          "severity": "Critical",
          "detail": "Spouse's unprotected ITR-V and Form 26AS in mailbox: H-22 trust deducted TDS u/s 194J on ₹4.6L ‘professional fees’."
        },
        {
          "rule": "Agent Credits to Employee",
          "severity": "Critical",
          "detail": "Employee's bank statement (sent for a car loan) shows ₹2.3L from the selling agent's account."
        }
      ],
      "tprm": {
        "financialHealth": "Hospital H-22: 61% revenue from AHI claims",
        "litigation": "2 consumer cases",
        "directorNetwork": "Trust trustee is the agent's relative",
        "blacklist": "Not listed",
        "gstCompliance": "OK",
        "lastAudit": "Network audit 20 months overdue",
        "bankDetails": "Fees to employee's spouse"
      },
      "empChecks": {
        "hrRecord": "Claims Manager (Health) · approval limit ₹5L",
        "accessPrivileges": "Approves cashless and overrides TPA queries",
        "vendorProximity": "Approves 78% of one hospital's claims",
        "peerBenchmark": "Override rate 4.1x peers",
        "declarations": "No declaration",
        "financialStress": "Not assessed",
        "familyLinks": "Spouse from HR records"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "Hospital trust pays the spouse 'professional fees'; the selling agent pays the employee; the employee approves the claims.",
        "linkedEntities": [
          "Hospital H-22 (trust)",
          "Agent AG-552",
          "TPA desk"
        ],
        "relatedPartyTxn": "₹6.9L to employee and spouse"
      },
      "crossEntity": [
        {
          "entity": "AHI",
          "type": "insurance",
          "label": "₹1.3 Cr — 38 claims"
        },
        {
          "entity": "ALI",
          "type": "insurance",
          "label": "Agent AG-552 — life policies"
        },
        {
          "entity": "AHI",
          "type": "coi",
          "label": "Hospital fees to spouse"
        }
      ],
      "trajectory": [
        26,
        31,
        37,
        45,
        54,
        63,
        72,
        81,
        88,
        92
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-03",
          "ref": "CLM-51207",
          "amount": "₹3,80,000",
          "desc": "H-22 cashless — TPA query overridden",
          "flag": "Override"
        },
        {
          "date": "2025-02-10",
          "ref": "STMT-E-02",
          "amount": "₹85,000",
          "desc": "Credit to E-8814 from agent AG-552",
          "flag": "7 days after approval"
        },
        {
          "date": "2025-03-19",
          "ref": "CLM-51655",
          "amount": "₹4,20,000",
          "desc": "H-22 — policy 41 days old",
          "flag": "Early claim"
        },
        {
          "date": "2025-03-31",
          "ref": "26AS-SP",
          "amount": "₹4,60,000",
          "desc": "Spouse — 194J fees from H-22 trust",
          "flag": "TDS by hospital"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-0870",
          "date": "Oct 2024",
          "status": "Closed",
          "summary": "H-22 tariff variance — recovered"
        }
      ],
      "timeline": [
        {
          "date": "2024-05-01",
          "event": "E-8814 takes over H-22 desk",
          "detail": "Approval share rises from 24% to 78%.",
          "type": "contract",
          "severity": "warn"
        },
        {
          "date": "2024-12-20",
          "event": "Template similarity flagged",
          "detail": "29 discharge summaries.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-02-10",
          "event": "₹85,000 from agent to E-8814",
          "detail": "Unprotected bank statement in mailbox.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2025-07-01",
          "event": "Sentinel triage: Score 92",
          "detail": "Employee-centred pack prepared.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "e1",
          "label": "E-8814\nClaims Manager",
          "type": "employee",
          "x": 350,
          "y": 180,
          "size": 44
        },
        {
          "id": "sp",
          "label": "Spouse",
          "type": "director",
          "x": 180,
          "y": 90,
          "size": 26
        },
        {
          "id": "h1",
          "label": "Hospital H-22\ntrust",
          "type": "vendor",
          "x": 560,
          "y": 170,
          "size": 32
        },
        {
          "id": "ag",
          "label": "Agent AG-552",
          "type": "director",
          "x": 560,
          "y": 310,
          "size": 26
        },
        {
          "id": "cl",
          "label": "38 claims\n₹1.3 Cr",
          "type": "entity",
          "x": 350,
          "y": 330,
          "size": 28
        },
        {
          "id": "dr",
          "label": "Doctor\nnot registered",
          "type": "regulator",
          "x": 600,
          "y": 60,
          "size": 22
        },
        {
          "id": "bk",
          "label": "ITR / 26AS\nin mailbox",
          "type": "bank",
          "x": 150,
          "y": 280,
          "size": 24
        }
      ],
      "graphEdges": [
        {
          "from": "e1",
          "to": "sp",
          "label": "Spouse",
          "color": "#f5b400"
        },
        {
          "from": "h1",
          "to": "sp",
          "label": "₹4.6L 194J",
          "color": "#ff3b30"
        },
        {
          "from": "ag",
          "to": "e1",
          "label": "₹2.3L",
          "color": "#ff3b30"
        },
        {
          "from": "e1",
          "to": "cl",
          "label": "approves · overrides",
          "color": "#f5b400"
        },
        {
          "from": "h1",
          "to": "cl",
          "label": "bills",
          "color": "#007aff"
        },
        {
          "from": "ag",
          "to": "cl",
          "label": "sold policies",
          "color": "#007aff"
        },
        {
          "from": "dr",
          "to": "h1",
          "label": "",
          "color": "#ff3b30"
        },
        {
          "from": "bk",
          "to": "sp",
          "label": "evidence",
          "color": "#f2711c"
        }
      ],
      "rank": 1
    },
    {
      "id": "SEN-INS-3001",
      "rank": 2,
      "module": "insurance",
      "subject": "MedAssure TPA — Claims Ring",
      "subjectId": "TPA-6102",
      "subjectType": "TPA / Provider",
      "entity": "AHI",
      "entityName": "Apex Health Insurance",
      "category": "Health Claims",
      "riskScore": 89,
      "monetaryImpact": "₹7.2 Cr",
      "flags": [
        {
          "rule": "Claim Inflation",
          "severity": "Critical",
          "detail": "Cardiac avg ₹4.8L vs ₹3.1L benchmark. 34 upcoded cases."
        },
        {
          "rule": "Phantom Providers",
          "severity": "Critical",
          "detail": "4 hospitals = residential addresses. 127 claims ₹1.8 Cr."
        },
        {
          "rule": "Rapid Settlement",
          "severity": "High",
          "detail": "87% settled in 2hr vs 48hr norm."
        },
        {
          "rule": "Geographic Clustering",
          "severity": "High",
          "detail": "92% from 3 Maharashtra districts."
        },
        {
          "rule": "Repeat Patient",
          "severity": "High",
          "detail": "23 policyholders with 5+ claims. Improbability: 94/100."
        },
        {
          "rule": "Provider Kickback",
          "severity": "Medium",
          "detail": "8 hospitals — identical billing templates."
        }
      ],
      "tprm": {
        "financialHealth": "Below Average",
        "litigation": "1 IRDAI show-cause",
        "directorNetwork": "2 directors ex-blacklisted TPA",
        "blacklist": "Under IRDAI watch",
        "gstCompliance": "OK",
        "lastAudit": "9mo — limited scope",
        "bankDetails": "₹2.1 Cr retained admin fees"
      },
      "coi": {
        "status": "CONFLICT DETECTED",
        "detail": "Director's son is external auditor. Approved 94% vs 71% by others.",
        "linkedEntities": [
          "MedAssure",
          "MedAudit Consultants",
          "City Care Hospital",
          "HealthFirst TPA (defunct)"
        ],
        "relatedPartyTxn": "₹85L audit fees + phantom hospital link"
      },
      "crossEntity": [
        {
          "entity": "AHI",
          "type": "insurance",
          "label": "₹72 Cr processed FY25"
        },
        {
          "entity": "AHI",
          "type": "p2p",
          "label": "₹2.1 Cr TPA fees + ₹85L audit"
        },
        {
          "entity": "ALI",
          "type": "insurance",
          "label": "Applied for empanelment"
        }
      ],
      "trajectory": [
        42,
        48,
        52,
        58,
        65,
        72,
        78,
        82,
        86,
        89
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-28",
          "ref": "CLM-89201",
          "amount": "₹4,82,000",
          "desc": "Cardiac — City Care Nashik",
          "flag": "Phantom"
        },
        {
          "date": "2025-02-25",
          "ref": "CLM-89145",
          "amount": "₹5,10,000",
          "desc": "Angioplasty — MedPlus Pune",
          "flag": "Upcoded"
        },
        {
          "date": "2025-02-22",
          "ref": "CLM-89098",
          "amount": "₹3,85,000",
          "desc": "Bypass — Satara",
          "flag": "47 min settle"
        },
        {
          "date": "2025-02-18",
          "ref": "CLM-89002",
          "amount": "₹2,90,000",
          "desc": "ICU — City Care",
          "flag": "5th claim"
        }
      ],
      "pastCases": [
        {
          "id": "CASE-2024-1567",
          "date": "Oct 2024",
          "status": "Open",
          "summary": "Inflation investigation"
        },
        {
          "id": "CASE-2025-0201",
          "date": "Feb 2025",
          "status": "New",
          "summary": "Phantom addresses flagged"
        }
      ],
      "timeline": [
        {
          "date": "2022-01-15",
          "event": "TPA empaneled",
          "detail": "HealthFirst history waived.",
          "type": "onboard",
          "severity": "warn"
        },
        {
          "date": "2023-06-20",
          "event": "Son empaneled as auditor",
          "detail": "Relationship undisclosed.",
          "type": "coi",
          "severity": "critical"
        },
        {
          "date": "2024-07-10",
          "event": "Settlement bypass detected",
          "detail": "Auto-adjudication manipulated.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2024-10-05",
          "event": "Upcoding pattern",
          "detail": "34 angiography→angioplasty.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-01-20",
          "event": "Phantom hospitals confirmed",
          "detail": "4 residential addresses.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-02-15",
          "event": "Identical billing templates",
          "detail": "8 hospitals, same typos.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 89",
          "detail": "Organized TPA fraud network.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "tpa",
          "label": "MedAssure TPA",
          "type": "vendor",
          "x": 350,
          "y": 180,
          "size": 48
        },
        {
          "id": "d1",
          "label": "Dr. Mehra\nDirector",
          "type": "director",
          "x": 200,
          "y": 80,
          "size": 30
        },
        {
          "id": "d2",
          "label": "Rahul Mehra\nSon/Auditor",
          "type": "director",
          "x": 500,
          "y": 80,
          "size": 30
        },
        {
          "id": "ph1",
          "label": "City Care\nPHANTOM",
          "type": "shell",
          "x": 100,
          "y": 250,
          "size": 24
        },
        {
          "id": "h1",
          "label": "8 hospitals\nSame template",
          "type": "vendor",
          "x": 550,
          "y": 250,
          "size": 26
        },
        {
          "id": "en1",
          "label": "AHI\n₹72 Cr",
          "type": "entity",
          "x": 350,
          "y": 330,
          "size": 28
        },
        {
          "id": "aud",
          "label": "MedAudit\n₹85L fees",
          "type": "shell",
          "x": 600,
          "y": 150,
          "size": 24
        }
      ],
      "graphEdges": [
        {
          "from": "tpa",
          "to": "d1",
          "label": "Director",
          "color": "#ff2d55"
        },
        {
          "from": "d1",
          "to": "d2",
          "label": "Father-Son",
          "color": "#ff3b30"
        },
        {
          "from": "d2",
          "to": "aud",
          "label": "Owns",
          "color": "#ff2d55"
        },
        {
          "from": "tpa",
          "to": "ph1",
          "label": "₹1.8Cr",
          "color": "#ff3b30"
        },
        {
          "from": "tpa",
          "to": "h1",
          "label": "Billing",
          "color": "#f5b400"
        },
        {
          "from": "tpa",
          "to": "en1",
          "label": "₹72Cr",
          "color": "#007aff"
        },
        {
          "from": "aud",
          "to": "en1",
          "label": "₹85L",
          "color": "#f5b400"
        }
      ]
    },
    {
      "id": "SEN-INS-3015",
      "rank": 3,
      "module": "insurance",
      "subject": "Motor Claims — Garage Ring",
      "subjectId": "GAR-CLU-03",
      "subjectType": "Garage Network",
      "entity": "ALI",
      "entityName": "Apex Life Insurance",
      "category": "Motor OD",
      "riskScore": 67,
      "monetaryImpact": "₹1.8 Cr",
      "flags": [
        {
          "rule": "Inflated Repairs",
          "severity": "High",
          "detail": "₹1.4L avg vs ₹82K benchmark."
        },
        {
          "rule": "Staged Accidents",
          "severity": "High",
          "detail": "7 identical damage claims. Same RTO batch."
        },
        {
          "rule": "Surveyor Collusion",
          "severity": "Medium",
          "detail": "GPS shows surveyor in Mumbai on inspection days."
        },
        {
          "rule": "Parts Recycling",
          "severity": "Medium",
          "detail": "OEM serials from salvage yard."
        }
      ],
      "tprm": {
        "financialHealth": "N/A",
        "litigation": "None",
        "directorNetwork": "3 garages = Patil family",
        "blacklist": "None",
        "gstCompliance": "1 unregistered",
        "lastAudit": "Never",
        "bankDetails": "Same branch"
      },
      "coi": {
        "status": "POTENTIAL CONFLICT",
        "detail": "Surveyor's daughter works at Patil Auto Works.",
        "linkedEntities": [
          "Patil Auto Works",
          "Patil Motors",
          "Shree Ganesh Garage"
        ],
        "relatedPartyTxn": "₹1.8 Cr claims"
      },
      "crossEntity": [
        {
          "entity": "ALI",
          "type": "insurance",
          "label": "₹1.8 Cr motor claims"
        }
      ],
      "trajectory": [
        28,
        32,
        38,
        42,
        48,
        52,
        55,
        59,
        63,
        67
      ],
      "trajectoryMonths": [
        "Jun'24",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
        "Jan'25",
        "Feb",
        "Mar"
      ],
      "transactions": [
        {
          "date": "2025-02-20",
          "ref": "MOT-4421",
          "amount": "₹1,48,000",
          "desc": "Fender+headlight",
          "flag": "Staged"
        },
        {
          "date": "2025-02-18",
          "ref": "MOT-4418",
          "amount": "₹1,52,000",
          "desc": "Fender+headlight",
          "flag": "Staged"
        }
      ],
      "pastCases": [],
      "timeline": [
        {
          "date": "2024-08-01",
          "event": "First staged claim",
          "detail": "Identical damage pattern begins.",
          "type": "flag",
          "severity": "warn"
        },
        {
          "date": "2024-11-15",
          "event": "Surveyor GPS mismatch",
          "detail": "Mumbai while marking Pune.",
          "type": "flag",
          "severity": "critical"
        },
        {
          "date": "2025-03-01",
          "event": "Sentinel triage: 67",
          "detail": "Garage-surveyor collusion.",
          "type": "triage",
          "severity": "critical"
        }
      ],
      "graphNodes": [
        {
          "id": "g1",
          "label": "Patil Auto",
          "type": "vendor",
          "x": 300,
          "y": 150,
          "size": 34
        },
        {
          "id": "g2",
          "label": "Patil Motors",
          "type": "vendor",
          "x": 200,
          "y": 250,
          "size": 28
        },
        {
          "id": "g3",
          "label": "Shree Ganesh",
          "type": "vendor",
          "x": 400,
          "y": 250,
          "size": 28
        },
        {
          "id": "sv",
          "label": "R.K. Joshi\nSurveyor",
          "type": "employee",
          "x": 500,
          "y": 150,
          "size": 28
        },
        {
          "id": "en1",
          "label": "ALI",
          "type": "entity",
          "x": 300,
          "y": 320,
          "size": 26
        }
      ],
      "graphEdges": [
        {
          "from": "g1",
          "to": "g2",
          "label": "Family",
          "color": "#ff2d55"
        },
        {
          "from": "g1",
          "to": "g3",
          "label": "Family",
          "color": "#ff2d55"
        },
        {
          "from": "sv",
          "to": "g1",
          "label": "Daughter works here",
          "color": "#ff3b30"
        },
        {
          "from": "g1",
          "to": "en1",
          "label": "Claims",
          "color": "#007aff"
        },
        {
          "from": "g2",
          "to": "en1",
          "label": "Claims",
          "color": "#007aff"
        }
      ]
    }
  ]
};

/** original: pg */
export const AUTO_CLEARED: any = [
      {
        id: "SEN-P2P-1201",
        vendor: "Acme Office Supplies",
        score: 16,
        module: "p2p",
        entity: "AMF",
        reason: "3 low flags; clean TPRM/COI; \u20B92.4L",
        confidence: 96,
      },
      {
        id: "SEN-TNE-1201",
        vendor: "Rahul Singh (Analyst)",
        score: 14,
        module: "tne",
        entity: "APE",
        reason: "2 minor cab exceptions",
        confidence: 98,
      },
      {
        id: "SEN-LN-2201",
        vendor: "GoodCredit DSA (Jaipur)",
        score: 19,
        module: "loans",
        entity: "AFL",
        reason: "Minor doc delays; 0% NPA",
        confidence: 94,
      },
      {
        id: "SEN-INS-3201",
        vendor: "AutoFix Garage, Andheri",
        score: 18,
        module: "insurance",
        entity: "ALI",
        reason: "Repair 8% above \u2014 within variance",
        confidence: 95,
      },
      {
        id: "SEN-TNE-1202",
        vendor: "Priya Nair (Asst. Mgr)",
        score: 11,
        module: "tne",
        entity: "AFG",
        reason: "3 late submissions; amounts OK",
        confidence: 99,
      },
      {
        id: "SEN-P2P-1203",
        vendor: "Metro Cab Corporate",
        score: 20,
        module: "p2p",
        entity: "ACD",
        reason: "Rate 12% deviation \u2014 tolerance OK",
        confidence: 93,
      },
    ];

/** original: gg */
export const TRIAGE_STEPS: any = {
      p2p: [
        { l: "P2P Rules (142)", c: "#007aff" },
        { l: "Vendor Validation", c: "#0a84ff" },
        { l: "Cross-Entity Check", c: "#af52de" },
        { l: "TPRM Due Diligence", c: "#f2711c" },
        { l: "COI \u2014 MCA Check", c: "#ff2d55" },
        { l: "Email Intelligence", c: "#ff3b30" },
        { l: "Doc Forensics", c: "#f2711c" },
        { l: "Benford's Law", c: "#f5b400" },
        { l: "LLM Synthesis", c: "#7d7aff" },
        { l: "Score & Actions", c: "#ff3b30" },
      ],
      tne: [
        { l: "T&E Rules (98)", c: "#af52de" },
        { l: "HR Profile", c: "#af52de" },
        { l: "CIBIL Stress Check", c: "#f2711c" },
        { l: "GPS/Receipt Verify", c: "#0a84ff" },
        { l: "Calendar Correlation", c: "#007aff" },
        { l: "Email Intelligence", c: "#ff3b30" },
        { l: "Doc Forensics", c: "#f2711c" },
        { l: "CRM Cross-Ref", c: "#f5b400" },
        { l: "LLM Synthesis", c: "#7d7aff" },
        { l: "Score & Actions", c: "#ff3b30" },
      ],
      loans: [
        { l: "Loan Rules (87)", c: "#f2711c" },
        { l: "Borrower KYC", c: "#f5b400" },
        { l: "Income Cross-Check", c: "#0a84ff" },
        { l: "ID Clustering", c: "#af52de" },
        { l: "DSA Profiling", c: "#bf5af2" },
        { l: "Email Intelligence", c: "#ff3b30" },
        { l: "Doc Forensics", c: "#f2711c" },
        { l: "Fund Flow Analysis", c: "#007aff" },
        { l: "LLM Synthesis", c: "#7d7aff" },
        { l: "Score & Actions", c: "#ff3b30" },
      ],
      insurance: [
        { l: "Claims Rules (73)", c: "#2a9d4b" },
        { l: "Provider Validation", c: "#0a84ff" },
        { l: "Procedure Verify", c: "#007aff" },
        { l: "TPA Benchmark", c: "#af52de" },
        { l: "Surveyor Trail", c: "#f5b400" },
        { l: "Email Intelligence", c: "#ff3b30" },
        { l: "Doc Forensics", c: "#f2711c" },
        { l: "Statistical Analysis", c: "#f2711c" },
        { l: "LLM Synthesis", c: "#7d7aff" },
        { l: "Score & Actions", c: "#ff3b30" },
      ],
    };

/** original: fr */
export const VENDOR_FORECAST: any = [
      {
        id: "V-4821",
        name: "Prism Infra Solutions",
        entity: "ALI",
        module: "p2p",
        current: 94,
        d30: 97,
        d60: 98,
        d90: 99,
        trajectory: [68, 79, 87, 91, 94, 96, 97, 98, 99],
        signals: ["Invoice splitting accelerating", "Bank account changes", "Director COI deepening"],
        action: "IMMEDIATE BLOCK",
        exposure: "\u20B92.8 Cr",
        velocity: "+5/mo",
      },
      {
        id: "V-5503",
        name: "Nexus Facility Services",
        entity: "AFG",
        module: "p2p",
        current: 72,
        d30: 78,
        d60: 84,
        d90: 89,
        trajectory: [54, 58, 63, 68, 72, 75, 78, 84, 89],
        signals: ["GSTIN cancellation imminent", "PF default growing", "OT padding pattern"],
        action: "ENHANCED MONITORING",
        exposure: "\u20B91.4 Cr",
        velocity: "+6/mo",
      },
      {
        id: "V-6201",
        name: "Apex Building Materials",
        entity: "ALI",
        module: "p2p",
        current: 58,
        d30: 71,
        d60: 82,
        d90: 91,
        trajectory: [null, null, null, null, 42, 48, 58, 71, 91],
        signals: ["NEW: Same address as Prism shells", "Director linked to Malhotra family", "No tax history"],
        action: "HOLD ONBOARDING",
        exposure: "\u20B90 (new)",
        velocity: "+11/mo",
      },
      {
        id: "DSA-5590",
        name: "QuickLend DSA Ring",
        entity: "AFL",
        module: "loans",
        current: 91,
        d30: 94,
        d60: 96,
        d90: 97,
        trajectory: [63, 72, 80, 86, 91, 93, 94, 96, 97],
        signals: ["NPA cluster accelerating", "Synthetic ID detection", "Branch Head collusion"],
        action: "TERMINATE EMPANELMENT",
        exposure: "\u20B914.2 Cr",
        velocity: "+3/mo",
      },
      {
        id: "DSA-7102",
        name: "CrediFast Financial",
        entity: "AHF",
        module: "loans",
        current: 64,
        d30: 78,
        d60: 88,
        d90: 94,
        trajectory: [null, null, null, null, 40, 48, 64, 78, 94],
        signals: ["Promoter = blocked QuickLend DSA", "Same Lucknow address", "High-velocity application"],
        action: "REJECT EMPANELMENT",
        exposure: "\u20B90 (pending)",
        velocity: "+14/mo",
      },
      {
        id: "TPA-6102",
        name: "MedAssure Claims",
        entity: "AHI",
        module: "insurance",
        current: 89,
        d30: 92,
        d60: 94,
        d90: 95,
        trajectory: [72, 78, 82, 86, 89, 91, 92, 94, 95],
        signals: ["IRDAI show-cause notice", "Phantom hospital additions", "Father-son auditor COI"],
        action: "DISABLE AUTO-ADJUDICATION",
        exposure: "\u20B97.2 Cr",
        velocity: "+3/mo",
      },
      {
        id: "GAR-CLU-03",
        name: "Patil Garage Ring",
        entity: "ALI",
        module: "insurance",
        current: 67,
        d30: 73,
        d60: 79,
        d90: 84,
        trajectory: [52, 55, 59, 63, 67, 70, 73, 79, 84],
        signals: ["Staged accident pattern", "Surveyor GPS mismatch", "Family-owned cluster"],
        action: "INSPECTION OVERRIDE",
        exposure: "\u20B91.8 Cr",
        velocity: "+5/mo",
      },
      {
        id: "V-7402",
        name: "Rishi Tech Consulting",
        entity: "AFG",
        module: "p2p",
        current: 48,
        d30: 55,
        d60: 63,
        d90: 71,
        trajectory: [28, 32, 38, 42, 48, 52, 55, 63, 71],
        signals: ["Round-amount invoices increasing", "Single-bid awards", "Same-day payment processing"],
        action: "COMPETITIVE REBID",
        exposure: "\u20B962 L",
        velocity: "+7/mo",
      },
      {
        id: "LAP-CLU-08",
        name: "Nagpur LAP Cluster",
        entity: "AHF",
        module: "loans",
        current: 74,
        d30: 80,
        d60: 85,
        d90: 89,
        trajectory: [55, 60, 65, 70, 74, 77, 80, 85, 89],
        signals: ["Valuation inflation expanding", "Connected borrower network", "ED scrutiny linked entities"],
        action: "SUSPEND DISBURSEMENT",
        exposure: "\u20B922.8 Cr",
        velocity: "+5/mo",
      },
      {
        id: "V-8821",
        name: "Skyline Logistics",
        entity: "ACD",
        module: "p2p",
        current: 42,
        d30: 48,
        d60: 54,
        d90: 62,
        trajectory: [26, 28, 32, 36, 42, 45, 48, 54, 62],
        signals: ["PO velocity climbing", "New vendor master changes", "Concentration approaching 30%"],
        action: "REVIEW QUARTERLY",
        exposure: "\u20B984 L",
        velocity: "+5/mo",
      },
      {
        id: "V-9203",
        name: "GreenLeaf Cleaning",
        entity: "AMF",
        module: "p2p",
        current: 31,
        d30: 34,
        d60: 37,
        d90: 41,
        trajectory: [24, 26, 28, 30, 31, 32, 34, 37, 41],
        signals: ["Stable but trending up", "One late GST filing", "Spouse linked entity"],
        action: "STANDARD MONITORING",
        exposure: "\u20B938 L",
        velocity: "+3/mo",
      },
      {
        id: "DSA-3301",
        name: "GoodCredit DSA Jaipur",
        entity: "AFL",
        module: "loans",
        current: 24,
        d30: 26,
        d60: 28,
        d90: 31,
        trajectory: [20, 21, 22, 23, 24, 25, 26, 28, 31],
        signals: ["Stable performance", "Within tolerance", "Minor doc delays"],
        action: "CONTINUE",
        exposure: "\u20B92.1 Cr",
        velocity: "+2/mo",
      },
      {
        id: "TPA-7301",
        name: "WellCare TPA",
        entity: "AHI",
        module: "insurance",
        current: 36,
        d30: 39,
        d60: 42,
        d90: 46,
        trajectory: [28, 30, 32, 34, 36, 38, 39, 42, 46],
        signals: ["Settlement times normal", "Provider network clean", "Mild upcoding tendency"],
        action: "STANDARD MONITORING",
        exposure: "\u20B918 Cr",
        velocity: "+3/mo",
      },
      {
        id: "V-1102",
        name: "Acme Office Supplies",
        entity: "AMF",
        module: "p2p",
        current: 16,
        d30: 17,
        d60: 18,
        d90: 19,
        trajectory: [14, 15, 15, 16, 16, 16, 17, 18, 19],
        signals: ["Clean record", "Consistent pricing", "Long-term vendor"],
        action: "CONTINUE",
        exposure: "\u20B92.4 L",
        velocity: "+1/mo",
      },
      {
        id: "V-1103",
        name: "Metro Cab Corporate",
        entity: "ACD",
        module: "p2p",
        current: 20,
        d30: 22,
        d60: 24,
        d90: 26,
        trajectory: [18, 18, 19, 20, 20, 21, 22, 24, 26],
        signals: ["Rate variance within tolerance", "Standard usage pattern"],
        action: "CONTINUE",
        exposure: "\u20B914 L",
        velocity: "+1/mo",
      },
    ];

/** original: yg */
export const EMPLOYEE_RISK: any = [
      {
        id: "EMP-70421",
        name: "Arun Kapoor",
        dept: "BD",
        entity: "AWM",
        current: 86,
        cibil: 78,
        tne: 92,
        peer: 88,
        behavior: 84,
        d30: 89,
        trajectory: [62, 70, 76, 82, 86, 87, 89],
      },
      {
        id: "EMP-44102",
        name: "Amit Verma",
        dept: "Lending",
        entity: "AFL",
        current: 82,
        cibil: 65,
        tne: 54,
        peer: 71,
        behavior: 91,
        d30: 85,
        trajectory: [58, 64, 70, 75, 82, 83, 85],
      },
      {
        id: "EMP-81204",
        name: "Meera Reddy",
        dept: "Ops",
        entity: "AFL",
        current: 61,
        cibil: 32,
        tne: 74,
        peer: 68,
        behavior: 55,
        d30: 64,
        trajectory: [42, 48, 52, 57, 61, 62, 64],
      },
      {
        id: "EMP-32101",
        name: "Rajesh Malhotra",
        dept: "Procurement",
        entity: "AFG",
        current: 88,
        cibil: 48,
        tne: 61,
        peer: 72,
        behavior: 94,
        d30: 91,
        trajectory: [68, 74, 80, 84, 88, 90, 91],
      },
      {
        id: "EMP-55043",
        name: "Priya Sharma",
        dept: "HR",
        entity: "AFG",
        current: 18,
        cibil: 14,
        tne: 22,
        peer: 15,
        behavior: 21,
        d30: 19,
        trajectory: [16, 16, 17, 17, 18, 18, 19],
      },
      {
        id: "EMP-91204",
        name: "Vikram Nair",
        dept: "Audit",
        entity: "AFG",
        current: 14,
        cibil: 12,
        tne: 18,
        peer: 14,
        behavior: 12,
        d30: 15,
        trajectory: [12, 13, 13, 14, 14, 14, 15],
      },
      {
        id: "EMP-77821",
        name: "Sanjay Mehta",
        dept: "BD",
        entity: "AWM",
        current: 42,
        cibil: 38,
        tne: 48,
        peer: 44,
        behavior: 38,
        d30: 45,
        trajectory: [32, 35, 38, 40, 42, 43, 45],
      },
      {
        id: "EMP-22041",
        name: "R.K. Joshi",
        dept: "Claims",
        entity: "ALI",
        current: 71,
        cibil: 54,
        tne: 35,
        peer: 62,
        behavior: 89,
        d30: 75,
        trajectory: [52, 58, 62, 67, 71, 73, 75],
      },
      {
        id: "EMP-66012",
        name: "Anand Shetty",
        dept: "Procurement",
        entity: "AHF",
        current: 54,
        cibil: 42,
        tne: 48,
        peer: 58,
        behavior: 62,
        d30: 58,
        trajectory: [42, 45, 48, 51, 54, 56, 58],
      },
      {
        id: "EMP-13302",
        name: "Neha Iyer",
        dept: "Treasury",
        entity: "AMF",
        current: 22,
        cibil: 18,
        tne: 24,
        peer: 21,
        behavior: 22,
        d30: 23,
        trajectory: [18, 19, 20, 21, 22, 22, 23],
      },
    ];

/** original: mg */
export const RADAR_DIMENSIONS: any = ["Financial", "Behavioral", "Documentary", "Network", "Regulatory", "Temporal"];

/** original: O1 */
export const PATTERN_DISCOVERIES: any = [
      {
        id: "PD-001",
        time: "2 hrs ago",
        severity: "critical",
        pattern: "Address Cluster Network",
        description:
          "3 new vendors registered at 14-B Malhotra Tower in past 7 days. All linked to known shell network. New vendor 'Apex Building Materials' first to apply.",
        module: "p2p",
        entities: 3,
        impact: "Potential \u20B94.2 Cr undisclosed RPT exposure",
      },
      {
        id: "PD-002",
        time: "5 hrs ago",
        severity: "critical",
        pattern: "DSA Velocity Lucknow Cluster",
        description:
          "Application velocity from Lucknow DSA cluster spiked 4.2x normal in past 72 hours. Pattern matches QuickLend pre-fraud signature from Sept 2024.",
        module: "loans",
        entities: 7,
        impact: "Predicted \u20B93-5 Cr fraud exposure if cleared",
      },
      {
        id: "PD-003",
        time: "yesterday",
        severity: "high",
        pattern: "Phantom Hospital Replication",
        description:
          "4 new 'hospitals' submitted billing templates with 96.8%+ similarity to confirmed phantom (City Care Nashik). All in Maharashtra Tier-2 cities.",
        module: "insurance",
        entities: 4,
        impact: "\u20B91.2 Cr claims at risk",
      },
      {
        id: "PD-004",
        time: "yesterday",
        severity: "high",
        pattern: "Quarter-End T&E Surge",
        description:
          "7 employees showing 250%+ T&E spike in final week of Q4. Pattern matches historical fraud markers \u2014 entertainment budget exhaustion.",
        module: "tne",
        entities: 7,
        impact: "\u20B918-24 L over-claim risk",
      },
      {
        id: "PD-005",
        time: "2 days ago",
        severity: "medium",
        pattern: "Bank Account Rotation",
        description:
          "4 vendors changed registered bank accounts within same 48-hr window. Same cooperative bank branch. Sentinel monitoring next payment cycle.",
        module: "p2p",
        entities: 4,
        impact: "Concentration anomaly",
      },
      {
        id: "PD-006",
        time: "3 days ago",
        severity: "medium",
        pattern: "Employee-Vendor Geographic Match",
        description:
          "6 employee residential addresses match vendor onboarding addresses (within 500m). New COI clusters detected across AWM, AFG.",
        module: "p2p",
        entities: 6,
        impact: "Latent COI exposure",
      },
      {
        id: "PD-007",
        time: "4 days ago",
        severity: "info",
        pattern: "Round-Number Invoice Wave",
        description: "Invoices ending in 00,000 increased 28% across construction vendors. Possible coordination signal.",
        module: "p2p",
        entities: 14,
        impact: "Statistical anomaly \u2014 under observation",
      },
    ];

/** original: L1 */
export const RULES: any = [
      {
        id: "R-P2P-001",
        name: "Invoice Splitting Detection",
        module: "p2p",
        accuracy: 96.4,
        fpRate: 2.1,
        calibrated: "2025-02-28",
        detections: 487,
        trend: [91, 92, 93, 94, 95, 95, 96, 96, 96.4],
        status: "healthy",
      },
      {
        id: "R-P2P-002",
        name: "Duplicate Payment (Hash)",
        module: "p2p",
        accuracy: 99.2,
        fpRate: 0.4,
        calibrated: "2025-01-15",
        detections: 62,
        trend: [98, 98, 98, 98, 99, 99, 99, 99, 99.2],
        status: "healthy",
      },
      {
        id: "R-P2P-003",
        name: "Vendor Concentration",
        module: "p2p",
        accuracy: 87.1,
        fpRate: 8.4,
        calibrated: "2025-02-10",
        detections: 124,
        trend: [80, 81, 82, 83, 84, 85, 86, 87, 87.1],
        status: "watch",
      },
      {
        id: "R-P2P-004",
        name: "Bank Account Change",
        module: "p2p",
        accuracy: 94.6,
        fpRate: 3.2,
        calibrated: "2024-12-20",
        detections: 38,
        trend: [88, 89, 90, 91, 92, 93, 94, 94, 94.6],
        status: "healthy",
      },
      {
        id: "R-P2P-005",
        name: "Weekend/Holiday PO",
        module: "p2p",
        accuracy: 78.4,
        fpRate: 14.2,
        calibrated: "2024-11-10",
        detections: 201,
        trend: [72, 73, 74, 75, 76, 77, 78, 78, 78.4],
        status: "needs-recalibration",
      },
      {
        id: "R-P2P-006",
        name: "Round Amount Invoices",
        module: "p2p",
        accuracy: 71.2,
        fpRate: 18.6,
        calibrated: "2024-10-05",
        detections: 312,
        trend: [68, 68, 69, 69, 70, 70, 71, 71, 71.2],
        status: "needs-recalibration",
      },
      {
        id: "R-P2P-007",
        name: "Advance Payment Anomaly",
        module: "p2p",
        accuracy: 92.8,
        fpRate: 4.1,
        calibrated: "2025-02-22",
        detections: 47,
        trend: [86, 87, 88, 89, 90, 91, 92, 92, 92.8],
        status: "healthy",
      },
      {
        id: "R-TNE-001",
        name: "Hotel Rate Variance",
        module: "tne",
        accuracy: 93.2,
        fpRate: 3.8,
        calibrated: "2025-01-22",
        detections: 184,
        trend: [85, 86, 87, 88, 89, 90, 91, 92, 93.2],
        status: "healthy",
      },
      {
        id: "R-TNE-002",
        name: "Mileage GPS Mismatch",
        module: "tne",
        accuracy: 97.6,
        fpRate: 1.2,
        calibrated: "2024-12-15",
        detections: 268,
        trend: [92, 93, 94, 95, 96, 96, 97, 97, 97.6],
        status: "healthy",
      },
      {
        id: "R-TNE-003",
        name: "Calendar Correlation",
        module: "tne",
        accuracy: 89.4,
        fpRate: 6.8,
        calibrated: "2025-02-05",
        detections: 142,
        trend: [82, 83, 84, 85, 86, 87, 88, 89, 89.4],
        status: "healthy",
      },
      {
        id: "R-TNE-004",
        name: "Family Vendor Detection",
        module: "tne",
        accuracy: 98.1,
        fpRate: 0.8,
        calibrated: "2025-01-10",
        detections: 23,
        trend: [95, 96, 96, 97, 97, 97, 98, 98, 98.1],
        status: "healthy",
      },
      {
        id: "R-TNE-005",
        name: "WFH Meal Claims",
        module: "tne",
        accuracy: 65.4,
        fpRate: 24.1,
        calibrated: "2024-09-01",
        detections: 421,
        trend: [64, 64, 65, 65, 65, 65, 65, 65, 65.4],
        status: "needs-recalibration",
      },
      {
        id: "R-LN-001",
        name: "DSA Velocity Anomaly",
        module: "loans",
        accuracy: 95.4,
        fpRate: 2.8,
        calibrated: "2025-03-01",
        detections: 73,
        trend: [88, 89, 90, 91, 92, 93, 94, 95, 95.4],
        status: "healthy",
      },
      {
        id: "R-LN-002",
        name: "ITR vs 26AS Mismatch",
        module: "loans",
        accuracy: 98.2,
        fpRate: 1.1,
        calibrated: "2025-01-18",
        detections: 156,
        trend: [94, 95, 95, 96, 96, 97, 97, 98, 98.2],
        status: "healthy",
      },
      {
        id: "R-LN-003",
        name: "Synthetic Identity Cluster",
        module: "loans",
        accuracy: 96.8,
        fpRate: 1.9,
        calibrated: "2025-02-12",
        detections: 48,
        trend: [91, 92, 93, 94, 95, 95, 96, 96, 96.8],
        status: "healthy",
      },
      {
        id: "R-LN-004",
        name: "Default Clustering",
        module: "loans",
        accuracy: 91.2,
        fpRate: 5.4,
        calibrated: "2025-01-30",
        detections: 91,
        trend: [84, 85, 86, 87, 88, 89, 90, 91, 91.2],
        status: "healthy",
      },
      {
        id: "R-INS-001",
        name: "Phantom Provider Detection",
        module: "insurance",
        accuracy: 99.4,
        fpRate: 0.3,
        calibrated: "2025-02-18",
        detections: 34,
        trend: [96, 97, 97, 98, 98, 99, 99, 99, 99.4],
        status: "healthy",
      },
      {
        id: "R-INS-002",
        name: "Rapid Settlement",
        module: "insurance",
        accuracy: 88.6,
        fpRate: 7.2,
        calibrated: "2025-02-14",
        detections: 267,
        trend: [80, 81, 82, 84, 85, 86, 87, 88, 88.6],
        status: "healthy",
      },
      {
        id: "R-INS-003",
        name: "Claim Inflation",
        module: "insurance",
        accuracy: 84.2,
        fpRate: 9.8,
        calibrated: "2024-12-08",
        detections: 194,
        trend: [78, 79, 80, 81, 82, 83, 83, 84, 84.2],
        status: "watch",
      },
      {
        id: "R-INS-004",
        name: "Geographic Clustering",
        module: "insurance",
        accuracy: 79.1,
        fpRate: 13.4,
        calibrated: "2024-11-22",
        detections: 312,
        trend: [74, 75, 75, 76, 77, 77, 78, 78, 79.1],
        status: "watch",
      },
    ];

/** original: H1 */
export const AB_TESTS: any = [
      {
        id: "AB-001",
        rule: "Invoice Splitting Threshold",
        module: "p2p",
        control: "\u20B94,80,000",
        variant: "\u20B94,70,000",
        days: 14,
        sampleA: 42,
        sampleB: 44,
        catchA: 38,
        catchB: 40,
        fpA: 1,
        fpB: 1,
        winner: "variant",
        status: "running",
        lift: "+5.3% catch rate",
      },
      {
        id: "AB-002",
        rule: "Hotel Rate Variance",
        module: "tne",
        control: "1.8x corp rate",
        variant: "1.7x corp rate",
        days: 21,
        sampleA: 184,
        sampleB: 178,
        catchA: 172,
        catchB: 176,
        fpA: 7,
        fpB: 11,
        winner: "control",
        status: "running",
        lift: "-2.2% (variant adds FPs)",
      },
      {
        id: "AB-003",
        rule: "DSA Velocity Window",
        module: "loans",
        control: "18 apps/week",
        variant: "15 apps/week",
        days: 9,
        sampleA: 48,
        sampleB: 52,
        catchA: 46,
        catchB: 51,
        fpA: 0,
        fpB: 1,
        winner: "variant",
        status: "running",
        lift: "+2.1% catch, marginal",
      },
      {
        id: "AB-004",
        rule: "Settlement Time Threshold",
        module: "insurance",
        control: "2 hours",
        variant: "90 minutes",
        days: 28,
        sampleA: 267,
        sampleB: 271,
        catchA: 248,
        catchB: 262,
        fpA: 18,
        fpB: 22,
        winner: "variant",
        status: "completed",
        lift: "+5.6% catch rate \u2014 DEPLOYED",
      },
    ];

/** original: gn */
export const LEARNING_STATS: any = { generated: 1847, autoDisposed: 1247, reviewerApproved: 1089, reviewerOverridden: 35, fedBack: 35, rulesUpdated: 12 };

/** original: pr */
export const PATTERN_LIBRARY: any = [
      {
        id: "PL-001",
        name: "Invoice Splitting Below Threshold",
        module: "p2p",
        discovered: "2024-08-12",
        detections: 47,
        description:
          "Vendor splits invoices into amounts just below approval threshold to avoid committee review. Detected via amount clustering analysis.",
        example: "Prism Infra: 12 invoices at \u20B94.85L-\u20B94.99L over 45 days",
      },
      {
        id: "PL-002",
        name: "Bank Account Velocity",
        module: "p2p",
        discovered: "2024-09-04",
        detections: 23,
        description:
          "Multiple vendor bank account changes within short window, often before payment runs. Indicates account hijacking or control transfer.",
        example: "3 changes in 6 months \u2014 Prism Infra cooperative bank rotation",
      },
      {
        id: "PL-003",
        name: "Father-Son Auditor COI",
        module: "insurance",
        discovered: "2024-10-15",
        detections: 8,
        description:
          "Director's family member empaneled as external auditor approves materially higher % of claims than other auditors. Statistical signature detection.",
        example: "MedAudit: 94% approval rate vs 71% peer average",
      },
      {
        id: "PL-004",
        name: "Phantom Hospital Templates",
        module: "insurance",
        discovered: "2024-11-02",
        detections: 14,
        description:
          "Multiple 'hospitals' submitting billing templates with >95% structural similarity. Created from same source. Often residential addresses.",
        example: "City Care Nashik + MedPlus Pune: 96.8% template match",
      },
      {
        id: "PL-005",
        name: "DSA Velocity Pre-Fraud Signature",
        module: "loans",
        discovered: "2024-12-20",
        detections: 34,
        description:
          "Sudden spike to 4-7x normal application velocity from a DSA precedes systematic fraud by 6-8 weeks. Early warning model.",
        example: "QuickLend: 142 apps in 5 days vs 15-20/week normal",
      },
      {
        id: "PL-006",
        name: "Synthetic Borrower Clustering",
        module: "loans",
        discovered: "2025-01-08",
        detections: 19,
        description: "Multiple borrowers sharing addresses, mobile prefixes, identical bank patterns. Indicates fabricated identity ring.",
        example: "17 QuickLend borrowers / 3 shared addresses",
      },
      {
        id: "PL-007",
        name: "Personal Expense Masking",
        module: "tne",
        discovered: "2025-01-15",
        detections: 11,
        description: "Family vacations submitted as 'client entertainment'. Detected via boarding pass cross-check with claimed attendees.",
        example: "Arun Kapoor Maldives: 4 family on manifest, claimed as 3 clients",
      },
      {
        id: "PL-008",
        name: "Calendar-Free Client Meetings",
        module: "tne",
        discovered: "2025-02-02",
        detections: 67,
        description: "T&E claims for client meetings with no corresponding calendar entry, no CRM log, often weekend or holiday timing.",
        example: "14 dinner meetings for one employee \u2014 zero CRM logs",
      },
      {
        id: "PL-009",
        name: "Sequential Receipt Anti-Pattern",
        module: "tne",
        discovered: "2025-02-18",
        detections: 6,
        description:
          "Sequential receipt numbers from same vendor across long date spans \u2014 impossible for active business. Indicates pre-printed/fabricated receipts.",
        example: "Kapoor Kitchen: KK-0847 & KK-0848 issued 35 days apart",
      },
      {
        id: "PL-010",
        name: "e-Invoice QR Mismatch",
        module: "p2p",
        discovered: "2025-02-28",
        detections: 3,
        description:
          "Printed invoice value differs from QR code value (which is locked at GST portal generation). Indicates post-QR tampering.",
        example: "INV-9921: QR \u20B92.10 Cr vs printed \u20B93.50 Cr (66.7% inflation)",
      },
      {
        id: "PL-011",
        name: "Same-Bill Cross-Employee Submission",
        module: "tne",
        discovered: "2025-03-04",
        detections: 4,
        description: "Identical restaurant bill (same number, items, total) submitted by multiple employees claiming independent meetings.",
        example: "Bukhara BKH-2025-04821: claimed by Kapoor + Nair, 6 days apart",
      },
      {
        id: "PL-012",
        name: "Same-Template Competitive Bidding",
        module: "p2p",
        discovered: "2025-03-08",
        detections: 7,
        description:
          "'Competing' quotations show >90% structural similarity \u2014 same Word installation, same fonts, same T&C wording. Fake competition.",
        example: "Prism Infra + SM Holdings: 94.3% template match, 23 min apart",
      },
    ];

/** original: W1 */
export const CALIBRATIONS: any = [
      {
        rule: "Invoice Splitting",
        from: "\u20B95,00,000",
        to: "\u20B94,80,000",
        reason: "3 evasion cases at \u20B94.85-4.92L",
        date: "Feb 2025",
        beforeAcc: 91.2,
        afterAcc: 96.4,
        beforeFP: 7.8,
        afterFP: 2.1,
      },
      {
        rule: "Hotel Rate Variance",
        from: "2x rate",
        to: "1.8x rate",
        reason: "4 reviewer overrides at 1.9x",
        date: "Jan 2025",
        beforeAcc: 84.6,
        afterAcc: 93.2,
        beforeFP: 9.2,
        afterFP: 3.8,
      },
      {
        rule: "DSA Velocity",
        from: "25/week",
        to: "18/week",
        reason: "QuickLend operated at 20-22 before spike",
        date: "Mar 2025",
        beforeAcc: 87.4,
        afterAcc: 95.4,
        beforeFP: 6.8,
        afterFP: 2.8,
      },
      {
        rule: "Claim Settlement",
        from: "4 hours",
        to: "2 hours",
        reason: "TPA fraud used 2-3hr window",
        date: "Feb 2025",
        beforeAcc: 79.1,
        afterAcc: 88.6,
        beforeFP: 11.4,
        afterFP: 7.2,
      },
      {
        rule: "Mileage Limit",
        from: "500 km",
        to: "420 km",
        reason: "GPS showed 80km padding norm",
        date: "Dec 2024",
        beforeAcc: 92.1,
        afterAcc: 97.6,
        beforeFP: 5.4,
        afterFP: 1.2,
      },
    ];

/** original: Pe */
export const FORENSICS_STATS: any = {
      scanned: 48273,
      duplicates: 142,
      forgeries: 38,
      tampering: 67,
      qrMismatches: 14,
      similar: 89,
      hashChecks: 48273,
      ocrChecks: 31204,
      metadataChecks: 48273,
      qrChecks: 9821,
      fontChecks: 12048,
    };

/** original: $1 */
export const FORENSIC_FINDINGS: any = [
      {
        id: "DF-R-001",
        time: "32 min ago",
        module: "p2p",
        entity: "ALI",
        type: "QR_MISMATCH",
        doc: "INV-9921 \u2014 Prism Infra advance",
        finding: "e-Invoice QR \u20B92.10 Cr vs printed \u20B93.50 Cr (66.7% inflation post-QR generation)",
        severity: "Critical",
      },
      {
        id: "DF-R-002",
        time: "1 hr ago",
        module: "tne",
        entity: "AWM",
        type: "DUPLICATE",
        doc: "Bukhara bill BKH-2025-04821",
        finding: "Same restaurant bill submitted by Kapoor (ABWM) and Nair (ABSLI) \u2014 identical bill #, items, total \u20B95,420",
        severity: "Critical",
      },
      {
        id: "DF-R-003",
        time: "2 hrs ago",
        module: "tne",
        entity: "AWM",
        type: "DUPLICATE",
        doc: "Leela Palace folio LP-2025-FEB-08421",
        finding:
          "Same hotel folio claimed by 2 employees (Kapoor 20-Feb, Reddy 05-Mar). \u20B91.13L paid twice. Guest name = Kapoor on both.",
        severity: "Critical",
      },
      {
        id: "DF-R-004",
        time: "3 hrs ago",
        module: "p2p",
        entity: "ALI",
        type: "DUPLICATE",
        doc: "INV-9847 vs INV-9832",
        finding:
          "99.1% structural match. Only invoice number changed (9832\u21929847). All line items, HSN, totals identical. \u20B918.6L blocked.",
        severity: "Critical",
      },
      {
        id: "DF-R-005",
        time: "5 hrs ago",
        module: "p2p",
        entity: "ALI",
        type: "SIMILAR",
        doc: "Prism vs SM Holdings quotations",
        finding: "94.3% structural similarity. Same Word installation, same fonts, same T&C. Fake competitive bidding \u2014 both shells.",
        severity: "High",
      },
      {
        id: "DF-R-006",
        time: "6 hrs ago",
        module: "loans",
        entity: "AFL",
        type: "FORGED",
        doc: "Salary slip \u2014 Shri Ram Enterprises",
        finding: "Phantom employer. MCA: no CIN match. PAN format invalid. Address = vacant plot. Created in Canva.",
        severity: "Critical",
      },
      {
        id: "DF-R-007",
        time: "7 hrs ago",
        module: "loans",
        entity: "AFL",
        type: "FORGED",
        doc: "ITR-RameshKumar AY24-25",
        finding: "ITR \u20B910.2L from phantom employer; 26AS shows \u20B92.4L from different employer. 4.25x income inflation.",
        severity: "Critical",
      },
      {
        id: "DF-R-008",
        time: "8 hrs ago",
        module: "insurance",
        entity: "AHI",
        type: "FORGED",
        doc: "City Care Nashik discharge summary",
        finding: "Address = 2-story residential. No HPKR registration. EXIF GPS = TPA director's home office.",
        severity: "Critical",
      },
      {
        id: "DF-R-009",
        time: "9 hrs ago",
        module: "p2p",
        entity: "AHF",
        type: "TAMPERED",
        doc: "PO-48291 split post-approval",
        finding: "Original \u20B99.98L (above \u20B95L threshold). Re-exported at 23:47 split into PO-48291+48292 (both <\u20B95L).",
        severity: "High",
      },
      {
        id: "DF-R-010",
        time: "11 hrs ago",
        module: "insurance",
        entity: "AHI",
        type: "SIMILAR",
        doc: "City Care vs MedPlus billing templates",
        finding: "96.8% structural match. Same Word installation, identical XML/styles. Both phantom.",
        severity: "High",
      },
    ];

