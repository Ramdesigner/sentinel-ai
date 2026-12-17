import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, WritableSignal, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G } from '../../core/palette';
import { STATES, WData, WNode, num } from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

type SortKey = 'name' | 'n' | 'p';
interface Row { k: number; name: string; n: number; r: number; p: number }

const VT_COLORS = ['#ffe600', '#ff8a00', G.teal, G.purple, G.green, G.grey];
const BANDS = [{ max: 30, name: 'Low risk', c: G.green }, { max: 60, name: 'Moderate risk', c: '#f5b400' }, { max: 101, name: 'High risk', c: '#ff5a3c' }];

/** Triage › Warranty › Summary › CSM, SSM and channel partner: the register cut by who handled each job card. */
@Component({
  selector: 'sn-w-people',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, DecimalPipe],
  template: `
    @if (data(); as D) {
    <div class="board">
      <!-- Risk meter -->
      <section class="sn-card meter">
        <div class="ph"><b>Risk meter</b><span>{{ cpName() }}</span></div>
        <div class="gauge"><sn-chart [options]="gauge()" height="100%" /></div>
        <div class="band" [style.--c]="risk().band.c"><i></i>{{ risk().band.name }}</div>
        <dl class="facts">
          <div><dt>Flagged ÷ approved value</dt><dd class="sn-num">{{ risk().share | number: '1.1-1' }}%</dd></div>
          <div><dt>Flagged job cards</dt><dd class="sn-num">{{ risk().fn }} <small>of {{ risk().n }}</small></dd></div>
          <div><dt>Riskiest SSM</dt><dd>{{ risk().ssm }}</dd></div>
          <div><dt>Riskiest CSM</dt><dd>{{ risk().csm }}</dd></div>
        </dl>
      </section>

      <!-- Managers -->
      @for (t of tables(); track t.who) {
        <section class="sn-card mgr" [class.ssm]="t.field === 'sm'" [class.csm]="t.field === 'cm'">
          <div class="ph"><b>{{ t.title }}</b><span>{{ t.rows.length }} {{ t.who === 'CSM' ? 'service' : 'sales' }} managers · select one for its claims</span></div>
          <div class="key"><span><i class="o"></i>Flagged</span><span><i class="g"></i>No red flag</span></div>
          <div class="mheads" [class.two]="t.two">
            @for (h of t.two ? [0, 1] : [0]; track h) {
              <div class="mhead">
                <button (click)="toggle(t.sort, 'name')" [class.on]="t.sort().k === 'name'">{{ t.who }}<mat-icon>{{ arrow(t.sort(), 'name') }}</mat-icon></button>
                <button (click)="toggle(t.sort, 'n')" [class.on]="t.sort().k === 'n'">Job cards<mat-icon>{{ arrow(t.sort(), 'n') }}</mat-icon></button>
                <button class="r" (click)="toggle(t.sort, 'p')" [class.on]="t.sort().k === 'p'">Failure<mat-icon>{{ arrow(t.sort(), 'p') }}</mat-icon></button>
              </div>
            }
          </div>
          <div class="mlist" [class.two]="t.two" [style.--rows]="t.two ? half(t.rows.length) : t.rows.length">
            @for (r of t.rows; track r.k) {
              <button class="mrow" (click)="open(t.field, r)" [matTooltip]="r.name + ': ' + r.r + ' of ' + r.n + ' job cards flagged'">
                <span class="mn" [class.na]="r.k < 0">{{ r.name }}</span>
                <span class="mbar"><span class="stack" [style.width.%]="r.n / t.max * 100"><i class="o" [style.flex]="r.r"></i><i class="g" [style.flex]="r.n - r.r"></i></span><em class="sn-num">{{ r.n }}</em></span>
                <b class="fp sn-num" [class.hot]="r.p >= 90" [class.warm]="r.p >= 75 && r.p < 90">{{ r.p | number: '1.0-0' }}%</b>
              </button>
            }
          </div>
          <div class="mtotal"><span>Total</span><span class="sn-num">{{ t.total.r }} of {{ t.total.n }} flagged</span><b class="sn-num">{{ t.total.p | number: '1.0-0' }}%</b></div>
        </section>
      }

      <!-- Vehicle type -->
      <section class="sn-card veh">
        <div class="ph"><b>Failure % by vehicle type</b><span>flagged of all job cards</span></div>
        <div class="vt">
        <div class="donut"><sn-chart [options]="donut()" height="100%" /></div>
        <div class="vlist">
          @for (v of vehicles(); track v.k) {
            <button class="vrow" (click)="openVehicle(v)">
              <i [style.background]="v.c"></i><span class="sn-ellipsis">{{ v.name }}</span>
              <em class="sn-num">{{ v.r }}/{{ v.n }}</em><b class="sn-num" [class.hot]="v.p >= 90">{{ v.p | number: '1.0-0' }}%</b>
            </button>
          }
        </div>
        </div>
      </section>

      <!-- Channel partner and state -->
      <section class="sn-card cp">
        <div class="ph"><b>Channel partner and state</b><span>select a partner type to filter this page</span></div>
        <div class="chips" role="group" aria-label="Channel partner type">
          <button class="chip" [class.on]="cpSel() === null" [attr.aria-pressed]="cpSel() === null" (click)="cpSel.set(null)">All<b class="sn-num">{{ partners().all }}</b><em class="sn-num">{{ partners().fAll }}</em></button>
          @for (p of partners().types; track p.k) {
            <button class="chip" [class.on]="cpSel() === p.k" [attr.aria-pressed]="cpSel() === p.k" (click)="pickCp(p.k)">{{ p.name }}<b class="sn-num">{{ p.n }}</b><em class="sn-num">{{ p.f }}</em></button>
          }
        </div>
        <div class="st-head"><span class="sn-label">Top states · {{ cpName() }}</span>
          <span class="key"><span><i class="y"></i>All</span><span><i class="o"></i>Flagged</span></span></div>
        @for (s of partners().states; track s.k) {
          <button class="prow" (click)="openState(s.k)">
            <span class="pn">{{ s.name }}</span>
            <span class="pb"><i class="y" [style.width.%]="s.n / partners().states[0].n * 100"></i><i class="o" [style.width.%]="s.f / partners().states[0].n * 100"></i></span>
            <b class="sn-num">{{ s.n }}</b><em class="sn-num">{{ s.f }}</em>
          </button>
        } @empty { <p class="note">No job cards.</p> }
      </section>
    </div>
    } @else { <p class="note">Loading the claim register…</p> }
  `,
  styles: [W_STYLES, `
    :host { container-type: inline-size; }
    button { font: inherit; color: inherit; }
    .board { display: grid; gap: 12px; align-items: stretch;
      grid-template-columns: 280px minmax(0, 1fr) minmax(0, 1fr);
      grid-template-areas: "meter ssm veh" "csm csm cp"; }
    .meter { grid-area: meter; } .ssm { grid-area: ssm; } .csm { grid-area: csm; } .veh { grid-area: veh; } .cp { grid-area: cp; }
    .board > .sn-card { min-width: 0; display: flex; flex-direction: column; padding: 14px 16px; }
    .ph { margin-bottom: 8px; }
    .key { display: flex; gap: 14px; margin: 0 0 8px; font-size: 11px; color: var(--sn-text-3); }
    .key i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
    i.o { background: #ff8a00; } i.g { background: var(--sn-surface-3); } i.y { background: #ffe600; }

    /* meter */
    .gauge { height: 132px; margin-top: -2px; }
    .band { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: -2px; font-size: 12px; font-weight: 600; color: var(--c); }
    .band i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    .facts { margin: 12px 0 0; padding-top: 10px; border-top: 1px solid var(--sn-border); display: flex; flex-direction: column; gap: 8px; }
    .facts div { display: flex; justify-content: space-between; gap: 10px; font-size: 12.5px; }
    .facts dt { color: var(--sn-text-2); white-space: nowrap; } .facts dd { margin: 0; font-weight: 600; color: var(--sn-text); text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .facts small { font-weight: 500; color: var(--sn-text-3); }

    /* managers */
    .mhead, .mrow, .mtotal { display: grid; grid-template-columns: minmax(110px, 1.15fr) minmax(0, 1.25fr) 44px; gap: 12px; align-items: center; }
    .mheads.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 28px; }
    .mhead { padding: 0 4px 6px; border-bottom: 1px solid var(--sn-border); }
    .mlist.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-auto-flow: column; grid-template-rows: repeat(var(--rows), minmax(32px, 1fr)); column-gap: 28px; }
    .mlist.two .mrow { max-height: none; }
    .mhead button { display: inline-flex; align-items: center; gap: 2px; border: 0; background: none; padding: 0; cursor: pointer; font-size: 11px; font-weight: 600; color: var(--sn-text-3); }
    .mhead button.r { justify-self: end; }
    .mhead button.on { color: #ffe600; }
    .mhead mat-icon { font-size: 13px; width: 13px; height: 13px; }
    .mlist { flex: 1; display: flex; flex-direction: column; }
    .mrow { width: 100%; padding: 0 4px; min-height: 31px; flex: 1; max-height: 40px; border: 0; border-bottom: 1px solid var(--sn-border); background: none; text-align: left; cursor: pointer; font-size: 12.5px; }
    .mrow:hover { background: var(--sn-surface-2); }
    .mn { color: var(--sn-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .mn.na { color: var(--sn-text-3); font-style: italic; }
    .mbar { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .stack { display: flex; gap: 2px; height: 10px; min-width: 14px; }
    .stack i { display: block; min-width: 0; border-radius: 2px; animation: w-grow .7s var(--sn-ease-emph) both; transform-origin: left; }
    .mbar em { font-style: normal; font-size: 11.5px; color: var(--sn-text-2); }
    .fp { justify-self: end; font-weight: 600; color: var(--sn-text-2); } .fp.warm { color: #ffd23f; } .fp.hot { color: #ff8a00; }
    .mtotal { padding: 9px 4px 0; font-size: 12px; color: var(--sn-text-2); } .mtotal span:first-child { font-weight: 700; color: var(--sn-text); }
    .mtotal b { justify-self: end; color: var(--sn-text); }

    /* vehicle */
    .vt { flex: 1; display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 14px; align-items: center; }
    .donut { height: 150px; }
    .vrow { display: grid; grid-template-columns: 9px minmax(0, 1fr) auto 38px; gap: 8px; align-items: center; width: 100%; padding: 5px 2px; border: 0;
      border-bottom: 1px solid var(--sn-border); background: none; text-align: left; cursor: pointer; font-size: 12px; }
    .vrow:last-child { border-bottom: 0; } .vrow:hover { background: var(--sn-surface-2); }
    .vrow i { width: 9px; height: 9px; border-radius: 2px; }
    .vrow em { font-style: normal; font-size: 11px; color: var(--sn-text-3); }
    .vrow b { text-align: right; font-weight: 600; color: var(--sn-text); } .vrow b.hot { color: #ff8a00; }

    /* channel partner */
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
    .chip { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border-radius: 8px; cursor: pointer; font-size: 12px;
      border: 1px solid var(--sn-border); background: var(--sn-surface-2); color: var(--sn-text-2); }
    .chip b { font-weight: 700; color: var(--sn-text); } .chip em { font-style: normal; font-weight: 700; color: #ff8a00; }
    .chip:hover { border-color: var(--sn-border-strong); }
    .chip.on { border-color: #ffe600; background: color-mix(in srgb, #ffe600 10%, var(--sn-surface-2)); color: var(--sn-text); }
    .st-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
    .st-head .key { margin: 0; }
    .prow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) 26px 26px; gap: 10px; align-items: center; width: 100%; padding: 0 4px; flex: 1; min-height: 32px; max-height: 42px;
      border: 0; border-bottom: 1px solid var(--sn-border); background: none; text-align: left; cursor: pointer; font-size: 12.5px; }
    .prow:last-child { border-bottom: 0; } .prow:hover { background: var(--sn-surface-2); }
    .pn { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--sn-text); }
    .pb { position: relative; height: 8px; border-radius: 4px; background: var(--sn-surface-3); overflow: hidden; }
    .pb i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px; animation: w-grow .7s var(--sn-ease-emph) both; transform-origin: left; }
    .pb i.y { background: color-mix(in srgb, #ffe600 70%, transparent); }
    .prow b { text-align: right; font-weight: 600; color: var(--sn-text); } .prow em { font-style: normal; text-align: right; font-weight: 600; color: #ff8a00; }

    @container (max-width: 1100px) {
      .board { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "meter ssm" "veh cp" "csm csm"; }
    }
    @container (max-width: 760px) { .board { grid-template-columns: minmax(0, 1fr); grid-template-areas: "meter" "ssm" "veh" "cp" "csm"; }
      .mlist.two, .mheads.two { grid-template-columns: minmax(0, 1fr); grid-auto-flow: row; grid-template-rows: none; } .mheads.two .mhead + .mhead { display: none; } }
  `],
})
export class WarrantyPeople {
  private readonly s = inject(WarrantyStore);
  protected readonly data = computed(() => this.s.data());
  protected readonly num = num;

