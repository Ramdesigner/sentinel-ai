import { TriageIntent, UiState } from '../../core/ui-state.service';

/** Open a case in Triage; the module is read from the case id (SEN-P2P-…, SEN-TNE-…). */
export function openCase(ui: UiState, caseId: string) {
  const module: TriageIntent['module'] = caseId.includes('-TNE-') ? 'tne'
    : caseId.includes('-LN-') ? 'loans'
    : caseId.includes('-INS-') ? 'insurance'
    : 'p2p';
  ui.openTriage({ module, index: 0, caseId, autoRun: true });
}
