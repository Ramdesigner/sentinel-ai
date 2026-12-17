import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { G, MODULES, severityColor } from '../../../core/palette';
import { ChartTokens, barOption, gaugeOption } from '../../../shared/charts/chart';
import {
  ADVERSE, SENTIMENT_SUMMARY, DOC_VIEWERS, TabId, docType, docsOf, emailsOf, narrative, verdictAction, verdictColor, verdictLevel,
} from '../triage.lib';
import { TriTypewriter } from './typewriter.component';
import { TriDocList } from './docs-tab.component';
import { TriFindingModal } from './finding-modal.component';

/** original X1 — Summary tab: verdict, KPI tiles, top findings, doc forensics, COI, comms, trajectory, actions, narrative. */
@Component({
  selector: 'tri-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, TriTypewriter, TriDocList, TriFindingModal],
  template: `
    @let e = it();
    <!-- Verdict -->
    <div class="verdict sn-enter" [style.--c]="vc()">
      <div class="vg"><sn-chart [options]="gaugeOpt()" [height]="64" /><div class="vgl">risk score / 100</div></div>
      <div class="vt">
        <div class="vl"><span class="sn-label">Verdict</span><span class="sn-chip sn-chip--sm lvl" [style.--c]="vc()">{{ level() }}</span></div>
        <div class="act">{{ action() }}</div>
        <div class="vs">{{ e.flags.length }} anomalies · {{ docs().length }} document forensics · {{ emails().length }} email signals · {{ e.coi.linkedEntities.length }} linked entities</div>
      </div>
      <div class="vr">
        <span class="sn-label">Exposure at risk</span>
        <div class="ex sn-num">{{ e.monetaryImpact }}</div>
        <div class="dl sn-mono">{{ delta() > 0 ? '+' : '' }}{{ delta() }} pts in 10 months</div>
      </div>
      <div class="lane-row">
        <span class="lane"><mat-icon class="fill">block</mat-icon>Exit lane: Red · Blocked — frozen pre-disbursement</span>
        <span class="lane-sub sn-mono">Sec 143(12) draft → RegDesk · Rules detect · ML ranks · Agents investigate · Humans decide</span>
      </div>
    </div>

    <!-- KPI tiles -->
    <div class="kpis">
      @for (k of kpis(); track k.label; let i = $index) {
        <div class="kpi sn-enter" [style.--i]="i + 1">
          <div class="kt"><span class="sn-avatar-icon xs" [style.--c]="k.color"><mat-icon>{{ k.icon }}</mat-icon></span><span class="sn-ellipsis">{{ k.label }}</span></div>
          <div class="kv sn-num"><sn-count [value]="k.value" /></div>
          <div class="ks">
            @if (k.docIcons) {
              @for (d of docs(); track d.id) { <mat-icon class="xs" [style.color]="dt(d.type).c" [matTooltip]="d.type">{{ dt(d.type).icon }}</mat-icon> }
              @if (!docs().length) { none }
            } @else { {{ k.sub }} }
          </div>
        </div>
      }
    </div>

    <!-- Top findings -->
    <div class="sn-card sn-enter" style="--i:5">
      <sn-section-title icon="flag" title="Top findings — ranked by severity × exposure" [color]="red">
        <span class="sn-faint sn-xs">{{ e.flags.length }} total · click one for detail</span>
      </sn-section-title>
      <div class="rows">
        @for (m of e.flags.slice(0, 4); track $index; let h = $index) {
          <button class="finding" (click)="selFlag.set(h)">
            <span class="fnum sn-mono">{{ h + 1 }}</span>
            <span class="fb">
              <span class="fr"><span class="frule">{{ m.rule }}</span><sn-severity [level]="m.severity" [small]="true" /></span>
              <span class="fd">{{ m.detail }}</span>
            </span>
            <mat-icon class="chev">chevron_right</mat-icon>
          </button>
        }
        @if (e.flags.length > 4) {
          <button class="more" (click)="openTab.emit('flags')">+{{ e.flags.length - 4 }} more findings — open Red flags<mat-icon class="xs">arrow_forward</mat-icon></button>
        }
      </div>
    </div>

    <!-- Document forensics -->
    @if (docs().length) {
      <div class="sn-card sn-enter" style="--i:6">
        <sn-section-title icon="document_scanner" [title]="'Document forensics — ' + docs().length + ' anomal' + (docs().length === 1 ? 'y' : 'ies') + ' detected'" [color]="orange">
          <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon>photo_camera</mat-icon>{{ withEvidence() }} with visual evidence</span>
        </sn-section-title>
        <div class="types">
          @for (t of docTypes(); track t.type) {
            <span class="sn-chip sn-chip--sm" [style.--c]="dt(t.type).c"><mat-icon>{{ dt(t.type).icon }}</mat-icon>{{ t.type.replace('_', ' ') }} × {{ t.n }}</span>
          }
        </div>
        <tri-doc-list [docs]="docs()" />
      </div>
    }

    <!-- COI + Communication signals -->
    <div class="g2">
      <div class="sn-card sn-card--accent sn-enter" style="--i:7" [style.--accent]="coiColor()">
        <sn-section-title icon="diversity_3" title="Conflict of interest" [color]="coiColor()" />
        <span class="sn-chip sn-chip--sm" [style.--c]="coiColor()">{{ e.coi.status }}</span>
        <div class="txt">{{ e.coi.detail }}</div>
        @if (e.coi.linkedEntities.length) {
          <div class="sn-overline mt">Linked entities ({{ e.coi.linkedEntities.length }})</div>
          <div class="chips">
            @for (x of e.coi.linkedEntities; track $index) { <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon>link</mat-icon>{{ x }}</span> }
          </div>
        }
        @if (e.coi.relatedPartyTxn) {
          <div class="rpt"><mat-icon class="xs">warning</mat-icon><b>Related-party transaction:</b><span class="sn-mono">{{ e.coi.relatedPartyTxn }}</span></div>
        }
      </div>
      <div class="sn-card sn-card--accent sn-enter" style="--i:8" [style.--accent]="red">
        <sn-section-title icon="mark_email_unread" title="Communication signals" [color]="red" />
        @if (!emails().length) {
          <div class="txt sn-faint"><i>No relevant emails found.</i></div>
        } @else {
          <div class="txt">{{ emails().length }} relevant emails identified via Graph API + Purview, including {{ adverse() }} flagged for adverse sentiment.</div>
          <div class="rows mt">
            @for (m of emails().slice(0, 3); track m.id) {
              <div class="sig">
                <div class="sn-row"><span class="sn-chip sn-chip--sm" [style.--c]="sent(m.sentiment)">{{ m.sentiment }}</span><span class="sn-mono sn-faint sn-xs">{{ m.date }}</span></div>
                <div class="ssub">“{{ m.subject }}”</div>
              </div>
            }
            @if (emails().length > 3) { <button class="more" (click)="openTab.emit('emails')">+{{ emails().length - 3 }} more — open Emails<mat-icon class="xs">arrow_forward</mat-icon></button> }
          </div>
        }
      </div>
    </div>

    <!-- Trajectory + cross-entity -->
    <div class="g2">
      <div class="sn-card sn-enter" style="--i:9">
        <sn-section-title icon="trending_up" title="Risk trajectory — 10 months" [color]="blue">
          <span class="sn-num dlt" [style.color]="delta() > 0 ? red : green">{{ delta() > 0 ? '+' : '' }}{{ delta() }} pts</span>
        </sn-section-title>
        <sn-chart [options]="trajOpt()" [height]="180" />
        <div class="sn-row-between trend sn-mono">
          <span>{{ e.trajectory[0] }} → {{ e.trajectory[e.trajectory.length - 1] }}</span>
          <span [style.color]="delta() >= 20 ? red : null">
            @if (delta() >= 20) { <mat-icon class="xs">warning</mat-icon> Steep climb } @else if (delta() >= 10) { Climbing } @else { Stable }
          </span>
        </div>
      </div>
      <div class="sn-card sn-enter" style="--i:10">
        <sn-section-title icon="public" title="Cross-entity footprint" [color]="indigo" />
        <div class="rows">
          @for (m of e.crossEntity; track $index) {
            <div class="xe">
              <span class="sn-chip sn-chip--sm sn-chip--outline">{{ m.entity }}</span>
              <span class="xl">{{ m.label }}</span>
            </div>
          }
        </div>
      </div>
    </div>

    <!-- Recommended actions -->
    <div class="sn-card sn-card--accent sn-enter" style="--i:11" [style.--accent]="vc()">
      <sn-section-title icon="bolt" [title]="'Recommended actions — ' + action()" [color]="vc()" />
      <div class="acts">
        @for (m of actions(); track m.n) {
          <div class="ra" [style.--c]="m.c">
            <span class="fnum sn-mono">{{ m.n }}</span>
            <div class="rb"><div class="rat">{{ m.t }}</div><div class="rad">{{ m.d }}</div></div>
          </div>
        }
      </div>
    </div>

    <!-- Narrative -->
    <div class="sn-card sn-enter narr" style="--i:12">
      <sn-section-title icon="auto_awesome" title="Investigator narrative" [color]="purple" />
      <div class="ntext sn-console"><tri-typewriter [text]="story()" [speed]="2" /></div>
    </div>

    @if (selFlag() !== null) {
      <tri-finding-modal [it]="e" [index]="selFlag()!" (close)="selFlag.set(null)" (indexChange)="selFlag.set($event)" (goTab)="openTab.emit($event)" />
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .verdict { --c: var(--g-red); display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: 12px 16px 12px 10px; border-radius: var(--sn-r);
      background: color-mix(in srgb, var(--c) 5%, var(--sn-surface));
      border: 1px solid color-mix(in srgb, var(--c) 28%, var(--sn-border)); box-shadow: var(--sn-shadow-1); }
    .vg { width: 84px; flex: none; }
    .vgl { font-size: 10.5px; color: var(--sn-text-3); text-align: center; margin-top: -4px; }
    .vt { flex: 1; min-width: 220px; }
    .vl { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .lvl { font-weight: 600; }
    .lane-row { flex-basis: 100%; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 0 0 4px; margin-left: -4px;
      border-top: 1px solid color-mix(in srgb, var(--c) 18%, var(--sn-border)); }
    .lane { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px; border-radius: 6px; font: 500 11.5px var(--sn-font);
      color: var(--g-red); background: color-mix(in srgb, var(--g-red) 8%, var(--sn-surface)); }
    .lane mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .lane-sub { font-size: 11px; color: var(--sn-text-3); flex: 1; min-width: 200px; }
    .act { font: 600 16px/1.25 var(--sn-font-display); letter-spacing: -0.01em; margin-top: 5px; color: var(--sn-text); }
    .vs { font-size: 12px; color: var(--sn-text-2); margin-top: 3px; }
    .vr { text-align: right; flex: none; }
    .ex { font-size: 22px; color: var(--sn-text); margin-top: 3px; line-height: 1.05; }
    .dl { font-size: 11px; color: var(--sn-text-2); margin-top: 3px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
    .g2 { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .g2 > * { min-width: 0; }
    .kpi { padding: 12px 14px; border-radius: var(--sn-r); background: var(--sn-surface); border: 1px solid var(--sn-border); box-shadow: var(--sn-shadow-1); min-width: 0; }
    .kt { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--sn-text-2); font-weight: 500; min-width: 0; }
    .kv { font-size: 22px; color: var(--sn-text); margin-top: 8px; line-height: 1; }
    .ks { font-size: 11.5px; color: var(--sn-text-3); margin-top: 6px; display: flex; gap: 2px; align-items: center; min-height: 16px; }
    .rows { display: flex; flex-direction: column; }
    .rows > * + * { border-top: 1px solid var(--sn-border); }
    .mt { margin-top: 12px; }
    .finding { display: flex; gap: 10px; width: 100%; padding: 9px 6px; border: 0; background: none; text-align: left; font: inherit; color: inherit;
      cursor: pointer; border-radius: 0; transition: background .15s; }
    .finding:hover { background: var(--sn-surface-2); }
    .finding .chev { flex: none; align-self: center; color: var(--sn-text-3); font-size: 18px; width: 18px; height: 18px; }
    .fnum { width: 20px; height: 20px; flex: none; border-radius: 6px; display: grid; place-items: center; font-size: 11px; font-weight: 600;
      color: var(--sn-text-2); background: var(--sn-surface-3); }
    .fb { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .fr { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .frule { font: 500 13px var(--sn-font-display); color: var(--sn-text); }
    .fd { font-size: 12px; color: var(--sn-text-2); margin-top: 3px; line-height: 1.5; }
    .more { display: inline-flex; align-items: center; justify-content: center; gap: 4px; width: 100%; font: 500 12px var(--sn-font); color: var(--sn-text-2);
      padding: 9px 0 3px; border: 0; background: none; cursor: pointer; border-radius: 0; }
    .more:hover { color: var(--sn-text); }
    .types { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
    .txt { font-size: 12.5px; color: var(--sn-text-2); margin-top: 10px; line-height: 1.55; }
    .chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
    .rpt { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 12px; padding: 7px 10px; border-radius: 8px; font-size: 12px; color: var(--g-red);
      background: color-mix(in srgb, var(--g-red) 5%, var(--sn-surface)); border: 1px solid color-mix(in srgb, var(--g-red) 20%, transparent); }
    .rpt b { font-weight: 600; }
    .rpt .sn-mono { color: var(--sn-text); }
    .sig { padding: 8px 2px; }
    .ssub { font-size: 12.5px; color: var(--sn-text); margin-top: 4px; font-style: italic; }
    .dlt { font-size: 13px; }
    .trend { margin-top: 8px; font-size: 11px; color: var(--sn-text-2); }
    .trend span { display: inline-flex; align-items: center; gap: 4px; }
    .xe { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 2px; }
    .xl { font-size: 12.5px; color: var(--sn-text); text-align: right; flex: 1; min-width: 0; }
    .acts { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; }
    .ra { --c: var(--g-blue); display: flex; gap: 10px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--sn-border); background: var(--sn-surface); min-width: 0; }
    .ra .fnum { color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }
    .rb { min-width: 0; }
    .rat { font: 600 12.5px var(--sn-font-display); color: var(--sn-text); }
    .rad { font-size: 12px; color: var(--sn-text-2); margin-top: 3px; line-height: 1.5; }
    .ntext { font-size: 11.5px; line-height: 1.75; color: var(--sn-text); }
  `,
})
export class TriSummary {
  it = input.required<any>();
  openTab = output<TabId>();
  selFlag = signal<number | null>(null);