  /** Channel partner type chosen in the partner card; filters every card on this page. */
  protected readonly cpSel = signal<number | null>(null);
  private readonly ssmSort = signal<{ k: SortKey; asc: boolean }>({ k: 'n', asc: false });
  private readonly csmSort = signal<{ k: SortKey; asc: boolean }>({ k: 'n', asc: false });

  private readonly P = computed(() => (this.data() as WData).people);
  private readonly all = computed(() => (this.data() as WData | null)?.nodes ?? []);
  private readonly nodes = computed(() => { const c = this.cpSel(); return c === null ? this.all() : this.all().filter((n) => n.cp === c); });
  protected readonly cpName = computed(() => (this.cpSel() === null ? 'All channel partners' : this.P().cpt[this.cpSel()!]));

  protected pickCp(k: number) { this.cpSel.set(this.cpSel() === k ? null : k); }
  protected toggle(sig: WritableSignal<{ k: SortKey; asc: boolean }>, k: SortKey) {
    const cur = sig();
    sig.set(cur.k === k ? { k, asc: !cur.asc } : { k, asc: k === 'name' });
  }
  protected half(n: number) { return Math.ceil(n / 2); }
  protected arrow(s: { k: SortKey; asc: boolean }, k: SortKey) { return s.k !== k ? 'unfold_more' : s.asc ? 'arrow_upward' : 'arrow_downward'; }

