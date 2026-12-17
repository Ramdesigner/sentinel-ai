import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { AGENT_ORDER, AgentId, CASE_DEFS, DEALER_NAME, LEVEL_COLOR, LEVEL_NAME, WData, WARRANTY_MODULE, lakh, num, warrantyScore, reuseFact } from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { WarrantyCaseFile } from './case-file.component';
import { W_STYLES } from './warranty.styles';

interface Line { who: string; text: string; finding: boolean }

/** Triage workspace for one warranty case: the six agents reopen the file, then the verdict and evidence. */
@Component({
  selector: 'sn-w-triage-case',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, WarrantyCaseFile],
  template: `
    @if (s.data()) {
      @let f = file();
      <div class="case">
        <div class="head">
          <div class="txt">
            <div class="chips">
              <span class="sn-chip sn-chip--sm" [style.--c]="M.color"><mat-icon>{{ M.icon }}</mat-icon>Warranty</span>
              <span class="sn-mono id">{{ f.id }} · rank #{{ rank() }}</span>
              <span class="pill" [style.--c]="f.color">{{ f.level }}</span>
            </div>
            <h2>{{ f.def.t }}</h2>
            <div class="meta"><span>{{ f.def.s }} · {{ f.dealers }}</span><span class="dot">·</span><b>{{ f.amt }}</b><span class="faint">approved value</span></div>
          </div>
          <div class="score" [style.--c]="f.color" matTooltip="Risk score — higher means riskier">
            <b class="sn-num">{{ f.score }}</b><span>Risk score<br />out of 100</span>
          </div>
          <button class="sn-btn sn-btn--filled run" [disabled]="running()" (click)="run()">
            @if (running()) { <mat-icon class="sn-spin">progress_activity</mat-icon>Investigating… }
            @else if (complete()) { <mat-icon>replay</mat-icon>Re-run }
            @else { <mat-icon class="fill">play_arrow</mat-icon>Run investigation }
          </button>
        </div>

        <div class="flow" [class.pre]="idle()">
        <ol class="agents" [class.compact]="complete()" [class.running]="running()" aria-label="Agents">
          @for (a of cards(); track a.id; let i = $index) {
            <li class="w-in" [class.done]="a.state === 'done'" [class.active]="a.state === 'run'" [class.wait]="a.state === 'wait'" [class.hit]="a.hit"
                [style.animation-delay.s]="i * .04" [matTooltip]="complete() ? a.full : ''" matTooltipShowDelay="300">
              <div class="a-top">
                <span class="ring"><mat-icon>{{ a.state === 'done' ? (a.hit ? 'flag' : 'check') : a.icon }}</mat-icon></span>
                <span class="a-nm"><small>Step {{ i + 1 }}
                  @if (a.state === 'run') { <span class="tag busy">Working</span> }
                  @else if (a.state === 'done') { <span class="tag" [class.hit]="a.hit">{{ a.hit ? 'Red flag' : 'Clear' }}</span> }</small><b>{{ a.name }}</b></span>
              </div>
              @if (!complete()) {
                @if (a.state === 'run' && !a.text) { <span class="shim"><i></i><i></i></span> }
                @else { <p>{{ a.text || a.does }}</p> }
              }
            </li>
          }
        </ol>
        @if (idle()) {
          <aside class="guide w-in">
            <span class="g-ic"><mat-icon>smart_toy</mat-icon></span>
            <h3>Six AI agents investigate this case</h3>
            <p class="g-sub">Each agent checks one thing in the {{ f.c.n }} job cards behind this case and reports a red flag or all clear.</p>
            <ol class="g-steps">
              <li><span>1</span>Press <b>Run investigation</b></li>
              <li><span>2</span>Watch each agent report, step by step</li>
              <li><span>3</span>Review the verdict, photos and claims, then decide</li>
            </ol>
            <button class="sn-btn sn-btn--filled g-run" (click)="run()"><mat-icon class="fill">play_arrow</mat-icon>Run investigation</button>
            <div class="g-get">
              <span class="sn-label">You will get</span>
              <div><mat-icon>gavel</mat-icon>Verdict and recommended action</div>
              <div><mat-icon>photo_library</mat-icon>Evidence photos as filed</div>
              <div><mat-icon>table_rows</mat-icon>Every claim behind the case</div>
            </div>
          </aside>
        }
        </div>

        @if (complete()) {
          <section class="sn-card verdict w-in" [style.--c]="f.color">
            <span class="ic"><mat-icon class="fill">{{ f.def.lvl === 'l' ? 'verified' : 'gavel' }}</mat-icon></span>
            <div>
              <span class="sn-label">Verdict · {{ f.level }}</span>
              <p class="one">{{ f.one }}</p>
              <p class="act"><b>Recommended action.</b> {{ f.def.a }}</p>
            </div>
            <div class="vfacts">
              @for (x of f.facts; track x[1]) { <div><b class="sn-num">{{ x[0] }}</b><span>{{ x[1] }}</span></div> }
            </div>
          </section>
          <sn-w-case-file [caseId]="caseKey()" [showHeader]="false" [showFacts]="false" />
        }
      </div>
    } @else {
      <section class="sn-card intro"><mat-icon class="sn-spin">progress_activity</mat-icon><p>Loading the warranty claim register…</p></section>
    }
  `,
  styles: [W_STYLES, `
    .case { display: flex; flex-direction: column; gap: 12px; min-width: 0; padding-bottom: 16px; }
    .head { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .txt { flex: 1; min-width: 260px; }
    .chips { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .chips mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .id { font-size: 11px; color: var(--sn-text-3); }
    h2 { margin-top: 6px; font: 600 20px/1.25 var(--sn-font-display); letter-spacing: -.015em; color: var(--sn-text); }
    .meta { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; font-size: 12.5px; color: var(--sn-text-2); }
    .meta b { color: var(--sn-text); } .dot, .faint { color: var(--sn-text-3); }
    .score { display: flex; align-items: center; gap: 8px; }
    .score b { font-size: 30px; font-weight: 600; color: var(--c); }
    .score span { font-size: 11px; line-height: 1.3; color: var(--sn-text-2); }
    .run { min-width: 160px; justify-content: center; }
    .agents { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .agents li { position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 118px; padding: 14px 16px;
      border: 1px solid var(--sn-border); border-radius: 12px; background: var(--sn-surface); transition: border-color .25s, background .25s, opacity .25s; }
    .agents.running li.wait { opacity: .5; }
    .agents li.active { border-color: #ffe600; background: color-mix(in srgb, #ffe600 5%, var(--sn-surface)); }
    .agents li.active::after { content: ''; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, transparent, color-mix(in srgb, #ffe600 16%, transparent), transparent); animation: a-sweep 1.4s linear infinite; }
    @keyframes a-sweep { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
    .agents li.hit { border-color: color-mix(in srgb, #ff8a00 50%, var(--sn-border)); }
    .a-top { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .a-top b { min-width: 0; font-size: 14px; font-weight: 600; color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ring { flex: none; width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, #ffe600 12%, transparent); }
    .ring mat-icon { font-size: 24px; width: 24px; height: 24px; color: #ffe600; }
    .running .wait .ring { background: var(--sn-surface-3); } .running .wait .ring mat-icon { color: var(--sn-text-3); }
    .a-nm { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .a-nm small { display: flex; align-items: center; gap: 6px; white-space: nowrap; font-size: 10.5px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--sn-text-3); }
    .active .ring { border-radius: 50%; background: conic-gradient(#ffe600 0 70%, var(--sn-surface-3) 0); animation: a-spin 1s linear infinite; }
    .active .ring mat-icon { color: #ffe600; animation: a-spin 1s linear infinite reverse; }
    .active .ring { position: relative; } .active .ring mat-icon { position: relative; }
    .active .ring::before { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: var(--sn-surface); }
    @keyframes a-spin { to { transform: rotate(360deg); } }
    .done .ring { background: color-mix(in srgb, var(--g-green) 18%, transparent); } .done .ring mat-icon { color: var(--g-green); }
    .hit .ring { background: color-mix(in srgb, #ff8a00 18%, transparent); } .hit .ring mat-icon { color: #ff8a00; }
    .tag { flex: none; width: max-content; text-transform: none; letter-spacing: 0; padding: 1px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 600; color: var(--g-green); background: color-mix(in srgb, var(--g-green) 14%, transparent); }
    .tag.hit { color: #ff8a00; background: color-mix(in srgb, #ff8a00 15%, transparent); }
    .tag.busy { color: #1a1a24; background: #ffe600; }
    .agents p { font-size: 12.5px; line-height: 1.5; color: var(--sn-text-2); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .agents li.done p { color: var(--sn-text); }
    .shim { display: flex; flex-direction: column; gap: 6px; }
    .shim i { display: block; height: 8px; border-radius: 4px; background: var(--sn-surface-3); }
    .shim i:last-child { width: 60%; }
    .agents.compact { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
    .agents.compact li { min-height: 0; padding: 9px 10px; }
    .agents.compact .ring { width: 30px; height: 30px; border-radius: 9px; } .agents.compact .ring mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .agents.compact .a-nm small { display: none; }
    .agents.compact .a-top b { font-size: 12px; }
    .agents.compact .tag { display: none; }
    .done .ring, .hit .ring { border-radius: 50%; }
    .flow.pre { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 12px; align-items: start; }
    .flow.pre .agents { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .guide { display: flex; flex-direction: column; gap: 12px; padding: 18px; border-radius: 14px;
      border: 1px solid color-mix(in srgb, #ffe600 35%, var(--sn-border)); background: linear-gradient(180deg, color-mix(in srgb, #ffe600 6%, var(--sn-surface)), var(--sn-surface)); }
    .g-ic { width: 48px; height: 48px; border-radius: 14px; display: grid; place-items: center; background: #ffe600; }
    .g-ic mat-icon { font-size: 28px; width: 28px; height: 28px; color: #1a1a24; }
    .guide h3 { font: 600 16px/1.3 var(--sn-font-display); color: var(--sn-text); }
    .g-sub { font-size: 12.5px; line-height: 1.55; color: var(--sn-text-2); }
    .g-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .g-steps li { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--sn-text); }
    .g-steps span { flex: none; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 700;
      background: var(--sn-surface-3); color: #ffe600; }
    .g-run { justify-content: center; height: 40px; font-size: 14px; }
    .g-get { display: flex; flex-direction: column; gap: 7px; padding-top: 12px; border-top: 1px solid var(--sn-border); }
    .g-get div { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--sn-text-2); }
    .g-get mat-icon { font-size: 17px; width: 17px; height: 17px; color: #ffe600; }
    :host { container-type: inline-size; }
    @container (max-width: 820px) {
      .flow.pre { grid-template-columns: minmax(0, 1fr); }
      .flow.pre .guide { order: -1; display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; column-gap: 14px; row-gap: 10px; align-items: center; }
      .guide h3 { grid-column: 2; grid-row: 1; align-self: end; } .guide .g-sub { grid-column: 2; grid-row: 2; align-self: start; }
      .guide .g-ic { grid-row: 1 / span 2; } .guide .g-run { grid-column: 3; grid-row: 1 / span 2; padding: 0 18px; }
      .guide .g-steps { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; gap: 8px 18px; } .guide .g-get { display: none; }
    }
    @container (max-width: 820px) { .agents { grid-template-columns: repeat(2, minmax(0, 1fr)); } .agents.compact { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .verdict { flex-wrap: wrap; } .vfacts { padding-left: 0; border-left: 0; grid-template-columns: repeat(4, auto); width: 100%; } }
    .verdict { display: flex; gap: 12px; align-items: flex-start; border-left: 3px solid var(--c); }
    .verdict > div:nth-child(2) { flex: 1; min-width: 0; }
    .vfacts { flex: none; display: grid; grid-template-columns: repeat(2, minmax(84px, auto)); gap: 10px 18px; padding-left: 16px; border-left: 1px solid var(--sn-border); }
    .vfacts div { display: flex; flex-direction: column; } .vfacts b { font-size: 18px; font-weight: 600; color: var(--sn-text); } .vfacts span { font-size: 11px; color: var(--sn-text-3); }
    .verdict .ic { flex: none; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--c); }
    .one { margin-top: 4px; font: 500 15px/1.45 var(--sn-font-display); color: var(--sn-text); }
    .act { margin-top: 6px; font-size: 12.5px; line-height: 1.55; color: var(--sn-text-2); } .act b { color: var(--sn-text); }
    .intro { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 36px 24px; }
    .intro h3 { font: 600 16px var(--sn-font-display); color: var(--sn-text); }
    .intro p { max-width: 560px; font-size: 13px; line-height: 1.6; color: var(--sn-text-2); }
  `],
})
export class WarrantyTriageCase {
  readonly caseKey = input.required<string>();
  readonly rank = input(1);
  protected readonly s = inject(WarrantyStore);
  protected readonly M = WARRANTY_MODULE;
  protected readonly agents = computed(() => this.s.agents());