  constructor() {
    effect(() => { this.it().id; untracked(() => this.selFlag.set(null)); });
  }

  red = G.red; orange = G.orange; blue = G.blue; green = G.green; indigo = G.indigo; purple = G.purple;
  dt = docType;
  sent = (s: string) => SENTIMENT_SUMMARY[s] ?? G.indigo;
  hasViewer = (id: string) => !!DOC_VIEWERS[id];

  docs = computed(() => docsOf(this.it()));
  emails = computed(() => emailsOf(this.it()));
  vc = computed(() => verdictColor(this.it().riskScore));
  level = computed(() => verdictLevel(this.it().riskScore));
  action = computed(() => verdictAction(this.it().riskScore));
  delta = computed(() => { const t = this.it().trajectory; return t[t.length - 1] - t[0]; });
  adverse = computed(() => this.emails().filter((m) => ADVERSE.includes(m.sentiment)).length);
  withEvidence = computed(() => this.docs().filter((m) => DOC_VIEWERS[m.id]).length);
  docTypes = computed(() => {
    const d = this.docs();
    return [...new Set(d.map((m) => m.type as string))].map((type) => ({ type, n: d.filter((z) => z.type === type).length }));
  });
  coiColor = computed(() => (this.it().coi.status === 'NO CONFLICT' ? G.green : G.purple));
  story = computed(() => narrative(this.it()));

