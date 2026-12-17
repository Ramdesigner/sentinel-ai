import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { SnModal } from '../../../shared/modal';
import { DonutSegment } from '../../../shared/charts/chart';
import { severityColor } from '../../../core/palette';
import { DOC_VIEWERS, PM_STYLES, docType } from '../triage.lib';
import { TriDocViewer } from './doc-viewer.component';

/** Popup document viewer: comparison, finding, method, metadata and the rendered visual evidence. */
@Component({
  selector: 'tri-doc-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal, TriDocViewer],
  template: `
    @if (d(); as d) {
      @let t = dt(d.type);
      @let qr = d.type === 'QR_MISMATCH';
      <sn-modal [open]="true" (close)="close.emit()" [icon]="t.icon" [color]="t.c" [title]="title()"
        [subtitle]="d.docA.name + ' vs ' + d.docB.name" [width]="1080">
        <div modal-badges>
          <span class="sn-chip sn-chip--sm" [style.--c]="t.c"><mat-icon>{{ t.icon }}</mat-icon>{{ t.label }}</span>
          <sn-severity [level]="d.severity" [small]="true" />
          <span class="sn-chip sn-chip--sm sn-chip--outline sn-mono">{{ d.id }}</span>
          @if (viewer()) { <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon>photo_camera</mat-icon>Visual evidence</span> }
        </div>

        <div class="pm-stats">
          <div class="pm-stat"><span class="pm-l">{{ qr ? 'Value check' : 'Similarity' }}</span><span class="pm-v" [style.color]="t.c">{{ qr ? '≠' : d.similarity + '%' }}</span><span class="pm-s">{{ qr ? 'printed vs QR-decoded value' : 'how alike the two files are' }}</span></div>
          <div class="pm-stat"><span class="pm-l">Severity</span><span class="pm-v" [style.color]="sev(d.severity)">{{ d.severity }}</span><span class="pm-s">impact on the case</span></div>
          <div class="pm-stat"><span class="pm-l">{{ qr ? 'Printed amount' : 'Document A amount' }}</span><span class="pm-v" [class.long]="d.docA.amount.length > 16">{{ d.docA.amount }}</span><span class="pm-s">{{ d.docA.date }}</span></div>
          <div class="pm-stat"><span class="pm-l">{{ qr ? 'QR-decoded amount' : 'Document B amount' }}</span><span class="pm-v" [class.long]="d.docB.amount.length > 16">{{ d.docB.amount }}</span><span class="pm-s">{{ d.docB.date }}</span></div>
        </div>

        <div class="pm-grid">
          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Side-by-side comparison</span></div>
            <div class="cmp">
              <div class="file">
                <div class="fi"><mat-icon>picture_as_pdf</mat-icon></div>
                <div class="fm">
                  <div class="sn-label">{{ qr ? 'Printed invoice' : 'Document A' }}</div>
                  <div class="fn">{{ d.docA.name }}</div>
                  <div class="fd sn-mono">{{ d.docA.date }} · {{ d.docA.amount }}</div>
                </div>
              </div>
              <div class="mid">
                <sn-donut [segments]="ring()" [size]="64" [thickness]="5" [centerValue]="qr ? '≠' : d.similarity + '%'" />
                <div class="sn-label">{{ qr ? 'Mismatch' : 'Match' }}</div>
              </div>
              <div class="file">
                <div class="fi"><mat-icon>{{ qr ? 'qr_code_2' : 'picture_as_pdf' }}</mat-icon></div>
                <div class="fm">
                  <div class="sn-label">{{ qr ? 'QR-decoded (GST IRP)' : 'Document B' }}</div>
                  <div class="fn">{{ d.docB.name }}</div>
                  <div class="fd sn-mono">{{ d.docB.date }} · {{ d.docB.amount }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Finding</span></div>
            <p class="pm-text">{{ d.finding }}</p>
            <div class="kv"><span class="sn-label">Detection method</span><span class="sn-mono v">{{ d.method }}</span></div>
            <div class="kv"><span class="sn-label">Metadata</span><span class="v">{{ d.preview.creator }} · {{ d.preview.size }}</span><span class="v red">{{ d.preview.metadata }}</span></div>
          </div>
        </div>

        @if (viewer()) {
          <div class="sn-card pm-card ev">
            <div class="sn-card__head"><span class="sn-card__title">Visual evidence</span><span class="sn-faint sn-xs">Red boxes mark the anomaly · amber boxes mark supporting detail</span></div>
            <tri-doc-viewer [docId]="d.id" [embedded]="true" />
          </div>
        }

        <div modal-footer>
          <button class="sn-btn" (click)="close.emit()">Close</button>
          <button class="sn-btn" [disabled]="index() <= 0" (click)="indexChange.emit(index() - 1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="index() >= docs().length - 1" (click)="indexChange.emit(index() + 1)">Next<mat-icon>chevron_right</mat-icon></button>
        </div>
      </sn-modal>
    }
  `,
  styles: PM_STYLES + `
    .pm-v.long { font-size: 14px; line-height: 1.4; }
    .cmp { display: grid; grid-template-columns: minmax(0, 1fr) 76px minmax(0, 1fr); gap: 10px; align-items: center; }
    .file { display: flex; gap: 10px; align-items: flex-start; padding: 10px; border-radius: 10px; background: var(--sn-surface-2); min-width: 0; }
    .fi { width: 28px; height: 34px; flex: none; border-radius: 3px 8px 3px 3px; display: grid; place-items: center; color: var(--sn-text-2); background: var(--sn-surface); border: 1px solid var(--sn-border); }
    .fi mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .fm { min-width: 0; }
    .fn { font-size: 12.5px; font-weight: 500; color: var(--sn-text); word-break: break-all; margin-top: 3px; }
    .fd { font-size: 11px; color: var(--sn-text-2); margin-top: 3px; }
    .mid { display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .kv { display: flex; flex-direction: column; gap: 3px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--sn-border); }
    .v { font-size: 12px; color: var(--sn-text-2); word-break: break-word; }
    .v.red { color: var(--g-red); }
    .ev { padding: 14px; }
    @media (max-width: 760px) { .cmp { grid-template-columns: 1fr; } }
  `,
})
export class TriDocModal {
  docs = input<any[]>([]);
  index = input(0);
  close = output<void>();
  indexChange = output<number>();

  dt = docType;
  sev = (s: string) => severityColor(s);
  d = computed(() => this.docs()[this.index()] ?? null);
  viewer = computed(() => !!DOC_VIEWERS[this.d()?.id]);
  title = computed(() => {
    const d = this.d();
    return d ? DOC_VIEWERS[d.id] ?? `${docType(d.type).label.charAt(0)}${docType(d.type).label.slice(1).toLowerCase()} document` : '';
  });
  ring = computed<DonutSegment[]>(() => {
    const d = this.d();
    if (!d) return [];
    const c = docType(d.type).c;
    const v = d.type === 'QR_MISMATCH' ? 100 : Math.max(0, Math.min(100, Number(d.similarity) || 0));
    return [{ label: d.type === 'QR_MISMATCH' ? 'Mismatch' : 'Match', value: v, color: c }, { label: 'Rest', value: 100 - v, color: 'var(--sn-surface-3)' }];
  });
}
