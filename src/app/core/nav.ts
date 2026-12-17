export interface NavItem {
  id: string; // original screen id
  path: string;
  label: string;
  icon: string; // Material Symbols Rounded
  color: string;
  hint: string;
}
export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Every screen in the app. Order and grouping drive the sidebar. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Command',
    items: [
      { id: 'i360', path: 'integrity-360', label: 'Integrity 360', icon: 'language', color: '#007aff', hint: 'One screen for the Head of IA' },
      { id: 'insights', path: 'insights', label: 'Insights', icon: 'insights', color: '#2a9d4b', hint: 'Entity RAG ratings and timelines' },
      { id: 'decision', path: 'decision-matrix', label: 'Decision Matrix', icon: 'rule', color: '#af52de', hint: 'How Sentinel scores and decides' },
      { id: 'chatbot', path: 'chatbot', label: 'Chatbot', icon: 'forum', color: '#f2711c', hint: 'Answers with sources' },
    ],
  },
  {
    label: 'Operate',
    items: [
      { id: 'monitor', path: 'monitor', label: 'Live Monitor', icon: 'monitor_heart', color: '#007aff', hint: 'Always-on screening of every event' },
      { id: 'command', path: 'triage', label: 'Triage', icon: 'troubleshoot', color: '#5856d6', hint: 'On-demand agentic casework' },
      { id: 'proactive', path: 'alerts', label: 'Alerts', icon: 'notifications_active', color: '#ff3b30', hint: 'Anomalies Sentinel found on its own' },
      { id: 'cases', path: 'cases', label: 'Cases', icon: 'work', color: '#f2711c', hint: 'Investigation workbench' },
      { id: 'warroom', path: 'war-room', label: 'War Room', icon: 'radar', color: '#ff3b30', hint: 'Real-time operations centre' },
    ],
  },
  {
    label: 'Investigate',
    items: [
      { id: 'predictive', path: 'predictive', label: 'Predictive', icon: 'query_stats', color: '#af52de', hint: '30/60/90-day risk forecast' },
      { id: 'forensics', path: 'doc-forensics', label: 'Doc Forensics', icon: 'document_scanner', color: '#f2711c', hint: 'Hash, OCR, metadata, GenAI forgery' },
      { id: 'emailfx', path: 'email-forensics', label: 'Email Forensics', icon: 'forward_to_inbox', color: '#ff2d55', hint: 'Communication intelligence' },
      { id: 'heatmap', path: 'entities', label: 'Entities', icon: 'domain', color: '#e88a00', hint: 'Group-wide entity risk heatmap' },
    ],
  },
  {
    label: 'Platform',
    items: [
      { id: 'neural', path: 'neural-map', label: 'Neural Map', icon: 'hub', color: '#30b0c7', hint: 'Integration cortex' },
      { id: 'intelligence', path: 'intelligence', label: 'Intelligence', icon: 'psychology', color: '#af52de', hint: 'The learning loop & engine metrics' },
      { id: 'fleet', path: 'agent-fleet', label: 'Agent Fleet', icon: 'smart_toy', color: '#2a9d4b', hint: 'Specialist agents & autonomy levels' },
      { id: 'agentmesh', path: 'agent-mesh', label: 'Agent Mesh', icon: 'lan', color: '#007aff', hint: 'Orchestration, live' },
      { id: 'doctrine', path: 'doctrine', label: 'Doctrine', icon: 'account_tree', color: '#8e8e93', hint: 'Rules → ML → Agents → Humans' },
    ],
  },
  {
    label: 'Report',
    items: [
      { id: 'regulatory', path: 'regdesk', label: 'RegDesk', icon: 'gavel', color: '#5856d6', hint: 'Detection to filing, automated' },
      { id: 'briefing', path: 'briefing', label: 'Briefing', icon: 'summarize', color: '#007aff', hint: 'Audit Committee pack' },
      { id: 'roi', path: 'roi', label: 'ROI', icon: 'savings', color: '#2a9d4b', hint: 'Value delivered' },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** Original screen id ("command", "neural" …) → route path. */
export function pathFor(id: string): string {
  return NAV_ITEMS.find((n) => n.id === id || n.path === id)?.path ?? 'monitor';
}