  /** Compact semicircle verdict gauge (ECharts). */
  gaugeOpt = computed(() => {
    const base = gaugeOption(this.it().riskScore, this.vc());
    return (t: ChartTokens) => {
      const o: any = base(t);
      const s0 = o.series[0];
      s0.progress.width = 7;
      s0.axisLine.lineStyle.width = 7;
      s0.detail.fontSize = 18;
      s0.detail.offsetCenter = [0, '8%'];
      return o;
    };
  });

  /** 10-month risk trajectory as coloured columns (was hand-drawn CSS bars). */
  trajOpt = computed(() => {
    const e = this.it();
    const months: string[] = e.trajectoryMonths || [];
    const data = (e.trajectory as number[]).map((v, i) => ({ label: months[i] || `M${i + 1}`, value: v, color: verdictColor(v) }));
    const base = barOption(data, G.blue, { barWidth: 22 });
    return (t: ChartTokens) => {
      const o: any = base(t);
      o.xAxis = { ...o.xAxis, axisLabel: { ...o.xAxis.axisLabel, formatter: (v: string) => String(v).slice(0, 3) } };
      o.grid = { top: 20 };
      return o;
    };
  });

  kpis = computed(() => {
    const e = this.it();
    const crit = e.flags.filter((m: any) => m.severity === 'Critical').length;
    const high = e.flags.filter((m: any) => m.severity === 'High').length;
    return [
      { label: 'Critical flags', value: crit, color: G.red, icon: 'report', sub: `+ ${high} high`, docIcons: false },
      { label: 'Document forensics', value: this.docs().length, color: G.orange, icon: 'document_scanner', sub: '', docIcons: true },
      { label: 'Email signals', value: this.emails().length, color: G.indigo, icon: 'mail', sub: `${this.adverse()} suspicious`, docIcons: false },
      {
        label: 'Linked entities', value: e.coi.linkedEntities.length, color: G.purple, icon: 'hub', docIcons: false,
        sub: e.coi.status === 'CONFLICT DETECTED' ? 'COI confirmed' : e.coi.status === 'POTENTIAL CONFLICT' ? 'COI suspected' : 'clean',
      },
    ];
  });

