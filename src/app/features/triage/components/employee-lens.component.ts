import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { SnModal } from '../../../shared/modal';
import { G } from '../../../core/palette';
import { ACTOR_LENS, EVIDENCE_EXHIBITS, TRIGGER_PATH, VENDOR_CONCENTRATION, VENDOR_PROFILES } from '../../../data/integrity.data';
import { PM_STYLES } from '../triage.lib';
import { sentence, statementsOf } from '../integrity.lib';
import { TriDocModal } from './doc-modal.component';

const ACTORS = [
  { k: 'v', label: 'Vendor', icon: 'storefront', c: G.blue },
  { k: 'a', label: 'Agent / intermediary', icon: 'handshake', c: G.purple },
  { k: 'e', label: 'Employee', icon: 'badge', c: G.amber },
];
const SOURCES = [
  { k: 's', label: 'Structured (DIA rules & joins)', c: G.grey },
  { k: 'u', label: 'Unstructured (emails & documents)', c: G.teal },
  { k: 'x', label: 'External APIs', c: G.orange },
  { k: 't', label: 'Trends & ML', c: G.indigo },
];
const STEP_COLORS = [G.grey, G.blue, G.amber, G.red];

const statusColor = (s: string) => (/PRIMARY/.test(s) ? G.red : s === 'Involved' ? G.orange : s === 'Under review' ? G.amber : G.grey);
/** Concentration cell ("~60%") → number, for colouring. */
const pct = (s: string) => parseInt((s || '').replace(/[^0-9]/g, ''), 10) || 0;

