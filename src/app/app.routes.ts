import { Routes } from '@angular/router';

/** One lazy route per screen. Paths match core/nav.ts. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'integrity-360' },
  { path: 'integrity-360', title: 'Integrity 360 · Sentinel AI', loadComponent: () => import('./features/integrity-360/integrity-360.page').then((m) => m.Integrity360Page) },
  { path: 'decision-matrix', title: 'Decision Matrix · Sentinel AI', loadComponent: () => import('./features/decision-matrix/decision-matrix.page').then((m) => m.DecisionMatrixPage) },
  { path: 'chatbot', title: 'Chatbot · Sentinel AI', loadComponent: () => import('./features/chatbot/chatbot.page').then((m) => m.ChatbotPage) },
  { path: 'insights', title: 'Insights · Sentinel AI', loadComponent: () => import('./features/insights/insights.page').then((m) => m.InsightsPage) },
  { path: 'monitor', title: 'Live Monitor · Sentinel AI', loadComponent: () => import('./features/monitor/monitor.page').then((m) => m.MonitorPage) },
  { path: 'triage', title: 'Triage · Sentinel AI', loadComponent: () => import('./features/triage/triage.page').then((m) => m.TriagePage) },
  { path: 'predictive', title: 'Predictive · Sentinel AI', loadComponent: () => import('./features/predictive/predictive.page').then((m) => m.PredictivePage) },
  { path: 'alerts', title: 'Alerts · Sentinel AI', loadComponent: () => import('./features/alerts/alerts.page').then((m) => m.AlertsPage) },
  { path: 'cases', title: 'Cases · Sentinel AI', loadComponent: () => import('./features/cases/cases.page').then((m) => m.CasesPage) },
  { path: 'doc-forensics', title: 'Doc Forensics · Sentinel AI', loadComponent: () => import('./features/doc-forensics/doc-forensics.page').then((m) => m.DocForensicsPage) },
  { path: 'email-forensics', title: 'Email Forensics · Sentinel AI', loadComponent: () => import('./features/email-forensics/email-forensics.page').then((m) => m.EmailForensicsPage) },
  { path: 'neural-map', title: 'Neural Map · Sentinel AI', loadComponent: () => import('./features/neural-map/neural-map.page').then((m) => m.NeuralMapPage) },
  { path: 'entities', title: 'Entities · Sentinel AI', loadComponent: () => import('./features/entities/entities.page').then((m) => m.EntitiesPage) },
  { path: 'intelligence', title: 'Intelligence · Sentinel AI', loadComponent: () => import('./features/intelligence/intelligence.page').then((m) => m.IntelligencePage) },
  { path: 'agent-fleet', title: 'Agent Fleet · Sentinel AI', loadComponent: () => import('./features/agent-fleet/agent-fleet.page').then((m) => m.AgentFleetPage) },
  { path: 'agent-mesh', title: 'Agent Mesh · Sentinel AI', loadComponent: () => import('./features/agent-mesh/agent-mesh.page').then((m) => m.AgentMeshPage) },
  { path: 'doctrine', title: 'Doctrine · Sentinel AI', loadComponent: () => import('./features/doctrine/doctrine.page').then((m) => m.DoctrinePage) },
  { path: 'regdesk', title: 'RegDesk · Sentinel AI', loadComponent: () => import('./features/regdesk/regdesk.page').then((m) => m.RegdeskPage) },
  { path: 'war-room', title: 'War Room · Sentinel AI', loadComponent: () => import('./features/war-room/war-room.page').then((m) => m.WarRoomPage) },
  { path: 'briefing', title: 'Briefing · Sentinel AI', loadComponent: () => import('./features/briefing/briefing.page').then((m) => m.BriefingPage) },
  { path: 'roi', title: 'ROI · Sentinel AI', loadComponent: () => import('./features/roi/roi.page').then((m) => m.RoiPage) },
  { path: '**', redirectTo: 'integrity-360' },
];
