/**
 * Plain-language guide for every screen: what it is for, how to read it, what you can do.
 * Shown as a dismissible strip at the top of each page and from the "Guide" button.
 */
export interface PageGuide {
  /** One sentence: what this page is for, in plain words. */
  what: string;
  /** How to read the main visuals. */
  read: string[];
  /** What the user can do here. */
  act: string[];
}

export const PAGE_GUIDES: Record<string, PageGuide> = {
  'integrity-360': {
    what: 'One screen for the Head of Internal Audit: where the risk is, by module, company and person — and what to do about it.',
    read: ['Top tiles: today’s totals.', 'Risk by module, then the 10-company heatmap: click either to filter the list of risky parties.', 'The register lists employees, vendors, agents and customers with a score and Sentinel’s view (Proceed, Field work or No case).'],
    act: ['Click any name to open its case in Triage and run it.', 'Open the Audit Committee pack or the War room.'],
  },
  insights: {
    what: 'A red / amber / green rating for every person or company in an active case, and the story of what happened when.',
    read: ['Each row shows the rating, score and what drives it.', 'Click a row to see its timeline of events.', 'Personal identifiers are masked unless you reveal them (this is logged).'],
    act: ['Switch between vendors, employees and customers / agents.', 'Open the case in Triage.'],
  },
  'decision-matrix': {
    what: 'How Sentinel turns evidence into a score and a recommendation. A person always makes the final call.',
    read: ['The grid combines risk level (rows) with how well the evidence is verified (columns).', 'The sample case shows its score and which cell it lands in.', 'Sliders are a sandbox: changes would need audit approval.'],
    act: ['Move the weights and thresholds and watch the sample case move.', 'Open the sample case or a scheme’s live case.'],
  },
  chatbot: {
    what: 'Ask questions about cases in plain language. Every sentence of an answer cites where it came from.',
    read: ['Blue references link to a source; the panel on the right lists them.', 'If there is no source, it says it does not know.'],
    act: ['Pick a suggested question or type your own.', 'Click a reference to see the source.'],
  },
  monitor: {
    what: 'Every spend event (invoices, claims, loans, expenses) is checked automatically, around the clock. This page shows that flow live.',
    read: [
      'Each new event enters on the left and is checked by the specialist agents in the middle.',
      'It then lands in one of three lanes: Green = cleared automatically, Amber = needs your decision, Red = blocked.',
    ],
    act: ['Filter by module (P2P, T&E, Loans, Claims): the employee lens and the three lanes then show that module only.', 'Open the Warranty tab to watch six agents scan 212 dealer warranty claims and open case files.', 'Open an Amber item to decide it, or jump to On-demand triage.'],
  },
  triage: {
    what: 'Pick one flagged vendor, employee or borrower and let the agents investigate it for you, end to end.',
    read: [
      'Left: flagged cases, ranked by risk score (0–100, higher = riskier).',
      'Right: the selected case. The progress bar shows each step: rules → agents → evidence → verdict.',
      'When it finishes, the Summary tab shows the verdict; the other tabs hold the evidence.',
    ],
    act: ['Select a case and press Run investigation.', 'Click any finding, document or email to open it in a side panel.', 'Use Ask to question the case, or Agent activity to see what each agent did.'],
  },
  alerts: {
    what: 'Problems Sentinel found on its own, without anyone asking: new risks, matching patterns and outside signals.',
    read: ['Alerts are listed newest first, coloured by severity (Critical, High, Medium, Info).', 'The panels on the right summarise alerts by severity, module and entity.'],
    act: ['Acknowledge an alert once seen.', 'Send it to Triage for a full investigation, or open the related case.'],
  },
  cases: {
    what: 'Every open investigation in one place, with its owner, status, exposure and deadline.',
    read: ['Each row is one case. The SLA bar shows how much of the allowed time has been used.', 'Click a row to see the full action log.'],
    act: ['Filter by status.', 'Click a slice of the status chart to filter the table.'],
  },
  'war-room': {
    what: 'A live overview for the operations team: today’s alerts, module health and the risk level of every entity.',
    read: ['Top tiles: today’s totals.', 'Live feed: newest events as they happen.', 'Entity risk pulse: one bar per group company; red is above 70.'],
    act: ['Use it on a big screen during reviews and incidents.'],
  },
  predictive: {
    what: 'Who is likely to become risky next. Risk scores are forecast 30, 60 and 90 days ahead.',
    read: [
      'Each row is a vendor. Now / 30D / 60D / 90D are its risk scores today and in the future (0–100).',
      'Above 75 is critical, above 50 is elevated.',
      'Click a row to see the forecast chart, the warning signals and the recommended action.',
    ],
    act: ['Switch tabs for the employee heatmap, early-warning radar and newly discovered fraud patterns.'],
  },
  'doc-forensics': {
    what: 'Checks every document (invoices, payslips, bills) for duplicates, tampering, fake QR codes and AI-generated forgeries.',
    read: ['Top tiles: totals found so far.', 'Forgery cards: the dial shows how likely the document is AI-generated.', 'Live feed: newest findings with severity and module.'],
    act: ['Scan the newest findings and open the riskiest documents in Triage.'],
  },
  'email-forensics': {
    what: 'Reads communication patterns to find intent, e.g. someone asking to “delete” messages or “keep each bill under ₹5L”.',
    read: ['Each alert card shows who wrote to whom, the risky phrase (highlighted) and the type of intent.', 'Live stream: emails being screened right now (metadata only).'],
    act: ['Press Investigate to open a full investigation, or Triage to send it to the queue.', 'Switch to On-demand to search mailboxes yourself.'],
  },
  entities: {
    what: 'The risk level of each of the 10 group companies, side by side.',
    read: ['Each tile is one company. The score is average risk (0–100) with a coloured bar.', 'Below: how each company’s alerts split into critical, under review and auto-closed.'],
    act: ['Sort by group order, riskiest first or most alerts.', 'Click a bar to highlight that company.'],
  },
  'neural-map': {
    what: 'A map of every outside system Sentinel checks against: tax, credit bureaus, sanctions lists, banking and more.',
    read: ['The centre is the Sentinel cortex. The four hubs are the modules (P2P, T&E, Loans, Claims).', 'Each dot around a hub is one external data source it uses.'],
    act: ['Click a module to focus on it.', 'Hover a dot to see what that source checks.'],
  },
  intelligence: {
    what: 'How Sentinel gets better over time: human verdicts teach the models, and new rules are tested before they go live.',
    read: ['The learning loop shows each step from detection to a shipped rule.', 'The rules table shows which agent owns each rule and how its precision is changing.'],
    act: ['Open Engine metrics for the full rule grid, A/B tests and calibration charts.'],
  },
  'agent-fleet': {
    what: 'The team of AI agents: what each one does, the tools it may use and how much freedom it has.',
    read: ['L4 = acts on its own within policy, L3 = a human reviews later, L2 = only recommends.', 'Each card shows the agent’s job, tools, model and today’s activity.'],
    act: ['Click an autonomy level to filter the cards.', 'Click a description to read it in full.'],
  },
  'agent-mesh': {
    what: 'Watch the agents work one real case together, step by step.',
    read: ['The orchestrator (SUTRADHAR) plans the work and sends tasks to specialists in waves.', 'Lines show who is working, who has reported back and who is waiting.'],
    act: ['Press Replay to watch it again from the start.'],
  },
  doctrine: {
    what: 'The operating rules of the platform: what rules decide, what ML ranks, what agents investigate and what only humans may do.',
    read: ['Read top to bottom: Rules → ML → Agents → Humans.', 'The right side lists the hard limits (what agents may never do) and the exceptions.'],
    act: ['Use it to explain to auditors why the system is safe.'],
  },
  regdesk: {
    what: 'Regulatory filings drafted automatically from closed cases, waiting for a human to sign.',
    read: ['Left: the filing queue with due dates.', 'Right: a preview of the selected draft.'],
    act: ['Select a filing, review the draft, then Edit or Approve & route for signature.'],
  },
  briefing: {
    what: 'A ready-to-share summary for the Audit Committee, compiled from live data.',
    read: ['Sections: period summary, top critical alerts, learning progress and the investigation pipeline.'],
    act: ['Press Export PDF to download or print it.'],
  },
  roi: {
    what: 'The value Sentinel has delivered: fraud found, money recovered, penalties avoided and time saved.',
    read: ['Top tiles: totals to date.', 'Monthly trend: fraud detected (bars) and recovered (line), in ₹ crore.', 'Productivity: cases a reviewer closes per day, before vs with Sentinel.'],
    act: ['Use it in budget and board conversations.'],
  },
};
