import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { EFX_BITS } from './efx-bits';
import { EfxInvestigation } from './efx-investigation.service';
import { DISPOSITIONS, EXHIBITS, SOURCES, WORKFLOW_STEPS, agentColor } from './email-forensics.data';

/** CASE PANEL — workflow stepper, sources, custodians, ad-hoc rules, plan, case room. */
@Component({
  selector: 'efx-case-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, ...EFX_BITS],
  template: `
    <section class="sn-card card">
      <header class="head">
        <span class="sn-avatar-icon sm" style="--c: var(--g-indigo)"><mat-icon>folder_managed</mat-icon></span>
        <div class="sn-card__title">Case panel — <span class="sn-mono">{{ inv.caseId }}</span></div>
      </header>

      <!-- Stepper -->
      <div class="stepper">
        @for (st of steps; track st[0]; let i = $index; let last = $last) {
          <div class="st" [class.done]="inv.step() > i + 1" [class.cur]="inv.step() === i + 1">
            <span class="circ">
              @if (inv.step() > i + 1) { <mat-icon>check</mat-icon> } @else { {{ st[0] }} }
            </span>
            <span class="sl">{{ sentence(st[1]) }}</span>
          </div>
          @if (!last) { <span class="bar" [class.fill]="inv.step() > i + 1"></span> }
        }
      </div>

      @if (inv.step() === 1) {
        <div class="workflow">
          <div class="sn-overline">The workflow</div>
          @for (w of workflow; track w[0]; let i = $index) {
            <div class="wf sn-enter" [style.--i]="i">
              <span class="sn-avatar-icon xs" style="--c: var(--sn-text-2)"><mat-icon>{{ w[2] }}</mat-icon></span>
              <div><b class="sn-mono">{{ w[0] }}</b><span class="sn-muted"> — {{ w[1] }}</span></div>
            </div>
          }
        </div>
      } @else {
        <div class="body">
          <!-- Sources -->
          <div class="grp">
            <div class="gl">Sources</div>
            <div class="chips">
              @for (src of sources; track src[0]) {
                <span class="src" [class.ok]="inv.step() >= 4" [matTooltip]="src[1]">
                  <mat-icon [class.sn-spin]="inv.step() < 4">{{ inv.step() >= 4 ? 'check_circle' : 'progress_activity' }}</mat-icon>{{ src[0] }}
                </span>
              }
            </div>
          </div>

          <!-- Custodians -->
          <div class="grp">
            <div class="gl">Custodians · {{ inv.custodians().length }}</div>
            <div class="chips">
              @for (c of inv.custodians(); track $index) {
                <span class="cust sn-enter-scale" [style.--i]="$index"><efx-avatar [addr]="c" [size]="20" /><span class="sn-mono">{{ c }}</span></span>
              }
            </div>
            <div class="add">
              <input class="sn-mono" [value]="inv.custInput()" (input)="inv.custInput.set($any($event.target).value)" (keydown.enter)="inv.addCustodian()"
                     placeholder="add custodian… e.g. gm.procurement" aria-label="Add custodian" />
              <button class="sn-btn sn-btn--sm" (click)="inv.addCustodian()"><mat-icon>person_add</mat-icon>Add</button>
            </div>
          </div>

          <!-- Ad-hoc rules -->
          <div class="grp">
            <div class="gl">Ad-hoc rules · {{ inv.rules().length }} <span class="faint">· from your brief + evidence</span></div>
            <div class="list">
              @for (r of inv.rules(); track r[0]) {
                <div class="li sn-enter" [style.--i]="$index">
                  <span class="sn-dot" [style.--c]="r[2]"></span>
                  <b class="sn-mono">{{ r[0] }}</b>
                  <span class="lt">{{ r[1] }}</span>
                  @if (inv.step() >= 4) {
                    <span class="sn-chip sn-chip--sm" style="--c: var(--g-green)"><mat-icon>check</mat-icon>Armed</span>
                  } @else {
                    <span class="building sn-mono"><mat-icon class="sn-spin">progress_activity</mat-icon>building…</span>
                  }
                </div>
              }
            </div>
            <div class="add">
              <input class="sn-mono" [value]="inv.ruleInput()" (input)="inv.ruleInput.set($any($event.target).value)" (keydown.enter)="inv.addRule()"
                     placeholder="add rule from prompt… e.g. 'gift vocab near Diwali week'" aria-label="Add rule" />
              <button class="sn-btn sn-btn--sm" (click)="inv.addRule()"><mat-icon>add</mat-icon>Add</button>
            </div>
          </div>

          <!-- Investigation plan -->
          <div class="grp">
            <div class="gl sn-row-between">
              <span>Investigation plan · {{ inv.planDone() }}/{{ inv.plan().length }} <span class="faint">· edit like any human plan</span></span>
            </div>
            <div class="sn-meter planbar" style="--c: var(--g-green)"><i [style.--v]="planPct() + '%'"></i></div>
            <div class="list">
              @for (p of inv.plan(); track p.id) {
                <div class="li plan" [class.done]="p.st === 'done'">
                  <button class="chk" [class.human]="p.ag === 'HUMAN'" [disabled]="p.ag !== 'HUMAN'" (click)="inv.toggleStep(p.id)"
                          [attr.aria-label]="'Toggle ' + p.id">
                    @if (p.st === 'done') { <mat-icon class="fill ok">check_box</mat-icon> }
                    @else if (p.st === 'run') { <mat-icon class="sn-spin run">progress_activity</mat-icon> }
                    @else { <mat-icon>check_box_outline_blank</mat-icon> }
                  </button>
                  <b class="sn-mono pid">{{ p.id }}</b>
                  <span class="lt">{{ p.l }}</span>
                  <span class="ag sn-mono"><i [style.background]="agentColor(p.ag)"></i>{{ p.ag }}</span>
                  <button class="rm" (click)="inv.removeStep(p.id)" matTooltip="Remove step" aria-label="Remove step"><mat-icon>close</mat-icon></button>
                </div>
              }
            </div>
            <div class="add">
              <input class="sn-mono" [value]="inv.stepInput()" (input)="inv.stepInput.set($any($event.target).value)" (keydown.enter)="inv.addStep()"
                     placeholder="add a step… e.g. 'seek CFO office statement'" aria-label="Add step" />
              <button class="sn-btn sn-btn--sm" (click)="inv.addStep()"><mat-icon>add_task</mat-icon>Step</button>
            </div>
          </div>

          <!-- Case room -->
          @if (inv.locked()) {
            <div class="room sn-enter">
              <div class="gl"><mat-icon class="xs lockic">lock</mat-icon>Case room · {{ inv.pickedCount() }} exhibits sealed</div>
              <div class="chips">
                @for (e of sealed(); track e.ex) {
                  <span class="seal sn-mono"><mat-icon class="xs">tag</mat-icon>{{ e.ex }} · #{{ e.rel }}</span>
                }
              </div>
              @if (!inv.disposition()) {
                <div class="gl">Choose disposition → generates report</div>
                <div class="disps">
                  @for (d of dispositions; track d[0]) {
                    <button class="disp" [style.--c]="d[3]" (click)="inv.dispose(d)"><mat-icon class="di">{{ d[1] }}</mat-icon>{{ d[2] }}<mat-icon class="go">arrow_forward</mat-icon></button>
                  }
                </div>
              } @else {
                <div class="chosen sn-mono" [style.--c]="inv.disposition()![3]">
                  <mat-icon>{{ inv.disposition()![1] }}</mat-icon>{{ inv.disposition()![2] }} — report generated in thread ✓
                </div>
              }
            </div>
          }

          <div class="foot sn-mono"><mat-icon class="xs">link</mat-icon>every step chain-logged · two-person authorisation on custodian access · scope disposable after close (DPDP)</div>
        </div>
      }
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .card { padding: 0; overflow: hidden; }
    .head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--sn-border); }
    .stepper { display: flex; align-items: flex-start; padding: 14px 12px 12px; border-bottom: 1px solid var(--sn-border); }
    .st { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 60px; flex: none; text-align: center; }
    .circ {
      display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; font: 500 11px var(--sn-mono);
      background: var(--sn-surface-3); color: var(--sn-text-3); transition: background .3s var(--sn-ease), color .3s var(--sn-ease);
    }
    .circ .mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .st.done .circ { background: color-mix(in srgb, var(--g-green) 14%, var(--sn-surface)); color: var(--g-green); }
    .st.cur .circ { background: var(--sn-ink); color: var(--sn-on-ink); }
    .sl { font: 500 11px/1.25 var(--sn-font); color: var(--sn-text-3); }
    .st.cur .sl { color: var(--sn-text); }
    .st.done .sl { color: var(--sn-text-2); }
    .bar { flex: 1; height: 1.5px; margin-top: 11px; background: var(--sn-border); border-radius: 2px; position: relative; overflow: hidden; }
    .bar::after { content: ''; position: absolute; inset: 0; background: var(--g-green); transform: scaleX(0); transform-origin: left; transition: transform .5s var(--sn-ease-emph); }
    .bar.fill::after { transform: scaleX(1); }
    .workflow { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px; }
    .wf { display: flex; align-items: center; gap: 10px; font-size: 12.5px; }
    .wf b { color: var(--sn-text); font-weight: 600; font-size: 11.5px; }
    .body { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 14px; }
    .gl { font: 500 12px var(--sn-font); color: var(--sn-text-2); margin-bottom: 6px; display: flex; align-items: center; gap: 5px; }
    .faint { color: var(--sn-text-3); font-weight: 400; letter-spacing: 0; text-transform: none; font-family: var(--sn-font); }
    .lockic { color: var(--g-green); }
    .chips { display: flex; gap: 6px; flex-wrap: wrap; }
    .src {
      display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 8px 0 6px; border-radius: 6px;
      font: 500 11.5px var(--sn-mono); color: var(--sn-text-3); background: var(--sn-surface-2); border: 1px solid var(--sn-border); transition: color .3s;
    }
    .src .mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .src.ok { color: var(--sn-text); }
    .src.ok .mat-icon { color: var(--g-green); }
    .cust { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px 0 3px; border-radius: 6px; font-size: 11.5px; background: var(--sn-surface-2); border: 1px solid var(--sn-border); }
    .add { display: flex; gap: 6px; margin-top: 8px; }
    .add input {
      flex: 1; min-width: 0; height: 28px; padding: 0 10px; border-radius: var(--sn-r-sm); border: 1px solid var(--sn-border-strong);
      background: var(--sn-surface); color: var(--sn-text); font-size: 11.5px; outline: none; transition: border-color .2s, box-shadow .2s;
    }
    .add input:focus { border-color: var(--sn-text-3); box-shadow: 0 0 0 3px color-mix(in srgb, var(--sn-text) 6%, transparent); }
    .add input::placeholder { color: var(--sn-text-3); }
    .list { display: flex; flex-direction: column; border-top: 1px solid var(--sn-border); }
    .li { display: flex; align-items: center; gap: 8px; padding: 7px 2px; font-size: 12px; border-bottom: 1px solid var(--sn-border); transition: opacity .25s; }
    .li:last-child { border-bottom: 0; }
    .li b { font-size: 11px; font-weight: 600; }
    .lt { flex: 1; min-width: 0; color: var(--sn-text-2); }
    .building { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--sn-text-3); }
    .building .mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .planbar { height: 4px; margin-bottom: 8px; }
    .li.plan.done { opacity: .6; }
    .li.plan.done .lt { text-decoration: line-through; }
    .chk { display: grid; place-items: center; border: 0; background: none; padding: 0; color: var(--sn-text-3); cursor: default; }
    .chk.human { cursor: pointer; }
    .chk .mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .chk .ok { color: var(--g-green); }
    .chk .run { color: var(--sn-text-2); font-size: 16px; width: 16px; height: 16px; }
    .pid { color: var(--sn-text-3); min-width: 22px; }
    .ag { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 500; color: var(--sn-text-2); }
    .ag i { width: 6px; height: 6px; border-radius: 50%; }
    .rm { display: grid; place-items: center; width: 22px; height: 22px; border: 0; border-radius: 6px; background: none; color: var(--sn-text-3); cursor: pointer; }
    .rm:hover { background: var(--sn-hover); color: var(--g-red); }
    .rm .mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .room { border-top: 1px solid var(--sn-border); padding-top: 12px; display: flex; flex-direction: column; gap: 4px; }
    .seal { display: inline-flex; align-items: center; gap: 3px; font-size: 11px; padding: 2px 8px; border-radius: 6px; color: var(--sn-text-2); background: var(--sn-surface-2); border: 1px solid var(--sn-border); margin-bottom: 8px; }
    .disps { display: flex; flex-direction: column; gap: 6px; }
    .disp {
      --c: var(--g-blue); display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 12px; border-radius: var(--sn-r-sm); cursor: pointer; text-align: left;
      font: 500 12.5px var(--sn-font); color: var(--sn-text);
      border: 1px solid var(--sn-border-strong); background: var(--sn-surface); transition: background .2s var(--sn-ease), box-shadow .2s var(--sn-ease);
    }
    .disp:hover { background: var(--sn-surface-2); box-shadow: var(--sn-shadow-1); }
    .disp .mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .disp .di { color: var(--c); }
    .disp .go { margin-left: auto; color: var(--sn-text-3); opacity: 0; transition: opacity .2s; }
    .disp:hover .go { opacity: 1; }
    .chosen {
      display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--sn-text); padding: 8px 10px; border-radius: var(--sn-r-sm);
      background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); border: 1px solid color-mix(in srgb, var(--c) 25%, var(--sn-border));
    }
    .chosen .mat-icon { font-size: 17px; width: 17px; height: 17px; color: var(--c); }
    .foot { display: flex; align-items: flex-start; gap: 5px; font-size: 11px; color: var(--sn-text-3); border-top: 1px solid var(--sn-border); padding-top: 10px; line-height: 1.5; }
  `,
})
export class EfxCasePanel {
  inv = inject(EfxInvestigation);
  steps = WORKFLOW_STEPS;
  sources = SOURCES;
  dispositions = DISPOSITIONS;
  agentColor = agentColor;
  workflow: [string, string, string, string][] = [
    ['01 Brief', 'allegation + evidence in, from chat or a fired alert', 'edit_note', 'var(--g-blue)'],
    ['02 Scope', 'custodians & ad-hoc rules derived · you edit both', 'tune', 'var(--g-pink)'],
    ['03 Sweep', 'Graph API + Purview + Foundry, holds preserved', 'travel_explore', 'var(--g-indigo)'],
    ['04 Review', 'tick exhibits · lock the case room', 'fact_check', 'var(--g-green)'],
    ['05 Report', 'disposition chosen → signed report generated', 'verified', 'var(--g-amber)'],
  ];
  sealed = computed(() => EXHIBITS.filter((e) => this.inv.picked()[e.ex]));
  sentence(t: string) { return t.charAt(0) + t.slice(1).toLowerCase(); }
  planPct = computed(() => (this.inv.plan().length ? (this.inv.planDone() / this.inv.plan().length) * 100 : 0));
}