  private rowsBy(field: 'sm' | 'cm', names: string[], sort: { k: SortKey; asc: boolean }) {
    const m = new Map<number, Row>();
    for (const n of this.nodes()) {
      const k = n[field], r = m.get(k) ?? { k, name: k < 0 ? 'Not assigned' : names[k], n: 0, r: 0, p: 0 };
      r.n++; if (n.n > 0) r.r++; m.set(k, r);
    }
    const rows = [...m.values()].map((r) => ({ ...r, p: (r.r / r.n) * 100 }));
    const dir = sort.asc ? 1 : -1;
    rows.sort((a, b) => (sort.k === 'name' ? a.name.localeCompare(b.name) : a[sort.k] - b[sort.k] || b.n - a.n) * dir);
    const n = rows.reduce((t, r) => t + r.n, 0), r = rows.reduce((t, x) => t + x.r, 0);
    return { rows, max: Math.max(1, ...rows.map((x) => x.n)), total: { n, r, p: n ? (r / n) * 100 : 0 } };
  }

  protected readonly tables = computed(() => [
    { title: 'Sales managers', who: 'SSM', two: false, field: 'sm' as const, sort: this.ssmSort, ...this.rowsBy('sm', this.P().ssm, this.ssmSort()) },
    { title: 'Service managers', who: 'CSM', two: true, field: 'cm' as const, sort: this.csmSort, ...this.rowsBy('cm', this.P().csm, this.csmSort()) },
  ]);