  protected readonly running = signal(false);
  protected readonly complete = signal(false);
  protected readonly step = signal(0);
  protected readonly lines = signal<Line[]>([]);
  private token = 0;

  constructor() {
    void this.s.load();
    // A new case starts fresh.
    effect(() => {
      this.caseKey();
      untracked(() => this.reset());
    });
    inject(DestroyRef).onDestroy(() => this.token++);
  }

  protected readonly file = computed(() => {
    const D = this.s.data() as WData;
    const def = CASE_DEFS.find((d) => d.id === this.caseKey()) ?? CASE_DEFS[0];
    const c = D.cases[def.id];
    return {
      def, c, id: 'WAR-' + def.id.toUpperCase(), color: LEVEL_COLOR[def.lvl], level: LEVEL_NAME[def.lvl], one: def.one(c),
      amt: lakh(c.amt), score: def.score ?? warrantyScore(def.lvl, c.amt), dealers: c.dealer.map((x) => 'Dealer ' + x).join(', '),
      facts: [[String(c.n), 'claims'], [String(c.nch), 'vehicles'], [lakh(c.amt), 'approved'], reuseFact(c)],
    };
  });

  protected readonly idle = computed(() => !this.running() && !this.complete());

  /** One card per agent: waiting, working (latest line) or done (its finding). */
  protected readonly cards = computed(() => {
    const lines = this.lines(), step = this.step(), run = this.running(), done = this.complete();
    return this.agents().map((a, i) => {
      const mine = lines.filter((l) => l.who === a.id);
      const last = mine.at(-1), hit = mine.some((l) => l.finding);
      const state = done || i < step ? 'done' : run && i === step ? 'run' : 'wait';
      const text = last ? last.text.replace(/^verdict: [^·]*· /, '') : '';
      return { id: a.id, icon: a.icon, name: a.name.replace(' agent', ''), does: a.does, state, hit: state === 'done' && hit, text, full: text || a.does };
    });
  });

