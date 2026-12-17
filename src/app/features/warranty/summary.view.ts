import { PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { DEALERS, DEALER_COLOR, DEALER_NAME, STATES, WData, WNode, lakh } from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';
import { WarrantyPeople } from './people.view';

/** Pre-projected state outlines (public/warranty/india.json, simplified from DataMeet India, CC BY 4.0). */
interface IndiaMap { w: number; h: number; credit: string; states: Record<string, { d: string; x: number; y: number }> }

const REGIONS = ['North', 'West', 'East', 'North-East', 'South', 'Not mapped'];
const regionOf = (st: string) => STATES[st]?.r ?? 'Not mapped';
const sum = (ns: WNode[]) => ns.reduce((a, n) => a + n.a, 0);
const flagged = (n: WNode) => n.n > 0;

/** Triage › Warranty › Summary: the claim register at a glance. */
@Component({
  selector: 'sn-w-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, PercentPipe, WarrantyPeople],
  template: `
    <nav class="sub" role="tablist" aria-label="Summary views">
      <button role="tab" [class.on]="sub() === 'overall'" [attr.aria-selected]="sub() === 'overall'" (click)="sub.set('overall')"><mat-icon>space_dashboard</mat-icon>Overall summary</button>
      <button role="tab" [class.on]="sub() === 'people'" [attr.aria-selected]="sub() === 'people'" (click)="sub.set('people')"><mat-icon>groups</mat-icon>CSM, SSM & channel partner</button>
    </nav>
    @if (sub() === 'people') { <sn-w-people /> }
    @else if (data(); as D) {
    <div class="top">
      <section class="sn-card loc">
        <div class="ph"><b>Location-wise claim amount</b><span>by vehicle registration · select a state</span></div>
        <div class="map">
          @if (map(); as g) {
            <svg [attr.viewBox]="'0 0 ' + g.w + ' ' + g.h" role="img" aria-label="Map of India shaded by claim amount per registration state">
              @for (t of shapes(); track t.k) {
                <path [attr.d]="t.d" [class.has]="t.amt > 0" [style.--p]="t.p" [matTooltip]="t.n + (t.amt ? ' · ' + lakh(t.amt) : ' · no claims')"
                      [attr.tabindex]="t.amt ? 0 : null" (click)="t.amt && listState(t.k)" (keydown.enter)="t.amt && listState(t.k)" />
              }
              @for (t of labels(); track t.k) {
                <text [attr.x]="t.x" [attr.y]="t.y" [class.dark]="t.p > .55"><tspan [attr.x]="t.x" dy="-3">{{ t.k }}</tspan><tspan [attr.x]="t.x" dy="15" class="v">{{ (t.amt / 1e5).toFixed(1) }}</tspan></text>
              }
            </svg>
          } @else { <div class="map-wait"></div> }
        </div>
        <div class="scale"><span>0</span><i></i><span>{{ lakh(stateMax()) }}</span></div>
        <div class="slist">
          @for (s of states(); track s.k) {
            <button class="srow" (click)="listState(s.k)">
              <span class="nm">{{ s.n }}</span>
              <span class="track"><i class="bar-fill" [style.width.%]="s.amt / stateMax() * 100"></i></span>
              <b class="sn-num">{{ (s.amt / 1e5).toFixed(1) }}</b>
            </button>
          }
          <p class="note">₹ lakh. Registration state of the vehicle, not the dealer's location. {{ map()?.credit }}.</p>
        </div>
      </section>

      <section class="sn-card">
        <div class="ph"><b>Claim spend by quarter</b><span>₹ lakh · flagged vs no red flag</span></div>
        <div class="chart"><sn-chart [options]="quarters()" height="100%" /></div>
        <div class="years">
          @for (y of years(); track y.y) {
            <div><span>{{ y.y }}</span><b class="sn-num">{{ lakh(y.amt) }}</b><small>{{ y.f | percent: '1.0-0' }} flagged</small></div>
          }
        </div>
      </section>

      <section class="sn-card">
        <div class="ph"><b>Warranty type and region</b><span>approved value · select a type</span></div>
        <div class="root"><span>Approved value</span><b class="sn-num">{{ lakh(D.G['value']) }}</b></div>
        <div class="decomp">
          <div>
            <span class="sn-label">Warranty type</span>
            @for (t of types(); track t.k) {
              <button class="dbar" [class.on]="t.k === typeSel()" (click)="typeSel.set(t.k)">
                <i [style.width.%]="t.amt / types()[0].amt * 100"></i><span>{{ t.k }}</span><b class="sn-num">{{ lakh(t.amt) }}</b>
              </button>
            }
          </div>
          <div>
            <span class="sn-label">Region · {{ typeSel() }}</span>
            @for (r of typeRegions(); track r.k) {
              <button class="dbar region" (click)="listTypeRegion(r.k)">
                <i [style.width.%]="r.amt / typeRegions()[0].amt * 100"></i><span>{{ r.k }}</span><b class="sn-num">{{ lakh(r.amt) }}</b>
              </button>
            }
          </div>
        </div>
      </section>

      <section class="sn-card">
        <div class="ph"><b>Region-wise claim vs risk amount</b><span>risk = claims with a red flag · % of value at risk</span></div>
        <div class="key"><span><i style="background:#ffe600"></i>Claim amount</span><span><i style="background:#ff8a00"></i>Risk amount</span></div>
        @for (r of regions(); track r.k) {
          <button class="reg" (click)="listRegion(r.k)">
            <span class="rk">{{ r.k }}</span>
            <span class="bars">
              <span class="b"><i class="bar-fill y" [style.width.%]="r.amt / regionMax() * 100"></i><em class="sn-num">{{ lakh(r.amt) }}</em></span>
              <span class="b"><i class="bar-fill o" [style.width.%]="r.famt / regionMax() * 100"></i><em class="sn-num">{{ lakh(r.famt) }}</em></span>
            </span>
            <b class="sn-num">{{ r.famt / r.amt | percent: '1.0-0' }}</b>
          </button>
        }
      </section>

      <section class="sn-card">
        <div class="ph"><b>Dealers by failure % of job cards</b><span>flagged vs not flagged · select a dealer</span></div>
        <div class="key"><span><i style="background:#5c5c6a"></i>No red flag</span><span><i style="background:#ff8a00"></i>Flagged (figure at right)</span></div>
        @for (d of dealers(); track d.k) {
          <button class="fail" (click)="listDealer(d.k)">
            <span class="nm"><i [style.background]="d.color"></i>{{ d.name }}</span>
            <span class="stk">
              <i class="ok" [style.width.%]="(1 - d.pct) * 100">@if (d.pct < .85) { {{ 1 - d.pct | percent: '1.0-0' }} }</i>
              <i class="bad" [style.width.%]="d.pct * 100"></i>
            </span>
            <b class="sn-num">{{ d.pct | percent: '1.1-1' }}</b>
          </button>
        }
        <div class="fsum">
          <div><span>Job cards</span><b class="sn-num">{{ total().n }}</b></div>
          <div><span>Flagged</span><b class="sn-num">{{ total().fn }}</b></div>
          <div><span>Failure %</span><b class="sn-num">{{ total().fn / total().n | percent: '1.0-0' }}</b></div>
        </div>
      </section>
    </div>

    <div class="bottom">
      <section class="sn-card">
        <div class="ph"><b>By part</b><span>approved value · flagged share in colour</span></div>
        @for (c of parts(); track c.cat) {
          <button class="part" (click)="listPart(c.i)">
            <span class="nm">{{ c.cat }}</span>
            <span class="lane"><span class="stack-bar" [style.width.%]="c.amt / partMax() * 100"><i class="bar-fill" [style.width.%]="c.f * 100"></i></span></span>
            <b class="sn-num">{{ lakh(c.amt) }}</b>
          </button>
        }
      </section>
      <section class="sn-card">
        <div class="ph"><b>Red flags</b><span>select one to list its claims</span></div>
        <div class="tbl flags">
          <div class="th"><span>Test</span><span>Claims</span><span>Value</span><span>Share</span></div>
          @for (t of flags(); track t.id) {
            <button class="tr" (click)="listFlag(t.i)">
              <span class="nm2"><span class="nm" [title]="t.name">{{ t.name }}</span><span class="track thin"><i class="bar-fill" [style.width.%]="t.share / flagMax() * 100"></i></span></span>
              <span class="sn-num">{{ t.n }}</span><span class="sn-num">{{ lakh(t.amt) }}</span><b class="sn-num">{{ t.share | percent: '1.0-0' }}</b>
            </button>
          }
        </div>
      </section>

      <section class="sn-card">
        <div class="ph"><b>Dealer-wise summary</b><span>select a dealer to list its claims</span></div>
        <div class="tbl dealers">
          <div class="th"><span>Dealer</span><span>Job cards</span><span>Approved</span><span>Flagged</span><span>Flagged value</span><span>Risk %</span></div>
          @for (d of dealers(); track d.k) {
            <button class="tr" (click)="listDealer(d.k)">
              <span class="nm"><i [style.background]="d.color"></i>{{ d.name }}</span>
              <span class="sn-num">{{ d.n }}</span><span class="sn-num">{{ lakh(d.amt) }}</span>
              <span class="sn-num">{{ d.fn }}</span><span class="sn-num">{{ lakh(d.famt) }}</span><b class="sn-num">{{ d.famt / d.amt | percent: '1.0-0' }}</b>
            </button>
          }
          <div class="tf">
            <span>Total</span><span class="sn-num">{{ total().n }}</span><span class="sn-num">{{ lakh(total().amt) }}</span>
            <span class="sn-num">{{ total().fn }}</span><span class="sn-num">{{ lakh(total().famt) }}</span><span class="sn-num">{{ total().famt / total().amt | percent: '1.0-0' }}</span>
          </div>
        </div>
      </section>

    </div>
    } @else {
      <div class="sn-card wait"><span class="sn-dot sn-dot--pulse"></span>Loading the claim register…</div>
    }
  `,
  styles: [W_STYLES, `
    :host { container-type: inline-size; }
    .sub { display: flex; gap: 4px; margin-bottom: 12px; padding: 3px; width: max-content; border: 1px solid var(--sn-border); border-radius: 10px; background: var(--sn-surface); }
    .sub button { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border: 0; border-radius: 7px; background: none;
      font-size: 12px; font-weight: 600; color: var(--sn-text-2); cursor: pointer; }
    .sub button mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .sub button:hover { color: var(--sn-text); } .sub button.on { background: #ffe600; color: #1a1a24; }
    .top { display: grid; grid-template-columns: 290px minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
    .loc { grid-row: span 2; }
    .bottom { display: grid; grid-template-columns: 290px minmax(0, 1fr) minmax(0, 1.15fr); gap: 12px; margin-top: 12px; }
    .top > .sn-card, .bottom > .sn-card { display: flex; flex-direction: column; min-width: 0; padding: 14px 16px 12px; }
    .ph { margin-bottom: 10px; }
    .wait { height: 220px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 12.5px; color: var(--sn-text-3); }
    .wait .sn-dot { --c: #ffe600; }
    .note { margin-top: 8px; }
    .track { height: 6px; border-radius: 4px; background: var(--sn-surface-3); overflow: hidden; }
    .track i { background: linear-gradient(90deg, #ffe600, #ff8a00); }
    .key { display: flex; gap: 14px; margin: -2px 0 8px; font-size: 11px; color: var(--sn-text-2); }
    .key i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 5px; }
    button { font: inherit; color: inherit; }

    .map { position: relative; }
    .map svg { display: block; width: 100%; height: auto; max-height: 300px; }
    .map path { fill: var(--sn-surface-2); stroke: var(--sn-surface); stroke-width: 1.2; stroke-linejoin: round; transition: fill .2s, opacity .2s; outline: none; }
    .map path.has { fill: color-mix(in srgb, #ffe600 calc(24% + var(--p) * 76%), var(--sn-surface-3)); cursor: pointer; }
    .map path.has:hover, .map path.has:focus-visible { fill: #ff8a00; }
    .map text { font-size: 16px; font-weight: 700; fill: var(--sn-text); text-anchor: middle; pointer-events: none;
      paint-order: stroke; stroke: rgba(0, 0, 0, .55); stroke-width: 4px; }
    .map text.dark { fill: #1a1a24; stroke: rgba(255, 230, 0, .6); }
    .map text .v { font-size: 14px; font-weight: 600; }
    .map-wait { aspect-ratio: 400 / 451; max-height: 300px; border-radius: 8px; background: var(--sn-surface-2); }
    .scale { display: flex; align-items: center; gap: 8px; margin: 8px 0 10px; font-size: 10.5px; color: var(--sn-text-3); }
    .scale i { flex: 1; height: 6px; border-radius: 3px; background: linear-gradient(90deg, color-mix(in srgb, #ffe600 12%, var(--sn-surface-3)), #ffe600); }
    .slist { border-top: 1px solid var(--sn-border); padding-top: 6px; }
    .srow { display: grid; grid-template-columns: 112px minmax(0, 1fr) 40px; gap: 8px; align-items: center; width: 100%; padding: 3px 2px; border: 0; background: none;
      border-radius: 5px; font-size: 12px; text-align: left; cursor: pointer; }
    .srow:hover { background: var(--sn-surface-2); }
    .srow b { text-align: right; font-weight: 600; }

    .chart { position: relative; height: 210px; }
    .years { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--sn-border); }
    .years div { display: flex; flex-direction: column; }
    .years span { font-size: 11px; color: var(--sn-text-3); } .years b { font-size: 15px; font-weight: 600; color: var(--sn-text); } .years small { font-size: 10.5px; color: #ff8a00; }

    .root { display: inline-flex; align-items: baseline; gap: 10px; align-self: flex-start; padding: 8px 12px; margin-bottom: 12px;
      border: 1px solid color-mix(in srgb, #ffe600 40%, var(--sn-border)); border-radius: 10px; font-size: 12px; color: var(--sn-text-2); }
    .root b { font-size: 20px; font-weight: 600; color: var(--sn-text); }
    .decomp { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
    .decomp .sn-label { display: block; margin-bottom: 6px; }
    .dbar { position: relative; display: flex; justify-content: space-between; gap: 8px; width: 100%; margin-bottom: 5px; padding: 7px 10px; overflow: hidden;
      border: 1px solid var(--sn-border); border-radius: 7px; background: var(--sn-surface); font-size: 12px; text-align: left; cursor: pointer; }
    .dbar i { position: absolute; left: 0; top: 0; bottom: 0; background: color-mix(in srgb, #ffe600 13%, transparent); }
    .dbar span, .dbar b { position: relative; } .dbar span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .dbar b { font-weight: 600; white-space: nowrap; }
    .dbar.on { border-color: #ffe600; } .dbar:hover { border-color: var(--sn-border-strong); }
    .dbar.region i { background: color-mix(in srgb, #ff8a00 14%, transparent); }

    .reg { display: grid; grid-template-columns: 82px minmax(0, 1fr) 42px; gap: 10px; align-items: center; width: 100%; padding: 6px 2px; border: 0;
      border-bottom: 1px solid var(--sn-border); background: none; text-align: left; cursor: pointer; font-size: 12px; }
    .reg:last-child { border-bottom: 0; } .reg:hover { background: var(--sn-surface-2); }
    .rk { color: var(--sn-text); } .reg > b { text-align: right; font-weight: 600; }
    .bars { display: flex; flex-direction: column; gap: 3px; }
    .b { display: flex; align-items: center; gap: 6px; height: 12px; }
    .b i { display: block; height: 100%; border-radius: 3px; min-width: 3px; } .b i.y { background: #ffe600; } .b i.o { background: #ff8a00; }
    .b em { font-style: normal; font-size: 10.5px; color: var(--sn-text-2); white-space: nowrap; }

    .fail { display: grid; grid-template-columns: 96px minmax(0, 1fr) 48px; gap: 10px; align-items: center; width: 100%; padding: 7px 2px; border: 0; background: none;
      border-radius: 6px; text-align: left; cursor: pointer; font-size: 12px; }
    .fail:hover { background: var(--sn-surface-2); }
    .fail > b { text-align: right; font-weight: 600; color: #ff8a00; }
    .stk { display: flex; height: 16px; border-radius: 4px; overflow: hidden; }
    .stk i { display: flex; align-items: center; padding-left: 6px; font-style: normal; font-size: 10px; font-weight: 600; }
    .stk .ok { background: #5c5c6a; color: #fff; } .stk .bad { background: #ff8a00; }
    .fsum { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--sn-border); }
    .fsum div { display: flex; flex-direction: column; } .fsum span { font-size: 11px; color: var(--sn-text-3); } .fsum b { font-size: 16px; font-weight: 600; color: var(--sn-text); }

    .tbl { display: flex; flex-direction: column; }
    .th, .tr, .tf { display: grid; gap: 10px; align-items: center; padding: 6px 4px; font-size: 12.5px; }
    .flags .th, .flags .tr { grid-template-columns: minmax(0, 1fr) 44px 70px 38px; gap: 8px; }
    .flags .nm { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.35; }
    .dealers .th, .dealers .tr, .dealers .tf { grid-template-columns: minmax(80px, 1fr) 46px 72px 46px 76px 42px; gap: 6px; }
    .th { font-size: 11px; color: var(--sn-text-3); border-bottom: 1px solid var(--sn-border); padding-top: 0; }
    .th span:not(:first-child), .tr > .sn-num, .tf > .sn-num { text-align: right; }
    .tr { width: 100%; border: 0; border-bottom: 1px solid var(--sn-border); background: none; font-size: 12.5px; color: var(--sn-text); text-align: left; cursor: pointer; border-radius: 6px; }
    .tr:hover { background: var(--sn-surface-2); }
    .tr > b { text-align: right; font-weight: 600; }
    .tf { font-weight: 600; color: var(--sn-text); }
    .nm { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nm i { flex: none; width: 8px; height: 8px; border-radius: 50%; }
    .nm2 { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .track.thin { height: 3px; }
    .part { display: grid; grid-template-columns: 110px minmax(0, 1fr) 66px; gap: 10px; align-items: center; width: 100%; padding: 5px 4px; border: 0; background: none;
      border-radius: 6px; font-size: 12.5px; text-align: left; cursor: pointer; }
    .part:hover { background: var(--sn-surface-2); }
    .part b { font-weight: 600; text-align: right; }
    .lane { display: block; min-width: 0; }
    .stack-bar { display: block; height: 8px; border-radius: 4px; background: var(--sn-surface-3); overflow: hidden; min-width: 4px; }
    .stack-bar i { background: linear-gradient(90deg, #ffe600, #ff8a00); }

    @container (max-width: 1060px) {
      .top { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .loc { grid-row: auto; }
      .bottom { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .bottom > :first-child { grid-column: 1 / -1; }
    }
    @container (max-width: 760px) { .top, .bottom { grid-template-columns: minmax(0, 1fr); } }
  `],
})
export class WarrantySummary {
  protected readonly s = inject(WarrantyStore);
  protected readonly data = computed(() => this.s.data());
  private readonly nodes = computed(() => this.data()?.nodes ?? []);
  protected readonly lakh = lakh;

  private readonly byState = computed(() => {
    const m = new Map<string, { amt: number; famt: number }>();
    for (const n of this.nodes()) {
      const v = m.get(n.st) ?? { amt: 0, famt: 0 };
      v.amt += n.a; if (flagged(n)) v.famt += n.a; m.set(n.st, v);
    }
    return m;
  });
  protected readonly stateMax = computed(() => Math.max(1, ...[...this.byState().values()].map((v) => v.amt)));
  protected readonly map = signal<IndiaMap | null>(null);
  protected readonly shapes = computed(() => {
    const g = this.map();
    if (!g) return [];
    return Object.entries(g.states).map(([k, v]) => {
      const amt = this.byState().get(k)?.amt ?? 0;
      return { k, d: v.d, x: v.x, y: v.y, n: STATES[k]?.n ?? k, amt, p: amt / this.stateMax() };
    });
  });
  /** Name the six largest states on the map itself; the rest show on hover. */
  protected readonly labels = computed(() => this.shapes().filter((t) => t.amt > 0).sort((a, b) => b.amt - a.amt).slice(0, 6));

  constructor() {
    fetch(new URL('warranty/india.json', document.baseURI)).then((r) => r.json()).then((g: IndiaMap) => this.map.set(g)).catch(() => undefined);
  }

  protected readonly states = computed(() => [...this.byState().entries()]
    .map(([k, v]) => ({ k, n: STATES[k]?.n ?? k, ...v })).sort((a, b) => b.amt - a.amt).slice(0, 12));

  private quarterOf(n: WNode, t0: number) { const d = new Date(t0 + n.x * 864e5); return `${d.getFullYear()}${Math.floor(d.getMonth() / 3) + 1}`; }
  protected readonly quarters = computed(() => {
    const D = this.data() as WData, t0 = +new Date(D.t0);
    const keys = [...new Set(D.nodes.map((n) => this.quarterOf(n, t0)))].sort();
    const val = (k: string, f: (n: WNode) => boolean) => +(sum(D.nodes.filter((n) => this.quarterOf(n, t0) === k && f(n))) / 1e5).toFixed(2);
    const bar = { type: 'bar', stack: 'v', barWidth: '52%' };
    return {
      tooltip: { trigger: 'axis', valueFormatter: (v: number) => `₹${v} lakh` },
      legend: { top: 0, right: 0, itemWidth: 10, itemHeight: 10 },
      grid: { top: 30, bottom: 4 },
      xAxis: { type: 'category', data: keys.map((k) => `Q${k.slice(4)} ${k.slice(2, 4)}`) },
      yAxis: { type: 'value' },
      series: [
        { ...bar, name: 'Flagged', itemStyle: { color: G.orange }, data: keys.map((k) => val(k, flagged)) },
        { ...bar, name: 'No red flag', itemStyle: { color: '#5c5c6a', borderRadius: [4, 4, 0, 0] }, data: keys.map((k) => val(k, (n) => !flagged(n))) },
      ],
    };
  });
  protected readonly years = computed(() => {
    const D = this.data() as WData, t0 = +new Date(D.t0);
    const by = new Map<number, WNode[]>();
    for (const n of D.nodes) { const y = new Date(t0 + n.x * 864e5).getFullYear(); by.set(y, [...(by.get(y) ?? []), n]); }
    return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([y, ns]) => ({ y, amt: sum(ns), f: sum(ns.filter(flagged)) / (sum(ns) || 1) }));
  });

  protected readonly types = computed(() => {
    const m = new Map<string, number>();
    for (const n of this.nodes()) m.set(n.ty, (m.get(n.ty) ?? 0) + n.a);
    return [...m.entries()].map(([k, amt]) => ({ k, amt })).sort((a, b) => b.amt - a.amt);
  });
  protected readonly sub = signal<'overall' | 'people'>('overall');
  protected readonly typeSel = signal('Normal Warranty');
  protected readonly typeRegions = computed(() => {
    const ns = this.nodes().filter((n) => n.ty === this.typeSel());
    return REGIONS.map((k) => ({ k, amt: sum(ns.filter((n) => regionOf(n.st) === k)) })).filter((r) => r.amt > 0).sort((a, b) => b.amt - a.amt);
  });

  protected readonly regions = computed(() => REGIONS.map((k) => {
    const ns = this.nodes().filter((n) => regionOf(n.st) === k);
    return { k, amt: sum(ns), famt: sum(ns.filter(flagged)) };
  }).filter((r) => r.amt > 0).sort((a, b) => b.amt - a.amt));
  protected readonly regionMax = computed(() => Math.max(1, ...this.regions().map((r) => r.amt)));

  protected readonly dealers = computed(() => DEALERS.map((k) => {
    const all = this.nodes().filter((n) => n.d === k), f = all.filter(flagged);
    return { k, name: DEALER_NAME[k], color: DEALER_COLOR[k], n: all.length, amt: sum(all), fn: f.length, famt: sum(f), pct: all.length ? f.length / all.length : 0 };
  }).sort((a, b) => b.pct - a.pct));
  protected readonly total = computed(() => this.dealers().reduce((t, d) => ({ n: t.n + d.n, amt: t.amt + d.amt, fn: t.fn + d.fn, famt: t.famt + d.famt }), { n: 0, amt: 0, fn: 0, famt: 0 }));

  protected readonly flags = computed(() => {
    const D = this.data() as WData, fv = sum(D.nodes.filter(flagged)) || 1;
    return D.typ.map((t, i) => ({ ...t, i, share: t.amt / fv }));
  });
  protected readonly flagMax = computed(() => Math.max(...this.flags().map((f) => f.share)) || 1);
  protected readonly parts = computed(() => {
    const D = this.data() as WData;
    return D.cats.map((cat, i) => {
      const all = D.nodes.filter((n) => n.k === i), amt = sum(all);
      return { cat, i, amt, f: amt ? sum(all.filter(flagged)) / amt : 0 };
    }).filter((c) => c.amt > 0).sort((a, b) => b.amt - a.amt);
  });
  protected readonly partMax = computed(() => Math.max(...this.parts().map((c) => c.amt)) || 1);

  protected listFlag(i: number) {
    const t = (this.data() as WData).typ[i];
    this.s.openList(t.name, (n) => !!((n.fl >> i) & 1), `${lakh(t.amt)} of approved value.`);
  }
  protected listDealer(k: string) { this.s.openList(DEALER_NAME[k], (n) => n.d === k); }
  protected listPart(i: number) { this.s.openList((this.data() as WData).cats[i], (n) => n.k === i); }
  protected listState(k: string) { this.s.openList(STATES[k]?.n ?? k, (n) => n.st === k, 'Vehicles registered in this state. Flagged claims are listed first.'); }
  protected listRegion(k: string) { this.s.openList(`${k} region`, (n) => regionOf(n.st) === k); }
  protected listTypeRegion(k: string) { const t = this.typeSel(); this.s.openList(`${t} · ${k}`, (n) => n.ty === t && regionOf(n.st) === k); }
}
