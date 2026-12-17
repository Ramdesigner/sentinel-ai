import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G } from '../../../core/palette';
import { DOC_VIEWERS, docType, docsOf } from '../triage.lib';
import { TriDocModal } from './doc-modal.component';

/**
 * Shared clickable document rows (Documents tab + Summary "Document forensics").
 * Clicking a row opens the document in a popup viewer.
 */
@Component({
  selector: 'tri-doc-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, TriDocModal],
  template: `
    <div class="list">
      @for (d of docs(); track d.id; let i = $index) {
        @let t = dt(d.type);
        @let qr = d.type === 'QR_MISMATCH';
        <button class="doc sn-enter" [style.--i]="i" (click)="sel.set(i)">
          <span class="sn-avatar-icon sm" [style.--c]="t.c"><mat-icon>{{ t.icon }}</mat-icon></span>
          <span class="dm">
            <span class="dchips">
              <span class="sn-chip sn-chip--sm" [style.--c]="t.c">{{ t.label }}</span>
              <sn-severity [level]="d.severity" [small]="true" />
              <span class="sn-mono sn-faint sn-xs">{{ d.id }}</span>
              @if (viewer(d.id)) { <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon>photo_camera</mat-icon>Evidence</span> }
            </span>
            <span class="dfind sn-clamp-2">{{ d.finding }}</span>
            <span class="dmeth sn-mono sn-ellipsis">{{ d.docA.name }} vs {{ d.docB.name }} · {{ d.method }}</span>
          </span>
          <span class="dsim">
            <span class="sn-num dsv" [style.color]="t.c">{{ qr ? '≠' : d.similarity + '%' }}</span>
            <span class="dsl">{{ qr ? 'mismatch' : 'match' }}</span>
          </span>
          <mat-icon class="chev">chevron_right</mat-icon>
        </button>
      } @empty {
        <sn-empty icon="task" title="No document anomalies found." [color]="green" />
      }
    </div>
    @if (sel() !== null) {
      <tri-doc-modal [docs]="docs()" [index]="sel()!" (close)="sel.set(null)" (indexChange)="sel.set($event)" />
    }
  `,
  styles: `
    .list { display: flex; flex-direction: column; }
    .doc { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 8px; border: 0; border-top: 1px solid var(--sn-border); background: none;
      text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: 0; transition: background .15s; min-width: 0; }
    .doc:first-child { border-top: 0; }
    .doc:hover { background: var(--sn-surface-2); }
    .dm { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .dchips { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .dfind { font-size: 12.5px; color: var(--sn-text); line-height: 1.5; }
    .dmeth { font-size: 11px; color: var(--sn-text-3); }
    .dsim { flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
    .dsv { font-size: 17px; line-height: 1; }
    .dsl { font-size: 11px; color: var(--sn-text-3); }
    .chev { flex: none; color: var(--sn-text-3); font-size: 18px; width: 18px; height: 18px; }
  `,
})
export class TriDocList {
  docs = input<any[]>([]);
  sel = signal<number | null>(null);
  green = G.green;
  dt = docType;
  viewer = (id: string) => !!DOC_VIEWERS[id];

  constructor() {
    effect(() => { this.docs(); untracked(() => this.sel.set(null)); });
  }
}

/** Documents tab — Document Forensics (OCR + Hash + Metadata); each document opens in a popup viewer. */
@Component({
  selector: 'tri-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, TriDocList],
  template: `
    <div class="sn-card">
      <div class="sn-card__head hd">
        <span class="sn-avatar-icon sm" [style.--c]="orange"><mat-icon>document_scanner</mat-icon></span>
        <div class="ht">
          <div class="sn-card__title">Document forensics — OCR, hash and metadata analysis</div>
          <div class="by sn-mono">compiled by <b>DRISHTI</b> (Document forensics) · doc.phash+ela · incl. spawned genai.detect <mat-icon class="xs ok">check_circle</mat-icon></div>
        </div>
        <span class="sn-chip sn-chip--sm sn-chip--outline">{{ docs().length }} documents</span>
      </div>
      @if (docs().length) { <div class="hint"><mat-icon class="xs">touch_app</mat-icon>Click a document to open it in the viewer</div> }
      <tri-doc-list [docs]="docs()" />
    </div>
  `,
  styles: `
    .hd { align-items: center; gap: 10px; }
    .ht { flex: 1; min-width: 0; }
    .by { font-size: 10.5px; color: var(--sn-text-3); margin-top: 3px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .by b { color: var(--sn-text-2); font-weight: 600; } .ok { color: var(--g-green); }
    .hint { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--sn-text-3); margin: 2px 0 6px; }
  `,
})
export class TriDocs {
  it = input.required<any>();
  orange = G.orange;
  docs = computed(() => docsOf(this.it()));
}