/** Employee lens — who is committing the fraud: trigger path, roles, analysis, statements, exhibits, actions. */
@Component({
  selector: 'tri-employee-lens',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal, TriDocModal],
  template: `
    @if (lens(); as A) {
      <section class="sn-card sn-enter">
        <div class="head">
          <mat-icon class="sm" [style.color]="amber">person_search</mat-icon>
          <span class="sn-card__title">Employee lens · who is committing the fraud</span>
          <span class="kind">{{ employeeLed() ? 'employee-led case' : 'vendor/agent-led case · employee angle checked' }}</span>
        </div>
        @if (path().length) {
          <ol class="path" aria-label="Trigger path">
            @for (s of path(); track $index) {
              <li [style.--c]="s.c">
                <div class="pt">{{ s.title }}</div>
                <div class="pv">{{ s.text }}</div>
              </li>
            }
          </ol>
        }
        <div class="roles">
          @for (r of roles(); track r.k) {
            <div class="role" [class.hot]="r.k === 'e' && r.on" [class.off]="!r.on">
              <div class="rh">
                <span class="sn-avatar-icon xs" [style.--c]="r.c"><mat-icon>{{ r.icon }}</mat-icon></span>
                <span class="rl">{{ r.label }}</span>
                <span class="sn-chip sn-chip--sm" [style.--c]="r.sc">{{ r.status }}</span>
              </div>
              <p>{{ r.text }}</p>
            </div>
          }
        </div>
      </section>

      <section class="sn-card sn-enter" style="--i:1">
        <sn-section-title icon="lan" title="Analysis by source" [color]="indigo" />
        <div class="sources">
          @for (s of sources(); track s.k) {
            <div class="src">
              <div class="sh"><span class="sn-dot" [style.--c]="s.c"></span>{{ s.label }}</div>
              <ul>@for (x of s.items; track $index) { <li>{{ x }}</li> }</ul>
            </div>
          }
        </div>
      </section>

      @if (statements().length) {
        <section class="sn-card sn-enter" style="--i:2">
          <sn-section-title icon="lock_open" title="Found in email scan · statements not password-protected → linked to payments" [color]="red" />
          <div class="scroll">
            <table class="sn-table">
              <thead><tr><th>Document (where found)</th><th>Shows</th><th>Linked to</th><th>Match</th></tr></thead>
              <tbody>
                @for (d of statements(); track d.id; let i = $index) {
                  <tr class="clickable" tabindex="0" (click)="docSel.set(i)" (keydown.enter)="docSel.set(i)">
                    <td>{{ d.docA.name }}</td>
                    <td class="shows">{{ d.docA.amount }}</td>
                    <td>{{ d.docB.name }} · {{ d.docB.amount }}</td>
                    <td class="sn-mono">{{ d.similarity }}%</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <p class="note">Read only because the PDFs already sit in the corporate mailbox inside the IA-approved scope. Lines not matching the vendor master are masked. A person confirms each match. Click a row to open the document.</p>
        </section>
      }

      @if (legalPanel()) {
        <section class="sn-card sn-enter" style="--i:3">
          <sn-section-title icon="donut_small" title="Vendor concentration · legal advisors · FY 2024-25 (₹ Cr)" [color]="orange">
            <button class="sn-btn sn-btn--sm" (click)="concOpen.set(true)"><mat-icon>table_rows</mat-icon>All {{ conc.length }} advisors</button>
          </sn-section-title>
          <table class="sn-table">
            <tbody>
              @for (r of concSum; track $index) {
                <tr><td [class.sub]="r[0].startsWith('  ')">{{ r[0].trim() }}</td><td class="sn-mono num">{{ r[1] }} vendors</td><td class="sn-mono num">₹{{ r[2] }} Cr</td></tr>
              }
            </tbody>
          </table>
          <p class="note">Total business of each firm from GSTN returns (DIA service) and market intelligence (agent, cited); approximate figures.</p>
        </section>

        <div class="profiles">
          @for (p of profiles; track p.n) {
            <section class="sn-card sn-enter" style="--i:4">
              <sn-section-title icon="apartment" [title]="'Vendor profile · ' + p.n" [color]="blue" />
              <dl>
                @for (r of p.rows; track $index) {
                  <div class="pr" [class.alleged]="r[0].includes('improper')"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div>
                }
              </dl>
            </section>
          }
        </div>

        <section class="sn-card sn-enter" style="--i:5">
          <sn-section-title icon="folder_special" title="Evidence exhibits compiled (emails, site visit, statements)" [color]="teal" [count]="exhibits.length" />
          <div class="exhibits">
            @for (a of exhibits; track $index) {
              <div class="exh">
                <div class="eh"><span class="sn-mono ex">Ex {{ a[2] }}</span><b>{{ a[0] }}</b></div>
                <p>{{ a[1] }}</p>
              </div>
            }
          </div>
        </section>
      }

      <section class="sn-card sn-card--accent sn-enter" style="--i:6" [style.--accent]="green">
        <sn-section-title icon="task_alt" title="What IA & Vigilance can act on (people decide)" [color]="green" />
        <ol class="acts">
          @for (c of A.ctl; track $index; let i = $index) { <li><span class="n sn-mono">{{ i + 1 }}</span><span>{{ c }}</span></li> }
        </ol>
      </section>
    }

    @if (docSel() !== null) {
      <tri-doc-modal [docs]="statements()" [index]="docSel()!" (close)="docSel.set(null)" (indexChange)="docSel.set($event)" />
    }

    @if (concOpen()) {
      <sn-modal [open]="true" (close)="concOpen.set(false)" icon="donut_small" [color]="orange" [width]="820"
        title="Vendor concentration · legal advisors" subtitle="FY 2024-25 (₹ Cr)">
        <div class="pm-stats">
          @for (r of concSum; track $index) {
            <div class="pm-stat"><span class="pm-l">{{ r[0].trim() }}</span><span class="pm-v">₹{{ r[2] }} Cr</span><span class="pm-s">{{ r[1] }} vendors</span></div>
          }
        </div>
        <div class="sn-card pm-card">
          <div class="scroll">
            <table class="sn-table">
              <thead><tr><th>#</th><th>Legal advisor</th><th>Total business</th><th>With Group</th><th>Concentration</th></tr></thead>
              <tbody>
                @for (r of conc; track $index; let i = $index) {
                  <tr [class.high]="r.pct >= 50">
                    <td class="sn-mono sn-faint">{{ i + 1 }}</td>
                    <td [class.sn-strong]="r.pct >= 50">{{ r.name }}</td>
                    <td class="sn-mono">{{ r.total }}</td>
                    <td class="sn-mono">{{ r.group }}</td>
                    <td class="sn-mono sn-strong" [style.color]="r.c">{{ r.share }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <p class="note">Total business of each firm from GSTN returns (DIA service) and market intelligence (agent, cited); approximate figures.</p>
        </div>
        <div modal-footer><button class="sn-btn" (click)="concOpen.set(false)">Close</button></div>
      </sn-modal>
    }
  `,
  styles: PM_STYLES + `
    :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; container-type: inline-size; }
    .head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .kind { margin-left: auto; font-size: 11.5px; color: var(--sn-text-3); }
    .path { list-style: none; margin: 0 0 14px; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .path li { position: relative; padding-top: 8px; border-top: 3px solid var(--c); min-width: 0; }
    .path li + li::before { content: '›'; position: absolute; left: -10px; top: 8px; color: var(--sn-text-3); font-size: 15px; line-height: 1; }
    .pt { font: 600 11.5px/1.35 var(--sn-font); color: var(--sn-text-2); }
    .pv { font-size: 12px; line-height: 1.45; color: var(--sn-text); margin-top: 3px; }
    .roles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--sn-border); padding-top: 12px; gap: 8px; }
    .role { padding: 10px 12px; border-radius: 10px; background: var(--sn-surface-2); border: 1px solid transparent; min-width: 0; }
    .role.hot { border-color: color-mix(in srgb, var(--g-amber) 55%, transparent); background: color-mix(in srgb, var(--g-amber) 7%, var(--sn-surface)); }
    .rh { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .rl { flex: 1; min-width: 0; font: 600 12.5px var(--sn-font-display); color: var(--sn-text); }
    .role p { font-size: 12px; line-height: 1.5; color: var(--sn-text); margin-top: 6px; }
    .role.off p { color: var(--sn-text-3); }
    .sources { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    .src { min-width: 0; }
    .sh { display: flex; align-items: baseline; gap: 6px; font: 600 12px/1.35 var(--sn-font-display); color: var(--sn-text); margin-bottom: 6px; }
    .sh .sn-dot { align-self: center; }
    .src ul { margin: 0; padding-left: 14px; display: flex; flex-direction: column; gap: 4px; }
    .src li { font-size: 12px; line-height: 1.45; color: var(--sn-text-2); }
    .scroll { overflow-x: auto; }
    .shows { color: var(--g-red); font-weight: 600; }
    .note { font-size: 11.5px; color: var(--sn-text-3); margin-top: 8px; line-height: 1.5; }
    .num { text-align: right; white-space: nowrap; }
    td.sub { padding-left: 28px; color: var(--sn-text-2); }
    tr.high { background: color-mix(in srgb, var(--g-red) 6%, transparent); }
    .profiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; align-items: start; }
    dl { margin: 0; }
    .pr { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 10px; padding: 6px 0; border-top: 1px solid var(--sn-border); font-size: 12px; line-height: 1.5; }
    .pr:first-child { border-top: 0; }
    dt { color: var(--sn-text-3); }
    dd { margin: 0; color: var(--sn-text); }
    .alleged dd { color: var(--g-red); }
    .exhibits { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 0 16px; }
    .exh { padding: 8px 0; border-top: 1px solid var(--sn-border); min-width: 0; }
    .eh { display: flex; align-items: baseline; gap: 8px; font-size: 12px; color: var(--sn-text); }
    .eh b { font-weight: 600; }
    .ex { flex: none; font-size: 11px; color: var(--sn-primary); }
    .exh p { font-size: 11.5px; line-height: 1.45; color: var(--sn-text-2); margin-top: 3px; }
    .acts { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 8px 16px; }
    .acts li { display: flex; gap: 8px; align-items: flex-start; font-size: 12.5px; line-height: 1.5; color: var(--sn-text); }
    .acts .n { width: 20px; height: 20px; flex: none; border-radius: 6px; display: grid; place-items: center; font-size: 11px; font-weight: 600;
      color: var(--g-green); background: color-mix(in srgb, var(--g-green) 12%, transparent); }
    @container (max-width: 780px) {
      .path, .sources { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .path li + li::before { content: none; }
      .roles { grid-template-columns: minmax(0, 1fr); }
    }
    @container (max-width: 480px) { .path, .sources { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class TriEmployeeLens {
  it = input.required<any>();
  docSel = signal<number | null>(null);
  concOpen = signal(false);
  amber = G.amber; red = G.red; green = G.green; blue = G.blue; orange = G.orange; indigo = G.indigo; teal = G.teal;

  lens = computed(() => ACTOR_LENS[this.it().id] ?? null);
  employeeLed = computed(() => /Employee|Approver/.test(this.it().subjectType || ''));
  statements = computed(() => statementsOf(this.it()));
  /** Concentration table, vendor profiles and exhibits belong to the legal-panel case only. */
  legalPanel = computed(() => this.it().id === 'SEN-P2P-0870');
  path = computed(() => ((TRIGGER_PATH[this.it().id] ?? []) as [string, string][])
    .map(([title, text], i) => ({ title: sentence(title), text, c: STEP_COLORS[i] })));
  roles = computed(() => ACTORS.map((a) => {
    const [status, text] = this.lens()[a.k] as [string, string];
    return {
      ...a,
      status: status.replace('PRIMARY', 'Primary') || 'Not indicated',
      text: text || 'No indication in the evidence so far.',
      on: !!status && status !== 'Not indicated',
      sc: statusColor(status),
    };
  }));
  sources = computed(() => SOURCES.map((s) => ({ ...s, items: (this.lens().an[s.k] ?? []) as string[] })));

  concSum = VENDOR_CONCENTRATION.sum as [string, string, string][];
  conc = (VENDOR_CONCENTRATION.rows as string[][]).map(([name, total, group, share]) => ({
    name, total, group, share, pct: pct(share), c: pct(share) >= 50 ? G.red : pct(share) >= 15 ? G.orange : 'var(--sn-text-2)',
  }));
  profiles = VENDOR_PROFILES as { n: string; rows: [string, string][] }[];
  exhibits = EVIDENCE_EXHIBITS as [string, string, string][];

  constructor() {
    effect(() => { this.it().id; untracked(() => { this.docSel.set(null); this.concOpen.set(false); }); });
  }
}
