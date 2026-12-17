/** Present-mode story (original `ya`). `view` is the original screen id. */
export const TOUR_STEPS = [
  {
    view: 'i360', k: '00', icon: 'language',
    title: 'Integrity 360 — One Screen for the Head of IA',
    cap: 'Risk by module, by legal entity and by party: employees, vendors, agents and customers. Click any name and Sentinel opens that case in Triage and runs it.',
  },
  {
    view: 'decision', k: '0A', icon: 'rule',
    title: 'Decision Matrix — how Sentinel scores and decides',
    cap: 'Score 0–100 → High / Medium / Low → one of three decisions. Move the weighting sliders and the sample case moves across the matrix. Every point traces to a verifiable source.',
  },
  {
    view: 'chatbot', k: '0B', icon: 'forum',
    title: 'Chatbot — answers with sources',
    cap: 'Ask in plain language; every sentence carries a clickable reference to an exhibit, ledger entry, registry check or Purview alert. No source, no answer.',
  },
  {
    view: 'insights', k: '0C', icon: 'insights',
    title: 'Insights — entity RAG and timelines',
    cap: 'Red / amber / green per vendor, employee and agent, what drives each score, and the full timeline across modules — one click to the case.',
  },
  {
    view: 'proactive', k: '01', icon: 'bedtime',
    title: '06:12 AM — While You Slept',
    cap: 'Nobody has logged in yet. Sentinel has already flagged a shell-network vendor entering onboarding at ALI — and a blocked DSA re-applying under a new name at AHF.',
  },
  {
    view: 'command', k: '02', icon: 'troubleshoot',
    title: 'Agentic Triage — Employee Fraud First',
    cap: 'Each module opens on an employee-led case (P2P legal panel, T&E approver, Loans credit manager, Insurance claims manager). Hit RUN, then read the Employee Lens: vendor, agent and employee roles, and the unprotected bank and tax statements found in email that link payments to the employee’s family. Ten specialized agents investigate in parallel — registries, emails, calendars, documents — raw alert to closed narrative in under 5 minutes.',
  },
  {
    view: 'agentmesh', k: '03', icon: 'lan',
    title: 'The Agent Mesh — Orchestration, Live',
    cap: 'SUTRADHAR — the orchestrator — decomposes the alert and dispatches ten named agents in parallel: NIYAM, KHATA, RISHTA, DRISHTI… They talk on the bus, spawn tasks mid-run, and every alert exits through a lane.',
  },
  {
    view: 'forensics', k: '04', icon: 'document_scanner',
    title: 'Document Forensics + GenAI Detection',
    cap: '48,273 documents scanned. Tampered POs, cloned invoices, QR mismatches — and AI-generated forgeries caught by their own synthetic fingerprints.',
  },
  {
    view: 'neural', k: '05', icon: 'hub',
    title: 'The Neural Map',
    cap: '~30 enterprise systems, 40 pipeline stages, 4 fraud domains — one integrity brain. A vendor flagged anywhere is checked everywhere, instantly.',
  },
  {
    view: 'predictive', k: '06', icon: 'query_stats',
    title: 'Prevention, Not Detection',
    cap: '90-day risk trajectories per vendor, DSA and TPA. Sentinel recommends blocking Apex Building Materials before the first rupee is ever lost.',
  },
  {
    view: 'regulatory', k: '07', icon: 'gavel',
    title: 'From Detection to Filing',
    cap: 'Sec 143(12), RBI FMR-1, IRDAI returns, Audit Committee packs — drafted by AI in under a minute, signed by humans, filed on time. 100% on-time rate.',
  },
  {
    view: 'roi', k: '08', icon: 'savings',
    title: 'The Number That Matters',
    cap: '₹52.4 Cr detected. ₹14.8 Cr recovery initiated. 97.2% auto-disposition accuracy. 2,080 reviewer hours returned to the business. In five months.',
  },
];

/** Ask Sentinel preset questions & answers (original `rc`). */
export const ASK_QA = [
  {
    q: 'What is our single biggest exposure right now?', icon: 'trending_up',
    a: 'Your largest open exposure is the Nagpur LAP Cluster at Apex Housing Finance — ₹22.8 Cr in connected-borrower disbursements, risk score 74 and projected to reach 89 within 90 days on valuation-inflation signals. I recommend suspending further disbursement pending independent revaluation. Second-largest: the QuickLend DSA ring at AFL — ₹14.2 Cr with NPA migration now at 34.1% and accelerating overnight.',
  },
  {
    q: 'What changed while we slept?', icon: 'bedtime',
    a: 'Seven signals since 21:30 yesterday. Two are critical: (1) a new vendor at ALI shares its registered address and a director with the Prism shell network — onboarding hold recommended; (2) the DSA blocked in Feb 2025 has re-applied at AHF under a new entity name — same promoter DIN, same Lucknow address. Also: IRDAI published a show-cause notice against MedAssure TPA (₹72 Cr FY25 exposure at AHI), and I auto-calibrated the invoice-splitting threshold, retroactively flagging 2 historical cases.',
  },
  {
    q: 'Are the Malhotra-linked entities fully contained?', icon: 'hub',
    a: 'Not yet. The network spans 4 known entities: Prism Infra Solutions (blocked), SM Holdings and Prism Logistics LLP (payment-frozen), and the new applicant Apex Building Materials — currently in the ALI onboarding queue with a hold recommendation pending. Common thread: registered address 14-B Malhotra Tower and director Anita Malhotra (DIN 09341276), sister-in-law of AFG procurement head Rajesh Malhotra. Cumulative exposure ₹4.2 Cr; recovery initiated on ₹0.9 Cr.',
  },
  {
    q: 'Draft the Audit Committee note for Prism Infra', icon: 'edit_note',
    a: "NOTE TO THE AUDIT COMMITTEE — Suspected vendor fraud, Prism Infra Solutions (V-4821). Sentinel AI identified systematic invoice splitting below the ₹5L approval threshold, a fabricated competitive-bid process (94.3% document similarity with related shell SM Holdings), and an undisclosed conflict of interest between the vendor's director and the Group procurement head. Quantified exposure: ₹2.8 Cr across 14 POs (FY25–26). Actions taken: vendor blocked, payments frozen, Sec 143(12) draft prepared for statutory auditor, disciplinary process initiated. Recovery of ₹0.9 Cr under negotiation. — Drafted by Sentinel · pending human sign-off.",
  },
];