  protected readonly risk = computed(() => {
    const ns = this.nodes(), amt = ns.reduce((t, n) => t + n.a, 0), famt = ns.reduce((t, n) => t + (n.n > 0 ? n.a : 0), 0);
    const share = amt ? (famt / amt) * 100 : 0, fn = ns.filter((n) => n.n > 0).length;
    const top = (field: 'sm' | 'cm', names: string[]) => {
      const r = this.rowsBy(field, names, { k: 'p', asc: false }).rows.filter((x) => x.n >= 5 && x.k >= 0)[0];
      return r ? `${r.name} · ${Math.round(r.p)}%` : '–';
    };
    return { share, fn, n: ns.length, band: BANDS.find((b) => share < b.max)!, ssm: top('sm', this.P().ssm), csm: top('cm', this.P().csm) };
  });

  protected readonly gauge = computed(() => {
    const r = this.risk(), v = +r.share.toFixed(1);
    return {
      series: [{
        type: 'gauge', min: 0, max: 100, startAngle: 200, endAngle: -20, radius: '100%', center: ['50%', '64%'],
        progress: { show: true, width: 16, roundCap: true, itemStyle: { color: r.band.c } },
        axisLine: { roundCap: true, lineStyle: { width: 16, color: [[1, 'rgba(255,255,255,0.08)']] } },
        pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, anchor: { show: false },
        detail: { valueAnimation: true, formatter: '{value}%', offsetCenter: [0, '-16%'], fontSize: 30, fontWeight: 700, color: '#f5f5f7' },
        title: { show: true, offsetCenter: [0, '20%'], fontSize: 11, color: '#8e8e93' },
        data: [{ value: v, name: 'value flagged' }],
      }],
    };
  });

