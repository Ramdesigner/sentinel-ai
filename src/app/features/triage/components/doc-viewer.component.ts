import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DOC_VIEWERS } from '../triage.lib';
import { FORENSIC_DOC_HTML } from '../docs/forensic-docs.generated';

const PAPER_STYLES = `
  .paper { padding: 14px; overflow: auto; max-width: 100%; box-sizing: border-box; overscroll-behavior-x: contain; }
  .paper ::ng-deep > div { min-width: 640px; max-width: 1100px; margin: 0 auto; }
  .paper ::ng-deep svg { overflow: visible; max-width: 100%; }
  .paper ::ng-deep svg[style*="#fafafa"] { box-shadow: 0 1px 2px rgba(0,0,0,.12), 0 4px 12px rgba(0,0,0,.08) !important; border-radius: 4px !important; }
  .lg { display: inline-flex; align-items: center; gap: 4px; }
  .lg i { width: 12px; height: 8px; border: 1.5px dashed; border-radius: 2px; }
  .lg i.r { border-color: #dc2626; } .lg i.a { border-color: #e88a00; }
  .bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 6px 8px 6px 12px; border-bottom: 1px solid var(--sn-border); color: var(--sn-text-2); font-size: 11px; background: var(--sn-surface); }
  .fs { width: 28px; height: 28px; border: 0; border-radius: 7px; background: transparent; color: var(--sn-text-2); display: grid; place-items: center; cursor: pointer; }
  .fs:hover { background: var(--sn-hover); color: var(--sn-text); }
  .fs mat-icon { font-size: 17px; width: 17px; height: 17px; }
`;

function html(san: DomSanitizer, id: string): SafeHtml {
  return san.bypassSecurityTrustHtml(FORENSIC_DOC_HTML[id] ?? '');
}

/** Full-screen evidence dialog (portaled to <body>). */
@Component({
  selector: 'tri-doc-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div class="bar">
      <mat-icon class="sm fill" style="color: var(--g-red)">picture_as_pdf</mat-icon>
      <b class="t">{{ data.title }}</b>
      <span class="sn-mono">{{ data.id }}</span>
      <span class="sn-spacer"></span>
      <span class="lg"><i class="r"></i>anomaly</span>
      <span class="lg"><i class="a"></i>supporting</span>
      <button class="fs" (click)="ref.close()" aria-label="Close"><mat-icon>close</mat-icon></button>
    </div>
    <div class="paper big" [innerHTML]="content"></div>
  `,
  styles: PAPER_STYLES + `
    :host { display: flex; flex-direction: column; max-height: 88vh; background: var(--sn-surface-2); }
    .t { font: 500 14px var(--sn-font-display); color: var(--sn-text); }
    .big { padding: 24px; flex: 1; min-height: 0; }
  `,
})
export class TriDocDialog {
  data = inject<{ id: string; title: string }>(MAT_DIALOG_DATA);
  ref = inject(MatDialogRef);
  content = html(inject(DomSanitizer), this.data.id);
}

/**
 * original Fg — "Show Visual Evidence" toggle revealing the rendered side-by-side forensic
 * document comparison (J1 / ev / tv / iv / av / nv). The renderings are static, trusted markup
 * generated verbatim from the original components (see docs/forensic-docs.generated.ts).
 */
@Component({
  selector: 'tri-doc-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  host: { '[class.embedded]': 'embedded()' },
  template: `
    @if (title()) {
      @if (!embedded()) {
      <button class="tg" [class.open]="open()" (click)="open.set(!open())">
        <mat-icon class="xs">{{ open() ? 'expand_more' : 'chevron_right' }}</mat-icon>
        <mat-icon class="xs">image_search</mat-icon>
        <span class="tt">{{ open() ? 'Hide' : 'Show' }} Visual Evidence — {{ title() }}</span>
        <span class="sn-chip sn-chip--sm sn-chip--outline">Evidence</span>
      </button>
      }
      @if (open() || embedded()) {
        <div class="desk">
          <div class="bar">
            <mat-icon class="xs">picture_as_pdf</mat-icon>
            <span class="sn-mono">{{ docId() }}</span>
            @if (embedded()) { <span class="et">{{ title() }}</span> }
            <span class="sn-spacer"></span>
            <span class="lg"><i class="r"></i>anomaly</span>
            <span class="lg"><i class="a"></i>supporting</span>
            <button class="fs" (click)="fullscreen()" aria-label="Full screen"><mat-icon>open_in_full</mat-icon></button>
          </div>
          <div class="paper" [innerHTML]="content()"></div>
        </div>
      }
    }
  `,
  styles: PAPER_STYLES + `
    :host { display: block; min-width: 0; max-width: 100%; margin-top: 10px; border-top: 1px solid var(--sn-border); padding-top: 10px; }
    .tg { width: 100%; display: flex; align-items: center; gap: 6px; height: 32px; padding: 0 10px; border-radius: 8px; cursor: pointer;
      border: 1px solid var(--sn-border); background: var(--sn-surface);
      color: var(--sn-text); font: 500 12px var(--sn-font); text-align: left; transition: background .2s, border-color .2s; }
    .tg mat-icon { color: var(--sn-text-2); flex: none; }
    .tg:hover, .tg.open { background: var(--sn-surface-2); border-color: var(--sn-border-strong); }
    .tt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    :host(.embedded) { margin-top: 0; border-top: 0; padding-top: 0; }
    :host(.embedded) .desk { margin-top: 0; }
    .et { color: var(--sn-text); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .desk { margin-top: 8px; max-width: 100%; border-radius: 10px; border: 1px solid var(--sn-border); background: var(--sn-surface-2); overflow: hidden;
      animation: sn-fade-in .3s var(--sn-ease-emph) both; }
  `,
})
export class TriDocViewer {
  docId = input.required<string>();
  /** Show the rendering directly (used inside the document popup) instead of a toggle. */
  embedded = input(false);
  private san = inject(DomSanitizer);
  private dialog = inject(MatDialog);
  open = signal(false);
  title = computed(() => DOC_VIEWERS[this.docId()] ?? '');
  content = computed<SafeHtml>(() => html(this.san, this.docId()));

  fullscreen() {
    this.dialog.open(TriDocDialog, {
      data: { id: this.docId(), title: this.title() },
      width: 'min(1200px, 94vw)',
      maxWidth: '94vw',
      panelClass: 'sn-dialog',
      backdropClass: 'sn-backdrop',
      autoFocus: false,
    });
  }
}