  private reset() {
    this.token++;
    this.running.set(false);
    this.complete.set(false);
    this.step.set(0);
    this.lines.set([]);
  }

  /** What each agent says about this case: a routine line, then the case's own findings. */
  private script(): [AgentId, Line[]][] {
    const { def, c } = this.file();
    const D = this.s.data() as WData;
    const steps = def.steps(c);
    const findings = (prefix: string) => steps.filter((x) => x[0].startsWith(prefix)).map((x) => ({ who: prefix.toLowerCase(), text: x[1], finding: true }));
    const dealer = c.dealer.map((d) => Object.keys(DEALER_NAME).find((k) => DEALER_NAME[k] === 'Dealer ' + d) ?? d);
    const cluster = D.clusters.filter((k) => k.case === def.id);
    return [
      ['intake', [{ who: 'intake', text: `opening ${c.n} job-card folders · ${c.nch} vehicles · ${c.ncust} customers · ${c.d0} to ${c.d1}`, finding: false }]],
      ['vision', [{ who: 'vision', text: c.nimg ? `fingerprinting the attached photographs · ${c.nimg} recur on other vehicles` : 'fingerprinting the attached photographs · comparing each against the other job card', finding: false }, ...findings('Vision')]],
      ['document', [{ who: 'document', text: c.nfile ? `${c.nfile} identical document${c.nfile > 1 ? 's' : ''} across these job cards` : 'comparing reports and investigation text between the job cards', finding: !!c.nfile }, ...findings('Document')]],
      ['pattern', [{ who: 'pattern', text: `odometers ${num(c.kmmin)} to ${num(c.kmmax)} km · registrations ${c.states.join(', ')}`, finding: false }, ...findings('Pattern')]],
      ['network', [{ who: 'network', text: `${cluster.length || 1} evidence cluster${cluster.length > 1 ? 's' : ''} · inside ${dealer.length > 1 ? dealer.length + ' dealerships, not linked to each other' : 'one dealership'} · 0 links to other dealers`, finding: false }]],
      ['adjudicator', [...findings('Adjudicator'), { who: 'adjudicator', text: `verdict: ${LEVEL_NAME[def.lvl].toLowerCase()} · ${def.a}`, finding: true }]],
    ];
  }

  protected async run() {
    this.reset();
    const t = ++this.token;
    this.running.set(true);
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const plan = this.script();
    for (let i = 0; i < AGENT_ORDER.length; i++) {
      this.step.set(i);
      for (const line of plan[i][1]) {
        await wait(650);
        if (t !== this.token) return;
        this.lines.update((l) => [...l, line]);
      }
      await wait(350);
      if (t !== this.token) return;
    }
    this.step.set(AGENT_ORDER.length);
    this.running.set(false);
    this.complete.set(true);
  }
}
