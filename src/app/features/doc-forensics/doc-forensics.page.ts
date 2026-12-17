import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { gaugeOption } from '../../shared/charts/chart';
import { G, MODULES } from '../../core/palette';
import { ENTITIES, FORENSIC_FINDINGS, FORENSICS_STATS } from '../../data/sentinel.data';
import { GENAI_FORGERIES } from './doc-forensics.data';

const FORGED = '#c5221f';

/** Finding type → colour / Material icon (original used emoji). */
const TYPE: Record<string, { c: string; icon: string }> = {
  DUPLICATE: { c: G.red, icon: 'content_copy' },
  FORGED: { c: FORGED, icon: 'gpp_bad' },
  TAMPERED: { c: G.orange, icon: 'edit_document' },
  QR_MISMATCH: { c: G.amber, icon: 'qr_code_2' },
  SIMILAR: { c: G.purple, icon: 'difference' },
};

/** Which forensic method catches each finding type (plain-language). */
const METHOD: Record<string, string> = {
  DUPLICATE: 'Hash / pixel compare',
  FORGED: 'Font, layout and metadata forensics',
  TAMPERED: 'Metadata forensics',
  QR_MISMATCH: 'QR-code validation',
  SIMILAR: 'OCR + text diff',
};

/** Recommended next step per finding type. */
const TYPE_ACTION: Record<string, { t: string; p: string; icon: string; c: string }> = {
  DUPLICATE: { t: 'Block the duplicate payment', p: 'Hold the later submission and recover anything already paid twice.', icon: 'block', c: G.red },
  FORGED: { t: 'Reject and escalate to investigation', p: 'Do not process the document. Open a case and request originals verified at source.', icon: 'gavel', c: G.red },
  TAMPERED: { t: 'Request the original document', p: 'Compare the original export with the submitted version before approving.', icon: 'find_in_page', c: G.orange },
  QR_MISMATCH: { t: 'Hold payment and verify on the GST portal', p: 'The amount printed does not match the signed e-invoice QR. Pay only the verified value.', icon: 'qr_code_scanner', c: G.orange },
  SIMILAR: { t: 'Investigate the bidders for collusion', p: 'Near-identical templates suggest the documents came from one source. Re-run the tender.', icon: 'manage_search', c: G.amber },
};

/** Plain-language document type from its title. */
function docType(doc: string): string {
  const d = doc.toLowerCase();
  if (d.includes('salary slip')) return 'Salary slip';
  if (d.includes('discharge')) return 'Discharge summary';
  if (d.includes('rent agreement')) return 'Rent agreement';
  if (d.includes('template')) return 'Billing template';
  if (d.includes('quotation')) return 'Quotation';
  if (d.includes('folio')) return 'Hotel folio';
  if (d.includes('bill')) return 'Restaurant bill';
  if (d.startsWith('itr')) return 'Income tax return';
  if (d.startsWith('po-')) return 'Purchase order';
  if (d.startsWith('inv-')) return 'Invoice';
  return 'Document';
}

/** One shape for both popups (GenAI card or live-feed finding). */
export interface DocDetail {
  kind: 'genai' | 'finding';
  id: string;
  doc: string;
  docType: string;
  module: string;
  entity: string;
  entityName: string;
  prob: number;
  probLabel: string;
  probNote: string;
  chip: string;
  chipColor: string;
  severity?: string;
  time?: string;
  method: string;
  evidence: string[];
  action: { t: string; p: string; icon: string; c: string };
}

/** Document Forensics — original: `e === "forensics"` view inside `gc`. */
@Component({
  selector: 'sn-doc-forensics-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  templateUrl: './doc-forensics.page.html',
  styleUrl: './doc-forensics.page.scss',
})
export class DocForensicsPage {
  readonly G = G;
  readonly s: any = FORENSICS_STATS;
  readonly findings: any[] = FORENSIC_FINDINGS;
  readonly genai = GENAI_FORGERIES;

  readonly kpis = [
    { l: 'Documents scanned', v: this.s.scanned, c: G.blue, icon: 'document_scanner' },
    { l: 'Duplicates', v: this.s.duplicates, c: G.red, icon: 'content_copy' },
    { l: 'Forgeries', v: this.s.forgeries, c: FORGED, icon: 'gpp_bad' },
    { l: 'Tampering', v: this.s.tampering, c: G.orange, icon: 'edit_document' },
  ];

  // ── Live feed: findings stream in one by one ──────────────────────────────
  readonly shown = signal(0);
  readonly streaming = computed(() => this.shown() < this.findings.length);
  readonly feed = computed(() => this.findings.slice(0, this.shown()));

