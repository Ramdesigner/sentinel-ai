import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { G } from '../../core/palette';
import { DRAFT_TEXT, FILINGS, FILING_STATS, Filing } from './regdesk.data';

type SignOff = 'routed';

/** RegDesk — review AI-drafted regulatory filings and route them for signature. */
@Component({
  selector: 'sn-regdesk-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  template: `
    <div class="sn-page">
      <sn-page-header
        icon="gavel"
        [color]="G.indigo"
        title="RegDesk"
        subtitle="Regulatory filings drafted by AI, signed by humans."
      />

      <div class="sn-kpis">
        <sn-stat class="sn-enter" style="--i: 0" label="Awaiting sign-off" icon="draw" [color]="G.amber"
                 [value]="openCount()" [sub]="'of ' + filings.length + ' in queue'" />
        <sn-stat class="sn-enter" style="--i: 1" label="Filings drafted YTD" icon="description" [color]="G.blue"
                 [value]="stats.drafted" sub="5 regimes" />
        <sn-stat class="sn-enter" style="--i: 2" label="On-time filing" icon="event_available" [color]="G.green"
                 [value]="100" suffix="%" sub="Since go-live" />
      </div>

      <div class="main">
        <!-- Filing queue -->
        <section class="sn-card queue sn-enter" style="--i: 4">
          <div class="queue__head">
            <mat-icon class="head-ic">inbox</mat-icon>
            <div class="queue__titles">
              <div class="sn-card__title">Filing queue</div>
            </div>
          </div>
          <div class="queue__list">
            @for (f of filings; track f.id; let i = $index) {
              <button type="button" class="filing sn-enter" [style.--i]="i + 5" [class.active]="sel() === i" (click)="select(i)">
                <div class="filing__top">
                  <span class="reg sn-mono">{{ f.reg }}</span>
                  @if (signOff()[f.id] === 'routed') {
                    <span class="sn-chip sn-chip--sm" [style.--c]="G.green"><mat-icon>draw</mat-icon>Routed for signature</span>
                  } @else {
                    <span class="sn-chip sn-chip--sm" [style.--c]="f.statusColor">
                      <mat-icon>{{ statusIcon(f) }}</mat-icon>{{ statusLabel(f) }}
                    </span>
                  }
                  <span class="sn-spacer"></span>
                  <span class="due sn-mono" [style.color]="f.dueColor">
                    <mat-icon>{{ f.due === 'Filed' ? 'task_alt' : 'schedule' }}</mat-icon>
                    {{ f.due === 'Filed' ? 'Filed' : 'Due in ' + f.due }}
                  </span>
                </div>
                <div class="filing__title">{{ f.title }}</div>
                <div class="filing__meta">
                  <span>{{ f.authority }} · <span class="sn-mono">{{ f.linked }}</span></span>
                </div>
                <div class="filing__owner">
                  <mat-icon>person</mat-icon>
                  {{ signOff()[f.id] === 'routed' ? 'Approved · routed for signature' : f.owner }}
                </div>
              </button>
            }
          </div>
        </section>

        <div class="side">
          <!-- AI Draft Preview -->
          <section class="sn-card preview sn-enter" style="--i: 5">
            <div class="sn-card__head">
              <mat-icon class="head-ic">edit_document</mat-icon>
              <div class="sn-card__title"><span class="sn-ellipsis">Draft · {{ current().reg }}</span></div>
              @if (typing()) {
                <span class="sn-chip sn-chip--sm" [style.--c]="G.amber"><mat-icon class="sn-spin">progress_activity</mat-icon>Drafting…</span>
              } @else {
                <span class="sn-chip sn-chip--sm" [style.--c]="G.green"><mat-icon>check</mat-icon>Drafted in {{ current().drafted }}</span>
              }
              <button type="button" class="sn-btn sn-btn--sm open-full" [disabled]="editing()" (click)="full.set(true)">
                <mat-icon>open_in_full</mat-icon>Open
              </button>
            </div>

            <div class="well">
              <div class="paper" [class.editing]="editing()">
                <div class="paper__meta">
                  <span class="sn-overline">Draft · Confidential · Pending human sign-off</span>
                  <span class="sn-overline paper__id">{{ current().id }}</span>
                </div>
                @if (editing()) {
                  <textarea class="paper__edit" [value]="draft()" (input)="editBuffer.set($any($event.target).value)" rows="9"></textarea>
                } @else {
                  <p class="paper__body">{{ shown() }}@if (typing()) {<span class="caret"></span>}</p>
                }
                <div class="paper__foot">
                  <span><mat-icon>link</mat-icon><span class="sn-mono">{{ current().linked }}</span></span>
                  <span><mat-icon>account_balance</mat-icon>{{ current().authority }}</span>
                </div>
              </div>
            </div>

            <div class="actions">
              @if (editing()) {
                <button type="button" class="sn-btn sn-btn--filled grow" (click)="saveEdit()">
                  <mat-icon>save</mat-icon>Save draft
                </button>
                <button type="button" class="sn-btn" (click)="editing.set(false)">Cancel</button>
              } @else if (current().due === 'Filed') {
                <button type="button" class="sn-btn sn-btn--tonal grow" disabled>
                  <mat-icon [style.color]="G.green">task_alt</mat-icon>Filed · {{ current().owner }}
                </button>
              } @else if (signOff()[current().id] === 'routed') {
                <div class="routed grow">
                  <mat-icon>draw</mat-icon>
                  <span>Approved — routed for signature</span>
                </div>
                <button type="button" class="sn-btn sn-btn--text" (click)="undo()"><mat-icon>undo</mat-icon>Undo</button>
              } @else {
                <button type="button" class="sn-btn sn-btn--filled grow" [disabled]="typing()" (click)="approve()">
                  <mat-icon>send</mat-icon>Approve &amp; route for signature
                </button>
                <button type="button" class="sn-btn" [disabled]="typing()" (click)="startEdit()"><mat-icon>edit</mat-icon>Edit</button>
              }
            </div>
          </section>
        </div>
      </div>

      <!-- ───────────── Full draft popup ───────────── -->
      @if (full()) {
        <sn-modal [open]="true" (close)="full.set(false)" icon="edit_document" [color]="G.indigo" [title]="current().title"
          [subtitle]="current().reg + ' · ' + current().authority" [width]="860">
          <div modal-badges>
            @if (signOff()[current().id] === 'routed') {
              <span class="sn-chip sn-chip--sm" [style.--c]="G.green"><mat-icon>draw</mat-icon>Routed for signature</span>
            } @else {
              <span class="sn-chip sn-chip--sm" [style.--c]="current().statusColor"><mat-icon>{{ statusIcon(current()) }}</mat-icon>{{ statusLabel(current()) }}</span>
            }
          </div>

          <article class="sn-card full-paper">
            <div class="paper__meta">
              <span class="sn-overline">Draft · Confidential · Pending human sign-off</span>
              <span class="sn-overline paper__id">{{ current().id }}</span>
            </div>
            <p class="paper__body paper__body--full">{{ draft() }}</p>
            <div class="paper__foot">
              <span><mat-icon>link</mat-icon><span class="sn-mono">{{ current().linked }}</span></span>
              <span><mat-icon>account_balance</mat-icon>{{ current().authority }}</span>
            </div>
          </article>

          <div modal-footer>
            <button type="button" class="sn-btn" (click)="full.set(false)">Close</button>
            @if (current().due !== 'Filed') {
              @if (signOff()[current().id] === 'routed') {
                <button type="button" class="sn-btn" (click)="undo()"><mat-icon>undo</mat-icon>Undo approval</button>
              } @else {
                <button type="button" class="sn-btn" (click)="full.set(false); startEdit()"><mat-icon>edit</mat-icon>Edit</button>
                <button type="button" class="sn-btn sn-btn--filled" (click)="approve()"><mat-icon>send</mat-icon>Approve &amp; route for signature</button>
              }
            }
          </div>
        </sn-modal>
      }
    </div>
  `,
  styles: `
    :host { display: block; container-type: inline-size; }
    .head-ic { font-size: 18px; width: 18px; height: 18px; color: var(--sn-text-2); flex: none; }

    .main { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 12px; align-items: start; }
    @container (max-width: 1040px) { .main { grid-template-columns: minmax(0, 1fr); } }
    .side { display: flex; flex-direction: column; gap: 12px; min-width: 0; }

    /* Queue */
    .queue { padding: 0; overflow: hidden; }
    .queue__head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--sn-border); }
    .queue__titles { min-width: 0; }
    .queue__list { padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .filing {
      all: unset; box-sizing: border-box; position: relative; display: block; width: 100%; cursor: pointer;
      padding: 12px 14px; border-radius: var(--sn-r-sm);
      background: var(--sn-surface); border: 1px solid var(--sn-border);
      transition: background .18s var(--sn-ease), border-color .18s var(--sn-ease), box-shadow .18s var(--sn-ease);
    }
    .filing:hover { background: var(--sn-surface-2); border-color: var(--sn-border-strong); }
    .filing:focus-visible { outline: 2px solid var(--sn-primary); outline-offset: 2px; }
    .filing.active { background: var(--sn-surface); border-color: var(--sn-border-strong); box-shadow: var(--sn-shadow-2); }
    .filing.active::before {
      content: ''; position: absolute; left: 0; top: 12px; bottom: 12px; width: 3px; border-radius: 0 3px 3px 0; background: var(--sn-ink);
    }
    .filing__top { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
    .reg {
      display: inline-flex; align-items: center; height: 20px; padding: 0 7px; border-radius: 5px;
      font-size: 11px; font-weight: 500; color: var(--sn-text);
      background: var(--sn-surface-2); border: 1px solid var(--sn-border);
    }
    .due { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 500; white-space: nowrap; }
    .due mat-icon, .filing__owner mat-icon, .paper__foot mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .filing__title { font: 500 13.5px/1.35 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); margin-bottom: 4px; }
    .filing__meta { display: flex; justify-content: space-between; gap: 4px 12px; font-size: 12px; color: var(--sn-text-2); flex-wrap: wrap; }
    .filing__meta .sn-mono { font-size: 11.5px; }
    .filing__owner { display: flex; align-items: center; gap: 5px; margin-top: 6px; font-size: 11.5px; color: var(--sn-text-3); }

    /* Draft preview */
    .preview .sn-card__title { min-width: 0; flex: 1; }
    .open-full { flex: none; }
    .well { display: block; }
    .paper { padding: 14px 16px 12px; border-radius: var(--sn-r-sm); background: var(--sn-surface-2); }
    .full-paper { box-shadow: none; padding: 20px 24px 14px; }
    .paper__body--full { min-height: 0; font-size: 14.5px; line-height: 1.8; }
    .paper__meta { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--sn-border); }
    .paper__id { white-space: nowrap; }
    .paper__body {
      font: 13.5px/1.75 ui-serif, 'New York', Georgia, 'Times New Roman', serif; color: var(--sn-text);
      min-height: 190px; white-space: pre-wrap;
    }
    .paper__edit {
      display: block; width: 100%; min-height: 190px; resize: vertical; box-sizing: border-box;
      border: 1px solid var(--sn-border-strong); border-radius: var(--sn-r-sm);
      padding: 10px; font: 13.5px/1.75 ui-serif, 'New York', Georgia, 'Times New Roman', serif; color: var(--sn-text); background: var(--sn-surface);
      outline: none; transition: border-color .15s, box-shadow .15s;
    }
    .paper__edit:focus { border-color: var(--sn-ink); box-shadow: 0 0 0 3px color-mix(in srgb, var(--sn-ink) 8%, transparent); }
    .caret { display: inline-block; width: 2px; height: 1.1em; margin-left: 1px; vertical-align: text-bottom; background: var(--sn-text); animation: sn-pulse .8s steps(2) infinite; }
    .paper__foot { display: flex; gap: 6px 16px; flex-wrap: wrap; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--sn-border); font-size: 11.5px; color: var(--sn-text-2); }
    .paper__foot > span { display: inline-flex; align-items: center; gap: 4px; }
    .actions { display: flex; gap: 8px; margin-top: 12px; align-items: center; }
    .grow { flex: 1; min-width: 0; }
    .routed {
      display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border-radius: var(--sn-r-sm);
      color: var(--g-green); background: color-mix(in srgb, var(--g-green) 8%, var(--sn-surface));
      border: 1px solid color-mix(in srgb, var(--g-green) 22%, transparent);
      font-weight: 500; font-size: 13px; animation: sn-scale-in .3s var(--sn-ease-emph) both;
    }
    .routed mat-icon { font-size: 17px; width: 17px; height: 17px; }
  `,
})
export class RegdeskPage {
  protected readonly G = G;
  protected readonly filings = FILINGS;
  protected readonly stats = FILING_STATS;

  protected readonly sel = signal(0);
  protected readonly current = computed<Filing>(() => this.filings[this.sel()]);
  /** User-edited drafts by filing id. */
  private readonly edits = signal<Record<string, string>>({});
  protected readonly draft = computed(() => this.edits()[this.current().id] ?? DRAFT_TEXT[this.sel()]);
  protected readonly signOff = signal<Record<string, SignOff>>({});
  protected readonly openCount = computed(
    () => this.filings.filter((f) => f.due !== 'Filed' && this.signOff()[f.id] !== 'routed').length,
  );

  // Typewriter "drafting" animation
  private readonly typed = signal(0);
  protected readonly typing = computed(() => this.typed() < this.draft().length);
  protected readonly shown = computed(() => this.draft().slice(0, this.typed()));
  protected readonly editing = signal(false);
  protected readonly editBuffer = signal('');
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    this.startTyping();
  }

  protected select(i: number) {
    if (i === this.sel()) return;
    this.editing.set(false);
    this.sel.set(i);
    this.startTyping();
  }

  /** Popup with the whole draft. */
  protected readonly full = signal(false);

  /** Status in sentence case (keeps acronyms such as AI). */
  protected statusLabel(f: Filing): string {
    const t = f.status.replace(' ✓', '').toLowerCase().replace(/\bai\b/g, 'AI');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  protected statusIcon(f: Filing): string {
    if (f.status.startsWith('FILED')) return 'task_alt';
    if (f.status === 'IN REVIEW') return 'rate_review';
    if (f.status === 'AUTO-COMPILED') return 'auto_awesome_motion';
    return 'auto_awesome';
  }

  protected approve() {
    const id = this.current().id;
    this.signOff.update((s) => ({ ...s, [id]: 'routed' }));
  }

  protected undo() {
    const id = this.current().id;
    this.signOff.update((s) => {
      const { [id]: _, ...rest } = s;
      return rest;
    });
  }

  protected startEdit() {
    this.editBuffer.set(this.draft());
    this.editing.set(true);
  }

  protected saveEdit() {
    const id = this.current().id;
    const text = this.editBuffer();
    this.edits.update((e) => ({ ...e, [id]: text }));
    this.typed.set(text.length);
    this.editing.set(false);
  }

  private startTyping() {
    clearInterval(this.timer);
    this.typed.set(0);
    this.timer = setInterval(() => {
      const len = this.draft().length;
      const next = Math.min(len, this.typed() + 5);
      this.typed.set(next);
      if (next >= len) clearInterval(this.timer);
    }, 16);
  }
}
