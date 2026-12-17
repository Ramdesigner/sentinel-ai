import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import {
  ACTION_COLORS, ACTION_NAMES, AgentId, CASE_DEFS, DEALERS, DEALER_COLOR, DEALER_NAME, LEVEL_COLOR, LEVEL_NAME, WData, WNode, inr, lakh, num,
} from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

interface FlowItem { label: string; color: string; match: (n: WNode) => boolean; action?: number }

/** Command centre: headline numbers, money flow and one panel per agent. */
@Component({
  selector: 'sn-w-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    @let D = data();
    <div class="stack">
      <h2 class="big w-in">{{ headline() }}</h2>

      <div class="kpis">
        @for (k of kpis(); track k.label) {
          <div class="sn-card kpi" [class.hot]="k.hot">
            <b class="sn-num">@if (s.has(k.agent)) { <sn-count [value]="k.value" [decimals]="k.dec" [prefix]="k.pre" [suffix]="k.suf" /> } @else { – }</b>
            <span>{{ k.label }}</span>
          </div>
        }
      </div>

      @if (s.has('adjudicator')) {
        <section class="sn-card">
          <div class="ph"><b>Case files opened</b><span>select one to open the evidence</span></div>
          <div class="cases">
            @for (c of caseCards(); track c.id; let i = $index) {
              <button class="case w-in" [style.animation-delay.s]="i * .06" (click)="s.openCase(c.id)">
                @if (c.img) { <span class="im" [style.background-image]="'url(' + c.img + ')'"></span> }
                @else { <span class="im noimg"><mat-icon>{{ c.icon }}</mat-icon>{{ c.icon === 'speed' ? 'Edited meter reading' : 'Duplicate report pages' }}</span> }
                <span class="pill" [style.--c]="c.color">{{ c.level }}</span>
                <b>{{ c.t }}</b>
                <small>{{ c.meta }}</small>
                <span class="amt sn-num">{{ c.amt }}</span>
              </button>
            }
          </div>
        </section>
      }

      <div class="stage">
        <section class="sn-card">
          <div class="ph"><b>Where the money flows</b><span>approved value · {{ s.has('adjudicator') ? 'click a block or band to drill down' : 'more columns appear as agents report' }}</span></div>
          @if (theatre(); as t) {
            <div class="theatre w-in">
              <i class="beam" aria-hidden="true"></i>
              <span class="scanning sn-mono"><span class="sn-dot sn-dot--pulse"></span>Scanning · {{ t.agent }}</span>
              <h3>{{ t.title }}</h3>
              <p class="lede">{{ t.text }}</p>
              @switch (t.id) {
                @case ('intake') {
                  @for (f of D.ftypes; track f[0]) {
                    <div class="hbar"><span>{{ f[0] }}</span><div class="track"><i class="bar-fill" [style.width.%]="f[1] / D.ftypes[0][1] * 100"></i></div><b class="sn-num">{{ f[1] }}</b></div>
                  }
                }
                @case ('vision') {
                  <div class="mosaic">
                    @for (e of photos(); track e.src; let i = $index) {
                      <div class="w-in" [style.animation-delay.s]="i * .05" [style.background-image]="'url(' + e.src + ')'"><span>×{{ e.n }}</span></div>
                    }
                  </div>
                }
                @case ('document') {
                  <div class="two">
                    @for (e of D.narex[1]; track e.jc) { <div class="quote"><b class="sn-mono">JC {{ e.jc }} · chassis …{{ e.ch }}</b>{{ e.txt }}</div> }
                  </div>
                }
                @case ('pattern') {
                  @for (r of D.rep.list; track r.ch; let i = $index) {
                    <div class="line w-in" [style.animation-delay.s]="i * .25"><span>Chassis …{{ r.ch }}</span><b>{{ r.n }} claims in {{ r.span }} days</b></div>
                  }
                }
                @default {
                  @for (c of caseCards(); track c.id; let i = $index) {
                    <div class="line w-in" [style.animation-delay.s]="i * .2"><span>{{ c.t }}</span><span class="pill" [style.--c]="c.color">{{ c.level }}</span></div>
                  }
                }
              }
            </div>
          } @else if (s.has('intake')) {
            <sn-chart [options]="flow()" [height]="440" (chartClick)="onFlow($event)" />
          } @else {
            <div class="lock"><mat-icon>folder_off</mat-icon><span>Standing by · run the Intake agent to load the claims</span>
              <button class="sn-btn sn-btn--filled" (click)="s.dispatch('intake')"><mat-icon>play_arrow</mat-icon>Run Intake agent</button></div>
          }
        </section>

        <section class="sn-card flags">
          <div class="ph"><b>Red flags raised</b><span>select to list the claims</span></div>
          @if (s.has('pattern')) {
            @for (t of D.typ; track t.id; let i = $index) {
              <button class="flag" (click)="listFlag(i)">
                <span class="f-t">{{ t.name }}</span>
                <span class="f-n sn-num">{{ t.n }}</span>
                <span class="track"><i class="bar-fill" [style.width.%]="t.n / D.typ[0].n * 100"></i></span>
              </button>
            }
          } @else {
            <p class="note">Appears when the Pattern agent reports.</p>
          }
        </section>
      </div>

    </div>
  `,
  styles: [W_STYLES, `
    .kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    .kpi { display: flex; flex-direction: column; gap: 4px; }
    .kpi b { font-size: 24px; font-weight: 600; color: var(--sn-text); }
    .kpi span { font-size: 12px; color: var(--sn-text-2); }
    .kpi.hot b { color: var(--g-red); }
    .stage { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 12px; align-items: stretch; }
    .flag { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; width: 100%; padding: 9px 0; border: 0; border-top: 1px solid var(--sn-border);
      background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }
    .flag:first-of-type { border-top: 0; }
    .flag:hover .f-t { color: var(--sn-text); }
    .f-t { font-size: 12.5px; line-height: 1.35; color: var(--sn-text-2); transition: color .15s; }
    .f-n { font-size: 13px; font-weight: 600; color: var(--sn-text); }
    .flag .track { grid-column: 1 / -1; height: 4px; }
    .lock { height: 440px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: var(--sn-text-2); }
    .lock mat-icon { font-size: 34px; width: 34px; height: 34px; color: var(--sn-text-3); }
    .theatre { position: relative; overflow: hidden; min-height: 440px; display: flex; flex-direction: column; gap: 8px; }
    .beam { position: absolute; left: 0; right: 0; top: 0; height: 70px; pointer-events: none; z-index: 1;
      background: linear-gradient(180deg, transparent, color-mix(in srgb, #ffe600 16%, transparent) 85%, #ffe600 100%);
      border-bottom: 1px solid #ffe600; animation: w-scan 2.4s cubic-bezier(.45, 0, .55, 1) infinite; }
    @keyframes w-scan { from { transform: translateY(-80px); } to { transform: translateY(460px); } }
    .scanning { display: inline-flex; align-items: center; gap: 7px; font-size: 11px; color: var(--sn-primary); }
    .scanning .sn-dot { --c: #ffe600; width: 7px; height: 7px; }
    .theatre h3 { font: 600 16px var(--sn-font-display); color: var(--sn-text); }
    .mosaic { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; }
    .mosaic div { position: relative; aspect-ratio: 4 / 3; border-radius: 6px; background-size: cover; background-position: center; }
    .mosaic span { position: absolute; right: 3px; bottom: 3px; padding: 0 5px; border-radius: 4px; background: #ffe600; color: #1a1a24; font-size: 10px; font-weight: 700; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .quote { font: 400 11px/1.6 var(--sn-mono); color: var(--sn-text-2); border: 1px solid var(--sn-border); border-radius: 8px; padding: 10px; }
    .quote b { display: block; color: var(--sn-primary); font-weight: 600; margin-bottom: 4px; }
    .line { display: flex; justify-content: space-between; gap: 10px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--sn-border); font-size: 12.5px; color: var(--sn-text); }
    @media (max-width: 1400px) { .stage { grid-template-columns: minmax(0, 1fr); } }
    .run { margin: 24px auto; display: flex; }
    .hbar { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) 36px; gap: 10px; align-items: center; width: 100%; padding: 6px 0;
      border: 0; background: none; text-align: left; font: inherit; font-size: 12px; color: var(--sn-text-2); }
    .hbar b { text-align: right; color: var(--sn-text); }
    .hbar.click { cursor: pointer; } .hbar.click:hover span { color: var(--sn-text); }
    .track { height: 7px; border-radius: 4px; background: var(--sn-surface-3); overflow: hidden; }
    .track i { background: linear-gradient(90deg, #ffe600, #ff8a00); }
    .cases { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
    @media (max-width: 1300px) { .cases { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .case { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; padding: 8px 8px 12px; text-align: left; font: inherit; color: inherit;
      border: 1px solid var(--sn-border); border-radius: 12px; background: var(--sn-surface); cursor: pointer; transition: transform .2s, border-color .2s; }
    .case:hover { transform: translateY(-3px); border-color: var(--sn-border-strong); }
    .case .im { width: 100%; height: 96px; border-radius: 8px; background-size: cover; background-position: center; }
    .case .im.noimg { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 11px; color: var(--sn-text-2); background: color-mix(in srgb, #ffe600 10%, var(--sn-surface-2)); }
    .case .im.noimg mat-icon { color: #ffe600; }
    .case b { font-size: 13px; color: var(--sn-text); } .case small { font-size: 11px; color: var(--sn-text-3); }
    .case .amt { font-size: 17px; font-weight: 600; color: var(--sn-text); margin-top: auto; }
  `],
})
export class WarrantyOverview {
  protected readonly s = inject(WarrantyStore);
  protected readonly data = computed(() => this.s.data() as WData);
  protected readonly G = G;
  protected readonly num = num;
  protected readonly lakh = lakh;

  private readonly open = computed(() => {
    const open = CASE_DEFS.filter((c) => c.lvl !== 'l');
    return { n: open.length, amt: open.reduce((t, c) => t + this.data().cases[c.id].amt, 0) };
  });

  protected readonly headline = computed(() => {
    const g = this.data().G, o = this.open();
    if (this.s.has('adjudicator')) return `${g['strict']} of ${g['claims']} claims reuse another vehicle's photograph. ${o.n} case files worth ${lakh(o.amt)} are open.`;
    if (this.s.has('vision')) return `${g['strict']} of ${g['claims']} claims carry a failure photograph that also appears on a different vehicle.`;
    if (this.s.has('intake')) return `${g['files']} files across ${g['folders']} job cards are indexed. The analysis agents can now run.`;
    return 'Six agents are standing by to read every claim and every attachment.';
  });

  protected readonly kpis = computed(() => {
    const D = this.data(), g = D.G;
    const k = (agent: AgentId, value: number, label: string, hot = false, dec = 0, pre = '', suf = '') => ({ agent, value, label, hot, dec, pre, suf });
    return [
      k('intake', g['claims'], 'claims analysed'),
      k('intake', g['value'] / 1e5, 'approved value', false, 1, '₹', ' lakh'),
      k('vision', g['strict'], 'claims sharing a photo with another vehicle', true),
      k('vision', g['strictAmt'] / 1e5, 'value of those claims', true, 1, '₹', ' lakh'),
    ];
  });

  protected readonly theatre = computed(() => {
    const id = this.s.current();
    if (!id) return null;
    const g = this.data().G;
    const copy: Record<AgentId, [string, string]> = {
      intake: [`Opening ${g['folders']} job-card folders`, 'Every file is read in full, including attachments nested inside forwarded e-mails.'],
      vision: [`Fingerprinting ${num(g['images'])} images`, 'A perceptual fingerprint survives resizing, re-saving and pasting into a report.'],
      document: ['Comparing investigation text between vehicles', 'Two different chassis at one dealer, with near-identical wording.'],
      pattern: ['Testing the register for repeats and impossibilities', 'Same chassis returning, odometers that conflict, amounts that match to the paisa.'],
      network: ['Linking job cards and testing dealer against dealer', 'Clusters form inside each dealership. Every pair of dealers is checked for anything in common.'],
      adjudicator: [`Weighing ${g['clusters']} clusters against legitimate explanations`, 'A cluster is closed when the folder itself explains the reuse.'],
    };
    return { id, agent: this.s.agents().find((a) => a.id === id)!.name, title: copy[id][0], text: copy[id][1] };
  });

  protected readonly photos = computed(() => Object.values(this.data().cases).flatMap((c) => c.ev).filter((e) => !e.blur).slice(0, 32));

  protected readonly caseCards = computed(() => {
    const D = this.data();
    return CASE_DEFS.map((c) => {
      const k = D.cases[c.id];
      return { id: c.id, t: c.t, img: k.ev[0]?.src ?? null, icon: k.cmp?.kind === 'gauge' ? 'speed' : 'difference', color: LEVEL_COLOR[c.lvl], level: LEVEL_NAME[c.lvl], amt: lakh(k.amt), meta: `${k.n} claims · ${k.nch} vehicles · ${k.dealer.join(', ')}` };
    });
  });

  private readonly columns = computed<FlowItem[][]>(() => {
    const D = this.data();
    const all: FlowItem[][] = [
      DEALERS.map((k) => ({ label: DEALER_NAME[k], color: DEALER_COLOR[k], match: (n: WNode) => n.d === k })),
      D.cats.map((c, i) => ({ label: c, color: '#8c96c8', match: (n: WNode) => n.k === i })),
      [{ label: 'Photo reused', color: G.red, match: (n: WNode) => n.s === 1 }, { label: 'No photo reuse', color: G.green, match: (n: WNode) => n.s !== 1 }],
      [0, 1, 2, 3, 5, 6].map((i) => ({ label: ACTION_NAMES[i], color: ACTION_COLORS[i], match: (n: WNode) => n.act === i, action: i })),
    ];
    return all.slice(0, this.s.has('adjudicator') ? 4 : this.s.has('vision') ? 3 : 2);
  });

  protected readonly flow = computed(() => {
    const D = this.data(), cols = this.columns();
    return (t: any) => {
      const nodes = cols.flatMap((col, ci) => col.map((it, i) => ({
        name: `${ci}:${i}`, depth: ci, label_: it.label, itemStyle: { color: it.color, borderWidth: 0 },
        value: D.nodes.filter(it.match).reduce((a, n) => a + n.a, 0),
      }))).filter((n) => n.value > 0);
      const links: { source: string; target: string; value: number }[] = [];
      for (let ci = 0; ci < cols.length - 1; ci++) {
        cols[ci].forEach((a, ai) => cols[ci + 1].forEach((b, bi) => {
          const v = D.nodes.reduce((sum, n) => sum + (a.match(n) && b.match(n) ? n.a : 0), 0);
          if (v) links.push({ source: `${ci}:${ai}`, target: `${ci + 1}:${bi}`, value: v });
        }));
      }
      const name = (key: string) => { const [c, i] = key.split(':'); return cols[+c][+i].label; };
      return {
        tooltip: { formatter: (p: any) => p.dataType === 'edge' ? `${name(p.data.source)} → ${name(p.data.target)}<br><b>${lakh(p.value)}</b>` : `${name(p.name)}<br><b>${lakh(p.value)}</b>` },
        series: [{
          type: 'sankey', left: 4, right: 150, top: 8, bottom: 8, nodeWidth: 12, nodeGap: 12, draggable: false, layoutIterations: 0,
          emphasis: { focus: 'adjacency' }, lineStyle: { color: 'gradient', opacity: 0.32, curveness: 0.5 },
          label: { color: t.text, fontSize: 11.5, formatter: (p: any) => name(p.name) },
          data: nodes, links,
        }],
      };
    };
  });

  protected onFlow(p: any) {
    if (!this.s.has('adjudicator') && !this.s.has('intake')) return;
    const cols = this.columns();
    const item = (key: string) => { const [c, i] = key.split(':'); return cols[+c][+i]; };
    if (p.dataType === 'edge') {
      const a = item(p.data.source), b = item(p.data.target);
      this.s.openList(`${a.label} → ${b.label}`, (n) => a.match(n) && b.match(n));
    } else {
      const o = item(p.name);
      if (o.action != null) this.s.view.set('actions');
      else this.s.openList(o.label, o.match);
    }
  }

  protected listFlag(i: number) {
    const t = this.data().typ[i];
    this.s.openList(t.name, (n) => !!((n.fl >> i) & 1), `${lakh(t.amt)} of approved value.`);
  }
}