  // ── GenAI deep-scan: cycles which card is "under the scanner" ─────────────
  readonly scanning = signal(0);

  constructor() {
    const feedTimer = setInterval(() => {
      if (this.shown() >= this.findings.length) clearInterval(feedTimer);
      else this.shown.update((n) => n + 1);
    }, 380);
    const scanTimer = setInterval(() => this.scanning.update((i) => (i + 1) % this.genai.length), 2600);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(feedTimer);
      clearInterval(scanTimer);
    });
  }

  // ── Detail popup ───────────────────────────────────────────────────────────
  /** Open popup: which list it came from and the index within it. */
  readonly selRef = signal<{ kind: 'genai' | 'finding'; i: number } | null>(null);
  readonly detail = computed<DocDetail | null>(() => {
    const r = this.selRef();
    if (!r) return null;
    return r.kind === 'genai' ? this.genaiDetail(r.i) : this.findingDetail(r.i);
  });
  readonly selCount = computed(() => (this.selRef()?.kind === 'genai' ? this.genai.length : this.feed().length));
  readonly detailGauge = computed(() => {
    const d = this.detail();
    return d ? gaugeOption(d.prob, this.probColor(d.prob), { suffix: '%', width: 12, fontSize: 28 }) : null;
  });

  openGenai(i: number) { this.selRef.set({ kind: 'genai', i }); }
  openFinding(i: number) { this.selRef.set({ kind: 'finding', i }); }
  step(d: number) {
    const r = this.selRef();
    if (!r) return;
    const i = r.i + d;
    if (i >= 0 && i < this.selCount()) this.selRef.set({ ...r, i });
  }

  private entityName(id: string) {
    return (ENTITIES as any[]).find((e) => e.id === id)?.name ?? id;
  }

  private genaiDetail(i: number): DocDetail {
    const d = this.genai[i];
    const action =
      d.prob > 90
        ? { t: 'Reject and escalate to investigation', p: 'The document is almost certainly AI-generated. Do not process it; open a case and request originals verified at source.', icon: 'gavel', c: G.red }
        : d.prob > 80
          ? { t: 'Request originals and verify at source', p: 'Strong synthetic signals. Hold processing until the issuer confirms the document.', icon: 'find_in_page', c: G.orange }
          : { t: 'Send for manual review', p: 'Some synthetic signals. A reviewer should check the document before it is used.', icon: 'visibility', c: G.amber };
    return {
      kind: 'genai', id: d.id, doc: d.doc, docType: docType(d.doc), module: d.module,
      entity: d.entity, entityName: this.entityName(d.entity),
      prob: d.prob, probLabel: 'Synthetic probability', probNote: 'Likelihood the document was made by generative AI',
      chip: d.verdict, chipColor: this.probColor(d.prob),
      method: 'Diffusion fingerprints · LLM perplexity · synthetic texture analysis',
      evidence: d.tells, action,
    };
  }

  private findingDetail(i: number): DocDetail {
    const f = this.feed()[i];
    const ty = this.type(f.type);
    // Confidence: a match % quoted in the finding if there is one, else by severity.
    const m = /(\d+(?:\.\d+)?)% (?:structural|document)/.exec(f.finding);
    const prob = m ? +m[1] : f.severity === 'Critical' ? 95 : f.severity === 'High' ? 85 : 70;
    const evidence = String(f.finding)
      .split(/(?<=\.)\s+|\s+—\s+/)
      .map((x: string) => x.trim().replace(/\.$/, ''))
      .filter(Boolean);
    return {
      kind: 'finding', id: f.id, doc: f.doc, docType: docType(f.doc), module: f.module,
      entity: f.entity, entityName: this.entityName(f.entity),
      prob, probLabel: 'Detection confidence', probNote: m ? 'Structural match measured by the engine' : `Based on ${f.severity.toLowerCase()} severity`,
      chip: f.type.replace('_', ' '), chipColor: ty.c, severity: f.severity, time: f.time,
      method: METHOD[f.type] ?? 'Document forensics',
      evidence, action: TYPE_ACTION[f.type] ?? { t: 'Send for manual review', p: 'A reviewer should check the document.', icon: 'visibility', c: G.amber },
    };
  }

  moduleName(k: string) { return MODULES[k]?.name ?? k; }

  type(t: string) { return TYPE[t] ?? { c: G.indigo, icon: 'description' }; }
  probColor(p: number) { return p > 90 ? G.red : p > 80 ? G.orange : G.amber; }
}