  actions = computed(() => {
    const e = this.it();
    const r = this.docs(), s = this.emails();
    const c = e.flags.filter((m: any) => m.severity === 'Critical'), u = e.flags.filter((m: any) => m.severity === 'High');
    const eType = MODULES[e.module].eType;
    if (e.riskScore >= 80)
      return [
        { n: 1, t: 'Suspend', d: 'Immediately freeze transactions / block vendor / disable employee access', c: G.red },
        { n: 2, t: 'Forensic audit', d: `Deep-dive on ${r.length} document anomalies + ${s.length} email trails`, c: G.orange },
        { n: 3, t: 'COI escalation', d: `Escalate ${e.coi.linkedEntities.length} linked entities to Group CAE + Audit Committee`, c: G.purple },
        { n: 4, t: 'Cross-entity scan', d: `Check exposure across ${e.crossEntity.length} other entities for same patterns`, c: G.blue },
        { n: 5, t: 'Regulatory', d: 'Assess SFIO / RBI / IRDAI reporting obligations within 7 days', c: G.amber },
        { n: 6, t: 'Formal response', d: `${eType} show-cause notice — written response within 7 days`, c: G.indigo },
      ];
    if (e.riskScore >= 60)
      return [
        { n: 1, t: 'Investigate', d: `Targeted forensic review of ${c.length + u.length} flagged items`, c: G.amber },
        { n: 2, t: 'Enhanced monitoring', d: 'Daily transaction review for next 90 days', c: G.blue },
        { n: 3, t: 'COI review', d: 'Governance review of linked-party relationships', c: G.purple },
        { n: 4, t: 'Compliance evidence', d: 'Collect contemporaneous documentation', c: G.indigo },
      ];
    return [
      { n: 1, t: 'Monitor', d: 'Watchlist with weekly review cadence', c: G.blue },
      { n: 2, t: 'Diversify', d: 'Reduce single-source concentration risk', c: G.indigo },
      { n: 3, t: 'Periodic review', d: 'Quarterly assessment for trend reversal', c: G.green },
    ];
  });
  sev = severityColor;
}