  protected readonly vehicles = computed(() => {
    const names = this.P().vty;
    return names.map((name, k) => {
      const ns = this.nodes().filter((n) => n.vt === k), r = ns.filter((n) => n.n > 0).length;
      return { k, name, c: VT_COLORS[k], n: ns.length, r, p: ns.length ? (r / ns.length) * 100 : 0 };
    }).filter((v) => v.n > 0).sort((a, b) => b.r - a.r);
  });

  protected readonly donut = computed(() => {
    const vs = this.vehicles(), total = vs.reduce((t, v) => t + v.r, 0);
    return {
      tooltip: { trigger: 'item', formatter: '{b}: {c} flagged ({d}%)' },
      title: { text: String(total), subtext: 'flagged', left: 'center', top: '36%',
        textStyle: { fontSize: 22, fontWeight: 700, color: '#f5f5f7' }, subtextStyle: { fontSize: 11, color: '#8e8e93' }, itemGap: 2 },
      series: [{
        type: 'pie', radius: ['64%', '92%'], center: ['50%', '50%'], padAngle: 2, itemStyle: { borderRadius: 4 }, label: { show: false },
        data: vs.map((v) => ({ name: v.name, value: v.r, itemStyle: { color: v.c } })),
      }],
    };
  });

  protected readonly partners = computed(() => {
    const P = this.P(), all = this.all(), sel = this.cpSel();
    const types = P.cpt.map((name, k) => {
      const ns = all.filter((n) => n.cp === k);
      return { k, name, n: ns.length, f: ns.filter((n) => n.n > 0).length };
    }).sort((a, b) => b.n - a.n);
    const m = new Map<string, { n: number; f: number }>();
    for (const n of all) if (sel === null || n.cp === sel) { const v = m.get(n.st) ?? { n: 0, f: 0 }; v.n++; if (n.n > 0) v.f++; m.set(n.st, v); }
    const states = [...m.entries()].map(([k, v]) => ({ k, name: STATES[k]?.n ?? k, ...v })).sort((a, b) => b.n - a.n).slice(0, 5);
    return { all: all.length, fAll: all.filter((n) => n.n > 0).length, types, states };
  });

  private cpMatch = (n: WNode) => this.cpSel() === null || n.cp === this.cpSel();
  protected open(field: 'sm' | 'cm', r: Row) {
    const k = r.k;
    this.s.openList(r.name, (n) => n[field] === k && this.cpMatch(n), `${field === 'sm' ? 'Sales' : 'Service'} manager · ${this.cpName()}. Flagged claims are listed first.`);
  }
  protected openVehicle(v: { k: number; name: string }) {
    this.s.openList(v.name, (n) => n.vt === v.k && this.cpMatch(n), `Vehicle type · ${this.cpName()}. Flagged claims are listed first.`);
  }
  protected openState(st: string) {
    this.s.openList(`${STATES[st]?.n ?? st} · ${this.cpName()}`, (n) => n.st === st && this.cpMatch(n));
  }
}
